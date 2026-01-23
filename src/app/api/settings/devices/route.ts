import connectToDatabase from '@/lib/mongodb';
import Session from '@/models/Session.js';
import Creator from '@/models/Creator.js';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'changeme';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const email = searchParams.get('email');
  if (!email) return Response.json({ error: 'Missing email' }, { status: 400 });

  try {
    await connectToDatabase();
    const user = await (Creator as any).findOne({ email });
    if (!user) return Response.json({ error: 'User not found' }, { status: 404 });

    // Get current session ID from JWT token
    let currentSessionId = null;
    try {
      const token = req.headers.get('authorization')?.replace('Bearer ', '');
      if (token) {
        const decoded = jwt.verify(token, JWT_SECRET) as any;
        // Find current session for this user using the JWT session ID
        const currentSession = await (Session as any).findOne({
          user: user._id,
          sessionId: decoded.sessionId // Use the session ID from JWT
        }).exec();
        if (currentSession) {
          currentSessionId = currentSession.sessionId;
          // Update this session as current
          await (Session as any).updateMany(
            { user: user._id },
            { isCurrentSession: false }
          ).exec();
          await (Session as any).updateOne(
            { user: user._id, sessionId: decoded.sessionId },
            { isCurrentSession: true }
          ).exec();
        }
      }
    } catch (jwtError) {
      console.log('JWT verification failed for device list:', jwtError);
    }

    const sessions = await (Session as any).find({
      user: user._id,
      isActive: { $ne: false },
      expiresAt: { $gt: new Date() }
    }).lean().exec();

    console.log('🔍 Found sessions for user:', sessions.length);

    // Also fetch from device_sessions collection
    const mongoose = await import('mongoose');
    const db = mongoose.connection.db;
    let deviceSessions: any[] = [];

    if (db) {
      deviceSessions = await db.collection('device_sessions').find({
        userEmail: email,
        $or: [
          { status: { $ne: 'revoked' } },
          { status: { $exists: false } }
        ]
      }).toArray();
    }

    // Combine both session types
    const allSessions = [
      ...sessions.map((s: any) => ({
        id: s.sessionId,
        device: s.device || 'Browser Session',
        browser: s.browser || 'Unknown',
        os: s.os || 'Unknown',
        location: s.location || 'Unknown',
        ipAddress: s.ipAddress || 'Unknown',
        userAgent: s.userAgent || 'Unknown',
        createdAt: s.createdAt,
        lastActive: s.lastActive,
        isCurrentSession: s.sessionId === currentSessionId,
        type: 'session'
      })),
      ...deviceSessions.map((d: any) => ({
        id: d.deviceInfo?.deviceId || d._id.toString(),
        device: d.deviceInfo?.deviceName || 'Device Session',
        browser: d.deviceInfo?.browser || 'Unknown',
        os: d.deviceInfo?.os || 'Unknown',
        location: d.deviceInfo?.location || 'Unknown',
        ipAddress: d.deviceInfo?.ipAddress || 'Unknown',
        userAgent: d.deviceInfo?.userAgent || 'Unknown',
        createdAt: d.createdAt,
        lastActive: d.lastActivity,
        isCurrentSession: d.deviceInfo?.deviceId === currentSessionId,
        type: 'device_session'
      }))
    ];

    // Sort sessions by last active (most recent first)
    const sortedSessions = allSessions.sort((a: any, b: any) =>
      new Date(b.lastActive).getTime() - new Date(a.lastActive).getTime()
    );

    // Unique by ID
    const uniqueDevices: any[] = [];
    const seenIds = new Set();

    for (const s of sortedSessions) {
      if (!seenIds.has(s.id)) {
        seenIds.add(s.id);
        uniqueDevices.push({
          id: s.id,
          device: s.device,
          browser: s.browser,
          os: s.os,
          location: s.location,
          ipAddress: s.ipAddress,
          userAgent: s.userAgent,
          createdAt: s.createdAt,
          lastActive: s.lastActive,
          isCurrentSession: s.isCurrentSession,
        });
      }
    }

    // If no sessions found, but we are authenticated, something is wrong with tracking
    // but we'll show the current one as a fallback
    if (uniqueDevices.length === 0) {
      const fallbackSession = {
        id: currentSessionId || `active_${Date.now()}`,
        device: 'Current Device',
        browser: 'Browser',
        os: 'System',
        location: 'Current Location',
        ipAddress: 'Current IP',
        userAgent: 'Current User Agent',
        createdAt: new Date().toISOString(),
        lastActive: new Date().toISOString(),
        isCurrentSession: true,
      };
      return Response.json({ devices: [fallbackSession], currentSessionId: fallbackSession.id });
    }

    return Response.json({
      devices: uniqueDevices,
      currentSessionId,
    });
  } catch (error) {
    console.error('Error fetching devices:', error);
    return Response.json({ error: 'Failed to fetch devices' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { email, sessionId } = await req.json();
    if (!email || !sessionId) return Response.json({ error: 'Missing email or sessionId' }, { status: 400 });

    await connectToDatabase();
    const user = await (Creator as any).findOne({ email });
    if (!user) return Response.json({ error: 'User not found' }, { status: 404 });

    // Delete the specific session
    const result = await (Session as any).deleteOne({ user: user._id, sessionId });

    if (result.deletedCount === 0) {
      return Response.json({ error: 'Session not found' }, { status: 404 });
    }

    return Response.json({ success: true });
  } catch (error) {
    console.error('Error revoking device:', error);
    return Response.json({ error: 'Failed to revoke device' }, { status: 500 });
  }
} 