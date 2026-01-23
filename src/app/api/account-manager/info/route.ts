
import { NextRequest, NextResponse } from 'next/server';
import { authMiddleware, premiumOnlyMiddleware, runMiddlewares } from '@/lib/middleware';
import AccountManager from '@/models/AccountManager';
import Creator from '@/models/Creator';
import dbConnect from '@/lib/mongodb';

export async function GET(req: NextRequest) {
  await dbConnect();
  const middlewareResult = await runMiddlewares(req, [authMiddleware, premiumOnlyMiddleware]);
  if (middlewareResult) return middlewareResult;

  const userId = (req as any).user.id || (req as any).user._id;

  try {
    let manager = await AccountManager.findOne({ assignedCreators: userId });

    if (!manager) {
      let aiBotCreator = await Creator.findOne({ email: "ai.manager@creatorshield.com" });
      if (!aiBotCreator) {
        aiBotCreator = await Creator.create({
          name: "AI Manager Bot",
          email: "ai.manager@creatorshield.com",
          password: "__ai__bot__",
          avatar: "/ai-bot-avatar.png",
          plan: "yearly",
        });
      }

      manager = await AccountManager.findOneAndUpdate(
        { name: "AI Manager" },
        {
          $setOnInsert: {
            managerId: aiBotCreator._id,
            name: "AI Manager",
            email: aiBotCreator.email,
            photoUrl: aiBotCreator.avatar || "/ai-bot-avatar.png",
          },
          $addToSet: { assignedCreators: userId },
        },
        { new: true, upsert: true, setDefaultsOnInsert: true }
      );
    }

    return NextResponse.json({ manager });
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
