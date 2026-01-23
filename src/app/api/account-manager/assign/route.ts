import { NextRequest, NextResponse } from 'next/server';
import { authMiddleware } from '@/middleware/auth';
import connectToDatabase from '@/lib/mongodb';
import AccountManager from '@/models/AccountManager';
import mongoose from 'mongoose';

export async function POST(req: NextRequest) {
  try {
    // Authenticate user
    const authResult = await authMiddleware(req);
    if (authResult instanceof NextResponse) return authResult;
    
    // Check if user is admin
    if (authResult.user.role !== 'admin') {
      return NextResponse.json({ error: 'Admin only' }, { status: 403 });
    }
    
    // Connect to database
    await connectToDatabase();
    
    // Get request body
    const { managerId, creatorId } = await req.json();
    
    // Validate request body
    if (!managerId || !creatorId) {
      return NextResponse.json({ error: 'Missing managerId or creatorId' }, { status: 400 });
    }
    
    // Find manager
    const manager = await AccountManager.findOne({ 
      managerId: new mongoose.Types.ObjectId(managerId) 
    });
    
    if (!manager) {
      return NextResponse.json({ error: 'Manager not found' }, { status: 404 });
    }
    
    // Add creator to manager's assigned creators if not already assigned
    const creatorObjectId = new mongoose.Types.ObjectId(creatorId);
    if (!manager.assignedCreators.includes(creatorObjectId)) {
      manager.assignedCreators.push(creatorObjectId);
    }
    
    await manager.save();
    
    return NextResponse.json({ success: true, manager });
  } catch (err) {
    console.error('Error assigning account manager:', err);
    return NextResponse.json(
      { error: 'Server error', details: err instanceof Error ? err.message : 'Unknown error' },
      { status: 500 }
    );
  }
}