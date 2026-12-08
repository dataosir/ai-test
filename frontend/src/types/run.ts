export type SourceType = "auto" | "feishu" | "yunxiao";
export type RunStatus = "running" | "completed" | "failed";

export interface Step {
  node: string;
  title: string;
  status: "success" | "failed" | "skipped" | "running";
  summary: string;
  at: string;
  durationMs: number;
  mock?: boolean;
}

export interface RunSummary {
  id: string;
  status: RunStatus;
  url: string;
  sourceType: string;
  currentNode: string;
  error: string | null;
  createdAt: string;
  updatedAt: string;
  title: string;
  conclusion: string;
}

export interface Run extends RunSummary {
  steps: Step[];
  requirement: Record<string, unknown> | null;
  cases: Array<Record<string, unknown>>;
  apiCases: Array<Record<string, unknown>>;
  uiCases: Array<Record<string, unknown>>;
  uiAutomation: Record<string, unknown> | null;
  apiAutomation: Record<string, unknown> | null;
  bugs: Record<string, unknown> | null;
  report: Record<string, unknown> | null;
  dialogues: Array<Record<string, unknown>>;
  review: { status?: string; summary?: string } | null;
  codeReview: Record<string, unknown> | null;
  prototypeImages?: string[];
}

export interface PrototypeImage {
  id: string;
  url: string;
  name: string;
  size: number;
  type: "html" | "image" | string;
}
