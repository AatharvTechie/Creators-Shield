import { NextRequest, NextResponse } from 'next/server';
import { eraAutomationService } from '@/services/eraAutomationService';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json(
        { error: 'Missing userId parameter' },
        { status: 400 }
      );
    }

    // Get active alerts
    const alerts = await eraAutomationService.getActiveAlerts(userId);

    // Get integration status
    const integrations = await eraAutomationService.monitorIntegrations(userId);

    // Get competitor insights
    const competitors = await eraAutomationService.getCompetitorInsights(userId);

    return NextResponse.json({
      success: true,
      data: {
        userId,
        alerts: {
          total: alerts.length,
          critical: alerts.filter(a => a.severity === 'critical').length,
          high: alerts.filter(a => a.severity === 'high').length,
          medium: alerts.filter(a => a.severity === 'medium').length,
          low: alerts.filter(a => a.severity === 'low').length,
          recent: alerts.slice(0, 5) // Last 5 alerts
        },
        integrations: {
          total: integrations.length,
          healthy: integrations.filter(i => i.health === 'healthy').length,
          warning: integrations.filter(i => i.health === 'warning').length,
          error: integrations.filter(i => i.health === 'error').length,
          platforms: integrations
        },
        competitors: {
          total: competitors.length,
          highPerformers: competitors.filter(c => c.recentGrowth > 20).length,
          avgGrowth: competitors.reduce((sum, c) => sum + c.recentGrowth, 0) / competitors.length || 0
        },
        monitoring: {
          isActive: true, // In real implementation, check actual monitoring status
          lastCheck: new Date().toISOString(),
          nextCheck: new Date(Date.now() + 5 * 60 * 1000).toISOString() // Next check in 5 minutes
        }
      },
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Error getting automation status:', error);
    
    return NextResponse.json(
      { error: 'Failed to retrieve automation status' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, action } = body;

    if (!userId || !action) {
      return NextResponse.json(
        { error: 'Missing required fields: userId, action' },
        { status: 400 }
      );
    }

    let result;

    switch (action) {
      case 'start_monitoring':
        await eraAutomationService.startUserMonitoring(userId);
        result = { message: 'Monitoring started successfully' };
        break;

      case 'stop_monitoring':
        await eraAutomationService.stopUserMonitoring(userId);
        result = { message: 'Monitoring stopped successfully' };
        break;

      case 'run_checks':
        await eraAutomationService.runAutomationsForUser(userId);
        result = { message: 'Automation checks completed' };
        break;

      case 'check_analytics':
        const analyticsAlerts = await eraAutomationService.checkAnalyticsAlerts(userId);
        result = { 
          message: 'Analytics check completed',
          alerts: analyticsAlerts
        };
        break;

      case 'check_violations':
        const violations = await eraAutomationService.checkViolations(userId);
        result = { 
          message: 'Violation check completed',
          violations
        };
        break;

      default:
        return NextResponse.json(
          { error: 'Invalid action. Supported actions: start_monitoring, stop_monitoring, run_checks, check_analytics, check_violations' },
          { status: 400 }
        );
    }

    return NextResponse.json({
      success: true,
      action,
      result,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Error executing automation action:', error);
    
    return NextResponse.json(
      { error: 'Failed to execute automation action' },
      { status: 500 }
    );
  }
}