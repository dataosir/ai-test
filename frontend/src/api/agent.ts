import { api } from "./client";
import type { PrototypeImage, Run, RunSummary, SourceType } from "../types/run";

export function listRuns() {
  return api<{ ok: true; items: RunSummary[] }>("/api/agent/runs");
}

export function getRun(id: string) {
  return api<{ ok: true; run: Run }>(`/api/agent/runs/${encodeURIComponent(id)}`);
}

export function createRun(body: {
  url: string;
  sourceType: SourceType;
  prototypeImages?: string[];
}) {
  return api<{ ok: true; run: Run }>("/api/agent/runs", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export function reviewRun(id: string) {
  return api<{ ok: true; run: Run }>(`/api/agent/runs/${encodeURIComponent(id)}/review`, {
    method: "POST",
    body: "{}",
  });
}

export async function uploadPrototypes(files: File[]) {
  const fd = new FormData();
  files.forEach((f) => fd.append("files", f));
  return api<{ ok: true; images: PrototypeImage[] }>("/api/prototypes", {
    method: "POST",
    body: fd,
  });
}
