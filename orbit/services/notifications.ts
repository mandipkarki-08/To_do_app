import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import type { Goal, Task } from '@/types/models';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function ensureNotificationPermission(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  const existing = await Notifications.getPermissionsAsync();
  if (existing.status === 'granted') return true;
  const req = await Notifications.requestPermissionsAsync();
  return req.status === 'granted';
}

export async function cancelAllScheduled(): Promise<void> {
  if (Platform.OS === 'web') return;
  await Notifications.cancelAllScheduledNotificationsAsync();
}

/** Reschedule from current tasks/goals — call after hydrate or bulk edits */
export async function rescheduleFromData(tasks: Task[], goals: Goal[]): Promise<void> {
  if (Platform.OS === 'web') return;
  const ok = await ensureNotificationPermission();
  if (!ok) return;
  await cancelAllScheduled();
  const now = Date.now();

  for (const t of tasks) {
    if (t.done) continue;
    if (t.remindAt && t.remindAt > now) {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Orbit reminder',
          body: `You planned: ${t.title}`,
          data: { taskId: t.id },
        },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: new Date(t.remindAt) },
      });
    }
    if (t.dueAt && t.dueAt > now) {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Due soon',
          body: t.title,
          data: { taskId: t.id },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: new Date(t.dueAt - 3600000),
        },
      });
    }
  }

  for (const g of goals) {
    const horizon = g.deadlineAt - 86400000 * 30;
    if (horizon > now && horizon < g.deadlineAt) {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Goal horizon',
          body: `30 days left on “${g.title}”.`,
          data: { goalId: g.id },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: new Date(horizon),
        },
      });
    }
  }
}

export function motivationalLine(hoursThisMonth: number): string {
  if (hoursThisMonth >= 80) return `You've invested ${hoursThisMonth}h this month — elite orbit.`;
  if (hoursThisMonth >= 20) return `${hoursThisMonth}h on-record this month. Momentum is compounding.`;
  return 'Small sessions stack. Start a 25-minute focus block.';
}
