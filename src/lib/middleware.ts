
import { NextRequest, NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import Creator from '@/models/Creator';

// Define a custom request type that includes the user property
interface AuthenticatedRequest extends NextRequest {
  user?: any; // You can define a more specific type for the user object
}

type Middleware = (req: AuthenticatedRequest, res?: NextResponse) => Promise<NextResponse | void>;

export const authMiddleware: Middleware = async (req) => {
  const authHeader = req.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return NextResponse.json({ error: 'Unauthorized: No token provided' }, { status: 401 });
  }

  const token = authHeader.split(' ')[1];
  if (!token) {
    return NextResponse.json({ error: 'Unauthorized: Invalid token format' }, { status: 401 });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!);
    req.user = decoded;
  } catch (err) {
    return NextResponse.json({ error: 'Unauthorized: Invalid or expired token' }, { status: 401 });
  }
};

export const premiumOnlyMiddleware: Middleware = async (req) => {
  if (!req.user) {
    return NextResponse.json({ error: 'Authentication error' }, { status: 500 });
  }

  const creator = await Creator.findById(req.user.id || req.user._id).lean();

  if (!creator || (creator.plan !== 'monthly' && creator.plan !== 'yearly')) {
    return NextResponse.json({ error: 'This feature is for premium users only.' }, { status: 403 });
  }
};

// A helper to chain middlewares
export async function runMiddlewares(req: AuthenticatedRequest, middlewares: Middleware[]): Promise<NextResponse | void> {
  for (const middleware of middlewares) {
    const result = await middleware(req);
    if (result instanceof NextResponse) {
      return result; // Stop chain and return response if a middleware returns a response
    }
  }
}
