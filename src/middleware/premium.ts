import { NextRequest, NextResponse } from 'next/server';
import { JWTPayload } from '@/lib/auth-utils';

export function premiumOnly(user: JWTPayload | null) {
  if (!user || (user.plan !== 'monthly' && user.plan !== 'yearly')) {
    return NextResponse.json({ error: 'Premium plan required' }, { status: 403 });
  }
  return null;
}