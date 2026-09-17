import { DomainError } from "../../domain/errors";
import type {
  Goal,
  GoalTree,
  Note,
  NoteLinkTarget,
  Phase,
  Task,
} from "../../domain/model";
import type { LinkDraft } from "./types";

// ─── Error message ────────────────────────────────────────────────────────────

export function getErrorMessage(error: unknown): string {
  if (error instanceof DomainError) {
    return error.message;
  }
  return "This change was not saved. Your draft is still here.";
}

// ─── Task context lookup ──────────────────────────────────────────────────────

export interface TaskContext {
  goal: Goal;
  phase: Phase;
  task: Task;
}

export function findTaskContext(
  goals: readonly GoalTree[] | undefined,
  taskId: string,
): TaskContext | undefined {
  if (goals === undefined) {
    return undefined;
  }

  for (const goalTree of goals) {
    for (const phaseTree of goalTree.phases) {
      const task = phaseTree.tasks.find((candidate) => candidate.id === taskId);
      if (task !== undefined) {
        return { goal: goalTree.goal, phase: phaseTree.phase, task };
      }
    }
  }
  return undefined;
}

// ─── Link draft helpers ───────────────────────────────────────────────────────

export function linkDraftForNote(
  note: Note,
  goals: readonly GoalTree[] | undefined,
): LinkDraft {
  if (note.linkedGoalId !== undefined) {
    return { kind: "goal", goalId: note.linkedGoalId };
  }
  if (note.linkedTaskId !== undefined) {
    return {
      kind: "task",
      goalId: findTaskContext(goals, note.linkedTaskId)?.goal.id ?? "",
      taskId: note.linkedTaskId,
    };
  }
  return { kind: "none" };
}

export function linkTargetForDraft(draft: LinkDraft): NoteLinkTarget {
  if (draft.kind === "none") {
    return draft;
  }
  if (draft.kind === "goal" && draft.goalId !== "") {
    return { kind: "goal", goalId: draft.goalId };
  }
  if (draft.kind === "task" && draft.taskId !== "") {
    return { kind: "task", taskId: draft.taskId };
  }
  throw new DomainError(
    "invalid_note_link",
    `Choose a ${draft.kind} to link, or select No link.`,
  );
}

export function noteMatchesLinkDraft(note: Note, draft: LinkDraft): boolean {
  switch (draft.kind) {
    case "none":
      return note.linkedGoalId === undefined && note.linkedTaskId === undefined;
    case "goal":
      return note.linkedGoalId === draft.goalId;
    case "task":
      return note.linkedTaskId === draft.taskId;
  }
}

// ─── Note display helpers ─────────────────────────────────────────────────────

export function noteLinkLabel(
  note: Note,
  goals: readonly GoalTree[] | undefined,
): string | undefined {
  if (note.linkedGoalId !== undefined) {
    const goal = goals?.find(
      ({ goal: candidate }) => candidate.id === note.linkedGoalId,
    );
    return goal === undefined ? "Goal unavailable" : `Goal: ${goal.goal.title}`;
  }
  if (note.linkedTaskId !== undefined) {
    const context = findTaskContext(goals, note.linkedTaskId);
    return context === undefined
      ? "Task unavailable"
      : `Task: ${context.goal.title} / ${context.phase.title} / ${context.task.title}`;
  }
  return undefined;
}

export function noteExcerpt(body: string): string {
  const firstLine =
    body
      .split(/\r?\n/)
      .map((line) => line.trim())
      .find((line) => line.length > 0) ?? body.trim();
  return firstLine.length <= 80 ? firstLine : `${firstLine.slice(0, 79)}…`;
}

/** Deterministic color variant derived from a goal ID. */
export function noteColor(goalId: string): string {
  const variants = ["amber", "sage", "blue", "mauve", "clay"];
  let hash = 0;
  for (const character of goalId) {
    hash = ((hash * 31 + character.charCodeAt(0)) >>> 0);
  }
  return variants[hash % variants.length] ?? "amber";
}

// ─── Date formatting ──────────────────────────────────────────────────────────

export function formatUpdatedAt(timestamp: string): string {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(timestamp));
}

/**
 * Convert a UTC ISO timestamp to the `datetime-local` input value format
 * by adjusting for the local timezone offset.
 */
export function utcToLocalDatetimeInput(utcIso: string): string {
  return new Date(
    new Date(utcIso).getTime() - new Date().getTimezoneOffset() * 60_000,
  )
    .toISOString()
    .slice(0, 16);
}
