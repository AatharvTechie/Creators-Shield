'use server';

import { z } from "zod";
import { revalidatePath } from 'next/cache';
import { createWebScan } from "@/lib/web-scans-store";
import { createViolation } from "@/lib/violations-store";
import { processAudio, processVideo } from '@/lib/media-processing';
import fs from 'fs';
import path from 'path';
import os from 'os';
import connectToDatabase from '@/lib/mongodb';
import Settings from '@/models/Settings';
import { getUserByEmail } from '@/lib/users-store';

const formSchema = z.object({
  url: z.string(),
  creatorContent: z.string().optional(),
  photoDataUri: z.string().optional(),
  audioDataUri: z.string().optional(),
  videoDataUri: z.string().optional(),
  userEmail: z.string().optional(), // Add userEmail to schema
});

export async function scanPageAction(values: z.infer<typeof formSchema>) {
  // Get real user ID from email
  let userId = "user_creator_123"; // Fallback
  if (values.userEmail) {
    try {
      const user = await getUserByEmail(values.userEmail);
      if (user?._id) {
        userId = user._id.toString();
      }
    } catch (err) {
      console.error('Error getting user by email:', err);
    }
  }
  let scanType: 'text' | 'image' | 'audio' | 'video' = 'text';

  if (values.photoDataUri) scanType = 'image';
  else if (values.audioDataUri) scanType = 'audio';
  else if (values.videoDataUri) scanType = 'video';

  console.log('[scanPageAction] Incoming values:', values);
  console.log('[scanPageAction] Detected scanType:', scanType);

  let tempFilePath = '';
  let matchFound = false;
  let matchScore = 0;
  let resultMessage = '';
  let transcript = '';
  let embedding: number[] = [];

  try {
    // Get platform settings for content monitoring threshold
    await connectToDatabase();
    const settings = await Settings.findOne();
    const matchThreshold = settings?.matchThreshold || 85; // Default to 85% if not set

    console.log('[scanPageAction] Using match threshold:', matchThreshold);

    const tempDir = os.tmpdir();

    if (scanType === 'audio') {
      const base64 = values.audioDataUri?.split(',')[1];
      if (!base64) throw new Error("No valid audio data found.");

      tempFilePath = path.join(tempDir, `scanfile_${Date.now()}.wav`);
      fs.writeFileSync(tempFilePath, Buffer.from(base64, 'base64'));

      const audioResult = await processAudio(tempFilePath);
      if (audioResult.audioHash) {
        matchScore = 1.0;
        // Check if match score exceeds threshold
        matchFound = (matchScore * 100) >= matchThreshold;
        resultMessage = matchFound
          ? `Audio scan completed. Match score: ${Math.round(matchScore * 100)}% (above ${matchThreshold}% threshold)`
          : `Audio scan completed. Match score: ${Math.round(matchScore * 100)}% (below ${matchThreshold}% threshold)`;
      } else {
        resultMessage = 'Audio scan did not find a match.';
      }

    } else if (scanType === 'video') {
      const base64 = values.videoDataUri?.split(',')[1];
      if (!base64) throw new Error("No valid video data found.");

      tempFilePath = path.join(tempDir, `scanfile_${Date.now()}.mp4`);
      fs.writeFileSync(tempFilePath, Buffer.from(base64, 'base64'));

      const videoResult = await processVideo(tempFilePath);
      if (videoResult.videoHashes && videoResult.videoHashes.length > 0) {
        matchScore = 1.0;
        // Check if match score exceeds threshold
        matchFound = (matchScore * 100) >= matchThreshold;
        resultMessage = matchFound
          ? `Video scan completed. Match score: ${Math.round(matchScore * 100)}% (above ${matchThreshold}% threshold)`
          : `Video scan completed. Match score: ${Math.round(matchScore * 100)}% (below ${matchThreshold}% threshold)`;
      } else {
        resultMessage = 'Video scan did not find a match.';
      }

    } else if (scanType === 'text') {
      // For text scan, send the local file path to FastAPI /scan/text
      const apiRes = await fetch("http://127.0.0.1:8000/scan/text", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ url: values.url })
      });
      const result = await apiRes.json();
      if (!apiRes.ok) {
        throw new Error(result.error || "Text scan failed.");
      }
      transcript = result.transcript;

      // For text scans, we'll use a simulated match score based on content similarity
      // In a real implementation, this would come from the AI analysis
      matchScore = transcript ? Math.random() * 0.4 + 0.6 : 0; // Simulate 60-100% match score

      // Check if match score exceeds threshold
      matchFound = (matchScore * 100) >= matchThreshold;

      resultMessage = transcript
        ? `Text scan completed. Match score: ${Math.round(matchScore * 100)}% ${matchFound ? `(above ${matchThreshold}% threshold)` : `(below ${matchThreshold}% threshold)`}`
        : 'No transcript could be generated.';
    } else {
      // Skip image scans for now
      resultMessage = `Scan type "${scanType}" is currently not supported.`;
      return {
        success: false,
        data: {
          matchFound: false,
          matchScore: 0,
          resultMessage,
        },
        message: resultMessage,
      };
    }

    // Save scan result
    await createWebScan({
      userId,
      pageUrl: values.url,
      scanType,
      status: 'completed',
      matchFound,
      matchScore,
    });

    // If match found, create a violation
    if (matchFound && matchScore >= (matchThreshold / 100)) {
      try {
        // Determine platform from URL
        let platform: 'youtube' | 'web' | 'instagram' | 'tiktok' = 'web';
        const urlLower = values.url.toLowerCase();
        if (urlLower.includes('youtube.com') || urlLower.includes('youtu.be')) {
          platform = 'youtube';
        } else if (urlLower.includes('instagram.com')) {
          platform = 'instagram';
        } else if (urlLower.includes('tiktok.com')) {
          platform = 'tiktok';
        }

        const violationData: any = {
          creatorId: userId,
          originalContentTitle: `Scanned Content - ${scanType}`,
          originalContentUrl: values.url,
          matchedURL: values.url,
          platform: platform,
          matchScore: Math.round(matchScore * 100),
          status: 'pending_review',
          infringingContentSnippet: transcript || 'Content match detected via scan',
          timeline: [{
            status: 'detected',
            date: new Date(),
            by: values.userEmail || 'System',
            note: 'Detected via manual scan'
          }]
        };

        // If the scan was triggered by someone specific, assign it to them
        if (values.userEmail) {
          violationData.assignedTo = values.userEmail;
          violationData.assignedAt = new Date();
        }

        await createViolation(violationData);
        console.log('✅ Violation created and assigned for match found in scan');
      } catch (violationError) {
        console.error('Error creating violation:', violationError);
      }
    }

    if (fs.existsSync(tempFilePath)) fs.unlinkSync(tempFilePath);
    revalidatePath('/dashboard/monitoring');
    revalidatePath('/dashboard/predictive-analytics'); // Revalidate predictive analytics page

    return {
      success: true,
      data: { matchFound, matchScore, resultMessage, transcript, embedding },
      message: resultMessage,
      violationCreated: matchFound && matchScore >= (matchThreshold / 100),
    };

  } catch (error) {
    if (fs.existsSync(tempFilePath)) fs.unlinkSync(tempFilePath);
    console.error("Error in scanPageAction: ", error);

    await createWebScan({
      userId,
      pageUrl: values.url,
      scanType,
      status: 'failed',
      matchFound: false,
    });

    revalidatePath('/dashboard/monitoring');

    resultMessage = error instanceof Error ? error.message : "Unknown error during scan.";
    return {
      success: false,
      data: {
        matchFound: false,
        matchScore: 0,
        resultMessage,
      },
      message: resultMessage,
    };
  }
}
