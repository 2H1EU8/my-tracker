import type { TaskStatus } from "../../domain/model";

// ─── Drag-and-drop data transfer types ───────────────────────────────────────

export const DRAG_TYPE_NOTE = "tracker/note" as const;
export const DRAG_TYPE_TASK = "tracker/task" as const;

// ─── Status display labels ────────────────────────────────────────────────────

export const STATUS_LABELS: Record<TaskStatus, string> = {
  todo: "Todo",
  in_progress: "In Progress",
  done: "Done",
};
