import { NextRequest, NextResponse } from 'next/server';
import { eraAutomationService } from '@/services/eraAutomationService';
import { eraAIManager } from '@/services/eraAIManager';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, reportType, format } = body;

    // Validate required fields
    if (!userId || !reportType) {
      return NextResponse.json(
        { error: 'Missing required fields: userId, reportType' },
        { status: 400 }
      );
    }

    // Validate report type
    const validTypes = ['daily', 'weekly', 'monthly', 'custom'];
    if (!validTypes.includes(reportType)) {
      return NextResponse.json(
        { error: `Invalid report type. Valid types: ${validTypes.join(', ')}` },
        { status: 400 }
      );
    }

    // Validate format
    const validFormats = ['email', 'pdf', 'dashboard', 'json'];
    const reportFormat = format || 'json';
    if (!validFormats.includes(reportFormat)) {
      return NextResponse.json(
        { error: `Invalid format. Valid formats: ${validFormats.join(', ')}` },
        { status: 400 }
      );
    }

    // Generate report
    const result = await eraAutomationService.generateScheduledReport(userId, reportType as any);

    if (!result.delivered) {
      return NextResponse.json(
        { error: 'Failed to generate or deliver report' },
        { status: 500 }
      );
    }

    // Format response based on requested format
    let responseData;
    
    switch (reportFormat) {
      case 'json':
        responseData = result.report;
        break;
      case 'dashboard':
        responseData = {
          summary: result.report.summary,
          analytics: result.report.analytics,
          trends: result.report.trends,
          nextActions: result.report.nextActions
        };
        break;
      case 'email':
      case 'pdf':
        responseData = {
          message: `${reportType} report has been generated and will be delivered via ${reportFormat}`,
          reportId: `report_${Date.now()}`,
          deliveryStatus: 'scheduled'
        };
        break;
      default:
        responseData = result.report;
    }

    return NextResponse.json({
      success: true,
      reportType,
      format: reportFormat,
      data: responseData,
      generatedAt: new Date().toISOString()
    });

  } catch (error) {
    console.error('Error generating report:', error);
    
    return NextResponse.json(
      { error: 'Failed to generate report' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const type = searchParams.get('type') || 'all';
    const limit = parseInt(searchParams.get('limit') || '10');

    if (!userId) {
      return NextResponse.json(
        { error: 'Missing userId parameter' },
        { status: 400 }
      );
    }

    // In real implementation, fetch from database
    // For now, return mock report history
    const mockReports = [
      {
        id: 'report_1',
        type: 'weekly',
        generatedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        status: 'delivered',
        format: 'email',
        summary: 'Weekly performance shows 15% growth in engagement'
      },
      {
        id: 'report_2',
        type: 'daily',
        generatedAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        status: 'delivered',
        format: 'dashboard',
        summary: 'Daily analytics update with trending content insights'
      },
      {
        id: 'report_3',
        type: 'monthly',
        generatedAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
        status: 'delivered',
        format: 'pdf',
        summary: 'Comprehensive monthly performance analysis'
      }
    ];

    // Filter by type if specified
    const filteredReports = type === 'all' 
      ? mockReports 
      : mockReports.filter(report => report.type === type);

    // Apply limit
    const limitedReports = filteredReports.slice(0, limit);

    return NextResponse.json({
      success: true,
      userId,
      reports: limitedReports,
      total: filteredReports.length,
      filters: { type, limit },
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Error getting report history:', error);
    
    return NextResponse.json(
      { error: 'Failed to retrieve report history' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const reportId = searchParams.get('reportId');
    const userId = searchParams.get('userId');

    if (!reportId || !userId) {
      return NextResponse.json(
        { error: 'Missing required parameters: reportId, userId' },
        { status: 400 }
      );
    }

    // In real implementation, delete from database
    console.log(`Deleting report ${reportId} for user ${userId}`);

    return NextResponse.json({
      success: true,
      message: 'Report deleted successfully',
      reportId,
      deletedAt: new Date().toISOString()
    });

  } catch (error) {
    console.error('Error deleting report:', error);
    
    return NextResponse.json(
      { error: 'Failed to delete report' },
      { status: 500 }
    );
  }
}