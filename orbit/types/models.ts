export type Priority = 'low' | 'medium' | 'high' | 'urgent';

export type Recurrence =
  | { type: 'none' }
  | { type: 'daily' }
  | { type: 'weekly'; weekday: number }
  | { type: 'monthly'; day: number };

export type Subtask = { id: string; title: string; done: boolean };

export type Task = {
  id: string;
  workspaceId: string;
  title: string;
  notes: string;
  done: boolean;
  priority: Priority;
  tags: string[];
  color: string;
  dueAt: number | null;
  remindAt: number | null;
  estimatedMinutes: number | null;
  subtasks: Subtask[];
  recurrence: Recurrence;
  attachmentUris: string[];
  completedAt: number | null;
  timeSpentSeconds: number;
  createdAt: number;
};

export type GoalMilestone = {
  id: string;
  title: string;
  done: boolean;
  targetDate: number | null;
};

export type Goal = {
  id: string;
  workspaceId: string;
  title: string;
  description: string;
  startAt: number;
  deadlineAt: number;
  progress: number;
  milestones: GoalMilestone[];
  /** yyyy-mm-dd -> minutes invested */
  dailyMinutes: Record<string, number>;
  totalMinutesInvested: number;
  streak: number;
  icon: string;
  accentColor: string;
  createdAt: number;
};

export type WorkspaceTheme = {
  accent: string;
  gradient: [string, string];
};

export type Workspace = {
  id: string;
  name: string;
  icon: string;
  theme: WorkspaceTheme;
};

export type FocusSessionLog = {
  id: string;
  workspaceId: string;
  goalId?: string;
  taskId?: string;
  mode: 'pomodoro' | 'stopwatch' | 'focus';
  startedAt: number;
  durationSeconds: number;
};

export type CompletedTaskEntry = {
  taskId: string;
  title: string;
  workspaceId: string;
  completedAt: number;
};

export type UserPrefs = {
  themeMode: 'system' | 'light' | 'dark';
  notificationsEnabled: boolean;
  defaultPomodoroWork: number;
  defaultPomodoroBreak: number;
  motivationalCopy: boolean;
};
