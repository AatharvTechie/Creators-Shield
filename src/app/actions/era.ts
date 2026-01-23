'use server'

import { eraAutomationService, AutomationAlert } from '@/services/eraAutomationService';

export async function startUserMonitoring(userId: string): Promise<void> {
  return await eraAutomationService.startUserMonitoring(userId);
}

export async function stopUserMonitoring(userId: string): Promise<void> {
  return await eraAutomationService.stopUserMonitoring(userId);
}

export async function getActiveAlerts(userId: string): Promise<AutomationAlert[]> {
  const alerts = await eraAutomationService.getActiveAlerts(userId);
  // Serialize dates if necessary, but Next.js Server Actions handle Dates in recent versions.
  // However, to be safe and avoid "Date object cannot be passed to client" errors in older versions or specific setups:
  return JSON.parse(JSON.stringify(alerts));
}

export async function dismissAlert(alertId: string): Promise<boolean> {
  return await eraAutomationService.dismissAlert(alertId);
}
