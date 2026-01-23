import { NextRequest, NextResponse } from 'next/server';
import { authMiddleware, premiumOnlyMiddleware, runMiddlewares } from '@/lib/middleware';
import { eraAutomationService } from '@/services/eraAutomationService';

// Get user's automation settings and alerts
export async function GET(req: NextRequest) {
  const middlewareResult = await runMiddlewares(req, [authMiddleware, premiumOnlyMiddleware]);
  if (middlewareResult) return middlewareResult;

  const userId = (req as any).user.id || (req as any).user._id;
  const { searchParams } = new URL(req.url);
  const type = searchParams.get('type');

  try {
    if (type === 'alerts') {
      const alerts = await eraAutomationService.getActiveAlerts(userId);
      return NextResponse.json({ alerts });
    }

    if (type === 'run') {
      // Run all automations for user
      await eraAutomationService.runAutomationsForUser(userId);
      return NextResponse.json({ message: 'Automations executed successfully' });
    }

    return NextResponse.json({ message: 'Invalid type parameter' }, { status: 400 });
  } catch (error) {
    console.error('ERA Automation API Error:', error);
    return NextResponse.json({ error: 'Failed to process automation request' }, { status: 500 });
  }
}

// Setup or update automation
export async function POST(req: NextRequest) {
  const middlewareResult = await runMiddlewares(req, [authMiddleware, premiumOnlyMiddleware]);
  if (middlewareResult) return middlewareResult;

  const userId = (req as any).user.id || (req as any).user._id;

  try {
    const { automationType, settings } = await req.json();

    const success = await eraAutomationService.configureAutomation(userId, {
      type: automationType,
      enabled: true,
      settings
    });

    return NextResponse.json({
      message: success ? 'Automation setup successfully' : 'Failed to setup automation',
      success
    });
  } catch (error) {
    console.error('ERA Automation Setup Error:', error);
    return NextResponse.json({ error: 'Failed to setup automation' }, { status: 500 });
  }
}

// Mark alert as read
export async function PUT(req: NextRequest) {
  const middlewareResult = await runMiddlewares(req, [authMiddleware, premiumOnlyMiddleware]);
  if (middlewareResult) return middlewareResult;

  const userId = (req as any).user.id || (req as any).user._id;

  try {
    const { alertId } = await req.json();

    const success = await eraAutomationService.dismissAlert(alertId);

    return NextResponse.json({ message: success ? 'Alert marked as read' : 'Failed to update alert' });
  } catch (error) {
    console.error('ERA Alert Update Error:', error);
    return NextResponse.json({ error: 'Failed to update alert' }, { status: 500 });
  }
}
