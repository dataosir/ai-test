import { api } from "./client";

export type Scene = "prd_analysis" | "kb_qa" | "dev_assistant" | "qa_pipeline";

export type TaskSummary = {
  id: string;
  scene: Scene;
  status: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  conclusion: string;
};

export type Task = TaskSummary & {
  input: string;
  meta: Record<string, unknown>;
  result: Record<string, unknown>;
  steps: Array<Record<string, unknown>>;
  messages: Array<Record<string, unknown>>;
  linkedRunId?: string | null;
  error?: string | null;
};

export function listTasks(scene?: Scene) {
  const q = scene ? `?scene=${scene}` : "";
  return api<{ items: TaskSummary[] }>(`/api/agent/tasks${q}`);
}

export function createTask(body: { scene: Scene; title?: string; input: string; meta?: Record<string, unknown> }) {
  return api<{ task: Task }>("/api/agent/tasks", { method: "POST", body: JSON.stringify(body) });
}

export function getTask(id: string) {
  return api<{ task: Task }>(`/api/agent/tasks/${id}`);
}

export function taskToQa(id: string, url?: string) {
  return api<{ task: Task; run: { id: string } }>(`/api/agent/tasks/${id}/to-qa`, {
    method: "POST",
    body: JSON.stringify({ url: url || null, sourceType: "auto" }),
  });
}
