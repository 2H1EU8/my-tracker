import type { ChecklistItem } from "../../domain/model";

// ─── UI save / mutation state ─────────────────────────────────────────────────

export type SaveState = "idle" | "saving" | "saved" | "failed";

export interface RetryOperation {
  action: () => Promise<unknown>;
  successMessage: string | ((result: unknown) => string);
  getFocusSelector: (() => string | undefined) | undefined;
  refresh: () => Promise<void>;
}

// ─── Note / reminder optional link ───────────────────────────────────────────

export type LinkDraft =
  | { kind: "none" }
  | { kind: "goal"; goalId: string }
  | { kind: "task"; goalId: string; taskId: string };

// ─── Task checklist loading ───────────────────────────────────────────────────

export type ChecklistLoadState =
  | { status: "loading" }
  | { status: "loaded"; items: ChecklistItem[] }
  | { status: "failed"; error: string };

// ─── Import summary returned by TrackerService.importAiPlan ──────────────────

export interface ImportSummary {
  goalsImported: number;
  phasesImported: number;
  tasksImported: number;
  checklistItemsImported: number;
}
