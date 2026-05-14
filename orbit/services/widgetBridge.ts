/**
 * Placeholder bridge for native home-screen widgets (WidgetKit / AppWidget).
 * Expose goal + countdown IDs via shared app group / data store from native code.
 */
export const widgetBridge = {
  publishGoalSnapshot(_payload: { title: string; deadline: number; progress: number }) {
    /* wire native module */
  },
};
