import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type {
  CompletedTaskEntry,
  FocusSessionLog,
  Goal,
  GoalMilestone,
  Recurrence,
  Subtask,
  Task,
  UserPrefs,
  Workspace,
} from '@/types/models';

const STORAGE_KEY = 'orbit-state-v1';

function newId(): string {
  const c = globalThis.crypto;
  if (c?.randomUUID) return c.randomUUID();
  return `id_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 9)}`;
}

function ymd(d: Date): string {
  return d.toISOString().slice(0, 10);
}

const seedWorkspaces: Workspace[] = [
  { id: 'ws-study', name: 'Study', icon: '📚', theme: { accent: '#6366F1', gradient: ['#6366F1', '#A855F7'] } },
  { id: 'ws-fitness', name: 'Fitness', icon: '💪', theme: { accent: '#22C55E', gradient: ['#22C55E', '#14B8A6'] } },
  { id: 'ws-business', name: 'Business', icon: '📈', theme: { accent: '#F97316', gradient: ['#F97316', '#EF4444'] } },
  { id: 'ws-personal', name: 'Personal', icon: '🏠', theme: { accent: '#38BDF8', gradient: ['#38BDF8', '#818CF8'] } },
  { id: 'ws-coding', name: 'Coding', icon: '💻', theme: { accent: '#22D3EE', gradient: ['#22D3EE', '#6366F1'] } },
  { id: 'ws-finance', name: 'Finance', icon: '💰', theme: { accent: '#EAB308', gradient: ['#EAB308', '#F97316'] } },
];

function seedTasks(now: number): { tasks: Record<string, Task>; order: Record<string, string[]> } {
  const tasks: Record<string, Task> = {};
  const order: Record<string, string[]> = {};
  for (const ws of seedWorkspaces) order[ws.id] = [];

  const mk = (
    ws: string,
    title: string,
    partial: Partial<Omit<Task, 'id' | 'workspaceId' | 'title'>> & { id?: string }
  ) => {
    const id = partial.id ?? newId();
    const t: Task = {
      id,
      workspaceId: ws,
      title,
      notes: partial.notes ?? '',
      done: partial.done ?? false,
      priority: partial.priority ?? 'medium',
      tags: partial.tags ?? [],
      color: partial.color ?? '#6366F1',
      dueAt: partial.dueAt ?? null,
      remindAt: partial.remindAt ?? null,
      estimatedMinutes: partial.estimatedMinutes ?? null,
      subtasks: partial.subtasks ?? [],
      recurrence: partial.recurrence ?? { type: 'none' },
      attachmentUris: partial.attachmentUris ?? [],
      completedAt: partial.completedAt ?? null,
      timeSpentSeconds: partial.timeSpentSeconds ?? 0,
      createdAt: partial.createdAt ?? now,
    };
    tasks[id] = t;
    order[ws].push(id);
    return id;
  };

  mk('ws-coding', 'Ship Orbit MVP', {
    priority: 'high',
    tags: ['deep work'],
    color: '#6366F1',
    dueAt: now + 86400000 * 2,
    estimatedMinutes: 120,
    subtasks: [
      { id: newId(), title: 'Navigation shell', done: true },
      { id: newId(), title: 'Persistence layer', done: false },
    ],
  });
  mk('ws-study', 'Read 20 pages — ML foundations', {
    remindAt: new Date(new Date().setHours(19, 0, 0, 0)).getTime(),
    recurrence: { type: 'daily' },
    tags: ['evening'],
    color: '#A855F7',
  });
  mk('ws-fitness', 'Zone-2 cardio 40m', {
    dueAt: now + 86400000,
    tags: ['health'],
    color: '#22C55E',
  });

  return { tasks, order };
}

function seedGoals(now: number): { goals: Record<string, Goal>; order: Record<string, string[]> } {
  const goals: Record<string, Goal> = {};
  const order: Record<string, string[]> = {};
  for (const ws of seedWorkspaces) order[ws.id] = [];

  const endYear = new Date(now);
  endYear.setFullYear(endYear.getFullYear() + 1);

  const milestones: GoalMilestone[] = [
    { id: newId(), title: 'Foundations course', done: true, targetDate: now - 86400000 * 10 },
    { id: newId(), title: 'First portfolio project', done: false, targetDate: now + 86400000 * 45 },
    { id: newId(), title: 'Interview-ready capstone', done: false, targetDate: endYear.getTime() },
  ];

  const gId = newId();
  goals[gId] = {
    id: gId,
    workspaceId: 'ws-coding',
    title: 'Learn AI in 1 year',
    description: 'Structured path from Python refresh to applied ML.',
    startAt: now - 86400000 * 14,
    deadlineAt: endYear.getTime(),
    progress: 34,
    milestones,
    dailyMinutes: { [ymd(new Date(now))]: 45, [ymd(new Date(now - 86400000))]: 30 },
    totalMinutesInvested: 420,
    streak: 5,
    icon: '🤖',
    accentColor: '#818CF8',
    createdAt: now,
  };
  order['ws-coding'].push(gId);

  const g2 = newId();
  goals[g2] = {
    id: g2,
    workspaceId: 'ws-finance',
    title: 'Save $10,000',
    description: 'Emergency fund + travel buffer.',
    startAt: now - 86400000 * 30,
    deadlineAt: now + 86400000 * 180,
    progress: 52,
    milestones: [
      { id: newId(), title: 'Open high-yield account', done: true, targetDate: null },
      { id: newId(), title: 'Automate 15% transfers', done: false, targetDate: null },
    ],
    dailyMinutes: {},
    totalMinutesInvested: 180,
    streak: 2,
    icon: '🏦',
    accentColor: '#EAB308',
    createdAt: now,
  };
  order['ws-finance'].push(g2);

  return { goals, order };
}

export interface OrbitStore {
  workspaces: Workspace[];
  activeWorkspaceId: string;
  tasks: Record<string, Task>;
  taskOrderByWorkspace: Record<string, string[]>;
  goals: Record<string, Goal>;
  goalOrderByWorkspace: Record<string, string[]>;
  completedTaskLog: CompletedTaskEntry[];
  sessions: FocusSessionLog[];
  prefs: UserPrefs;
  hydrated: boolean;
  setHydrated: (v: boolean) => void;

  setActiveWorkspace: (id: string) => void;
  addWorkspace: (name: string, icon?: string) => void;
  updateWorkspaceTheme: (id: string, theme: Workspace['theme']) => void;

  addTask: (partial: Partial<Task> & Pick<Task, 'title'>) => string;
  updateTask: (id: string, patch: Partial<Task>) => void;
  removeTask: (id: string) => void;
  toggleTaskDone: (id: string) => void;
  reorderTasks: (workspaceId: string, orderedIds: string[]) => void;
  addSubtask: (taskId: string, title: string) => void;
  toggleSubtask: (taskId: string, subId: string) => void;

  addGoal: (partial: Partial<Goal> & Pick<Goal, 'title' | 'deadlineAt'>) => string;
  updateGoal: (id: string, patch: Partial<Goal>) => void;
  bumpGoalProgress: (id: string, delta: number) => void;
  toggleMilestone: (goalId: string, msId: string) => void;
  addGoalMinutes: (goalId: string, minutes: number) => void;

  logSession: (s: Omit<FocusSessionLog, 'id'>) => void;
  appendPrefs: (p: Partial<UserPrefs>) => void;

  importSnapshot: (json: unknown) => void;
  exportSnapshot: () => string;
}

const defaultPrefs: UserPrefs = {
  themeMode: 'system',
  notificationsEnabled: true,
  defaultPomodoroWork: 25 * 60,
  defaultPomodoroBreak: 5 * 60,
  motivationalCopy: true,
};

const now = Date.now();
const seededTasks = seedTasks(now);
const seededGoals = seedGoals(now);

export const useOrbitStore = create<OrbitStore>()(
  persist(
    (set, get) => ({
      workspaces: seedWorkspaces,
      activeWorkspaceId: seedWorkspaces[0].id,
      tasks: seededTasks.tasks,
      taskOrderByWorkspace: seededTasks.order,
      goals: seededGoals.goals,
      goalOrderByWorkspace: seededGoals.order,
      completedTaskLog: [],
      sessions: [],
      prefs: defaultPrefs,
      hydrated: false,

      setHydrated: (v) => set({ hydrated: v }),

      setActiveWorkspace: (id) => set({ activeWorkspaceId: id }),

      addWorkspace: (name, icon = '✨') =>
        set((s) => {
          const id = newId();
          const ws: Workspace = {
            id,
            name: name.trim() || 'Custom',
            icon,
            theme: { accent: '#94A3B8', gradient: ['#64748B', '#94A3B8'] },
          };
          return {
            workspaces: [...s.workspaces, ws],
            taskOrderByWorkspace: { ...s.taskOrderByWorkspace, [id]: [] },
            goalOrderByWorkspace: { ...s.goalOrderByWorkspace, [id]: [] },
            activeWorkspaceId: id,
          };
        }),

      updateWorkspaceTheme: (id, theme) =>
        set((s) => ({
          workspaces: s.workspaces.map((w) => (w.id === id ? { ...w, theme } : w)),
        })),

      addTask: (partial) => {
        const id = newId();
        const ws = partial.workspaceId ?? get().activeWorkspaceId;
        const t: Task = {
          id,
          workspaceId: ws,
          title: partial.title,
          notes: partial.notes ?? '',
          done: false,
          priority: partial.priority ?? 'medium',
          tags: partial.tags ?? [],
          color: partial.color ?? '#6366F1',
          dueAt: partial.dueAt ?? null,
          remindAt: partial.remindAt ?? null,
          estimatedMinutes: partial.estimatedMinutes ?? null,
          subtasks: partial.subtasks ?? [],
          recurrence: partial.recurrence ?? { type: 'none' },
          attachmentUris: partial.attachmentUris ?? [],
          completedAt: null,
          timeSpentSeconds: partial.timeSpentSeconds ?? 0,
          createdAt: partial.createdAt ?? Date.now(),
        };
        set((s) => ({
          tasks: { ...s.tasks, [id]: t },
          taskOrderByWorkspace: {
            ...s.taskOrderByWorkspace,
            [ws]: [...(s.taskOrderByWorkspace[ws] ?? []), id],
          },
        }));
        return id;
      },

      updateTask: (id, patch) =>
        set((s) => {
          const cur = s.tasks[id];
          if (!cur) return s;
          return { tasks: { ...s.tasks, [id]: { ...cur, ...patch } } };
        }),

      removeTask: (id) =>
        set((s) => {
          const t = s.tasks[id];
          if (!t) return s;
          const { [id]: _, ...rest } = s.tasks;
          return {
            tasks: rest,
            taskOrderByWorkspace: {
              ...s.taskOrderByWorkspace,
              [t.workspaceId]: (s.taskOrderByWorkspace[t.workspaceId] ?? []).filter((x) => x !== id),
            },
          };
        }),

      toggleTaskDone: (id) =>
        set((s) => {
          const t = s.tasks[id];
          if (!t) return s;
          const nowTs = Date.now();
          if (t.done) {
            const next = { ...t, done: false, completedAt: null };
            return { tasks: { ...s.tasks, [id]: next } };
          }
          const log: CompletedTaskEntry = {
            taskId: id,
            title: t.title,
            workspaceId: t.workspaceId,
            completedAt: nowTs,
          };
          let nextTask: Task =
            t.recurrence.type === 'daily'
              ? {
                  ...t,
                  done: false,
                  completedAt: null,
                  dueAt: (t.dueAt ?? nowTs) + 86400000,
                }
              : { ...t, done: true, completedAt: nowTs };
          const completedLog =
            t.recurrence.type === 'daily'
              ? s.completedTaskLog
              : [...s.completedTaskLog, log].slice(-200);
          return {
            tasks: { ...s.tasks, [id]: nextTask },
            completedTaskLog: completedLog,
          };
        }),

      reorderTasks: (workspaceId, orderedIds) =>
        set((s) => ({
          taskOrderByWorkspace: { ...s.taskOrderByWorkspace, [workspaceId]: orderedIds },
        })),

      addSubtask: (taskId, title) =>
        set((s) => {
          const t = s.tasks[taskId];
          if (!t) return s;
          const sub: Subtask = { id: newId(), title, done: false };
          return {
            tasks: {
              ...s.tasks,
              [taskId]: { ...t, subtasks: [...t.subtasks, sub] },
            },
          };
        }),

      toggleSubtask: (taskId, subId) =>
        set((s) => {
          const t = s.tasks[taskId];
          if (!t) return s;
          return {
            tasks: {
              ...s.tasks,
              [taskId]: {
                ...t,
                subtasks: t.subtasks.map((x) => (x.id === subId ? { ...x, done: !x.done } : x)),
              },
            },
          };
        }),

      addGoal: (partial) => {
        const id = newId();
        const ws = partial.workspaceId ?? get().activeWorkspaceId;
        const ts = Date.now();
        const g: Goal = {
          id,
          workspaceId: ws,
          title: partial.title,
          description: partial.description ?? '',
          startAt: partial.startAt ?? ts,
          deadlineAt: partial.deadlineAt,
          progress: partial.progress ?? 0,
          milestones: partial.milestones ?? [],
          dailyMinutes: partial.dailyMinutes ?? {},
          totalMinutesInvested: partial.totalMinutesInvested ?? 0,
          streak: partial.streak ?? 0,
          icon: partial.icon ?? '🎯',
          accentColor: partial.accentColor ?? '#6366F1',
          createdAt: partial.createdAt ?? ts,
        };
        set((s) => ({
          goals: { ...s.goals, [id]: g },
          goalOrderByWorkspace: {
            ...s.goalOrderByWorkspace,
            [ws]: [...(s.goalOrderByWorkspace[ws] ?? []), id],
          },
        }));
        return id;
      },

      updateGoal: (id, patch) =>
        set((s) => {
          const g = s.goals[id];
          if (!g) return s;
          return { goals: { ...s.goals, [id]: { ...g, ...patch } } };
        }),

      bumpGoalProgress: (id, delta) =>
        set((s) => {
          const g = s.goals[id];
          if (!g) return s;
          const p = Math.min(100, Math.max(0, g.progress + delta));
          return { goals: { ...s.goals, [id]: { ...g, progress: p } } };
        }),

      toggleMilestone: (goalId, msId) =>
        set((s) => {
          const g = s.goals[goalId];
          if (!g) return s;
          const milestones = g.milestones.map((m) => (m.id === msId ? { ...m, done: !m.done } : m));
          const doneRatio =
            milestones.length === 0 ? 0 : milestones.filter((m) => m.done).length / milestones.length;
          return {
            goals: {
              ...s.goals,
              [goalId]: { ...g, milestones, progress: Math.round(doneRatio * 100) },
            },
          };
        }),

      addGoalMinutes: (goalId, minutes) =>
        set((s) => {
          const g = s.goals[goalId];
          if (!g) return s;
          const key = ymd(new Date());
          const dailyMinutes = { ...g.dailyMinutes, [key]: (g.dailyMinutes[key] ?? 0) + minutes };
          return {
            goals: {
              ...s.goals,
              [goalId]: {
                ...g,
                dailyMinutes,
                totalMinutesInvested: g.totalMinutesInvested + minutes,
              },
            },
          };
        }),

      logSession: (entry) =>
        set((s) => ({
          sessions: [...s.sessions, { ...entry, id: newId() }].slice(-500),
        })),

      appendPrefs: (p) => set((s) => ({ prefs: { ...s.prefs, ...p } })),

      exportSnapshot: () =>
        JSON.stringify(
          {
            workspaces: get().workspaces,
            activeWorkspaceId: get().activeWorkspaceId,
            tasks: get().tasks,
            taskOrderByWorkspace: get().taskOrderByWorkspace,
            goals: get().goals,
            goalOrderByWorkspace: get().goalOrderByWorkspace,
            completedTaskLog: get().completedTaskLog,
            sessions: get().sessions,
            prefs: get().prefs,
          },
          null,
          2
        ),

      importSnapshot: (json) => {
        if (typeof json !== 'object' || json === null) return;
        const o = json as Record<string, unknown>;
        if (!o.workspaces || !o.tasks) return;
        set({
          workspaces: o.workspaces as Workspace[],
          activeWorkspaceId: (o.activeWorkspaceId as string) ?? seedWorkspaces[0].id,
          tasks: o.tasks as Record<string, Task>,
          taskOrderByWorkspace: (o.taskOrderByWorkspace as Record<string, string[]>) ?? {},
          goals: (o.goals as Record<string, Goal>) ?? {},
          goalOrderByWorkspace: (o.goalOrderByWorkspace as Record<string, string[]>) ?? {},
          completedTaskLog: (o.completedTaskLog as CompletedTaskEntry[]) ?? [],
          sessions: (o.sessions as FocusSessionLog[]) ?? [],
          prefs: { ...defaultPrefs, ...(o.prefs as UserPrefs) },
        });
      },
    }),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({
        workspaces: s.workspaces,
        activeWorkspaceId: s.activeWorkspaceId,
        tasks: s.tasks,
        taskOrderByWorkspace: s.taskOrderByWorkspace,
        goals: s.goals,
        goalOrderByWorkspace: s.goalOrderByWorkspace,
        completedTaskLog: s.completedTaskLog,
        sessions: s.sessions,
        prefs: s.prefs,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      },
    }
  )
);
