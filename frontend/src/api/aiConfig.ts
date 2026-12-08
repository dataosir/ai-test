import { api } from "./client";

export function listPrompts() {
  return api<{ items: Array<Record<string, unknown>> }>("/api/ai-config/prompts");
}

export function upsertPrompt(body: Record<string, unknown>) {
  return api<{ item: Record<string, unknown> }>("/api/ai-config/prompts", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export function listSkills() {
  return api<{ items: Array<Record<string, unknown>> }>("/api/ai-config/skills");
}

export function upsertSkill(body: Record<string, unknown>) {
  return api<{ item: Record<string, unknown> }>("/api/ai-config/skills", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export function listModels() {
  return api<{ items: Array<Record<string, unknown>> }>("/api/ai-config/llm-models");
}

export function upsertModel(body: Record<string, unknown>) {
  return api<{ item: Record<string, unknown> }>("/api/ai-config/llm-models", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export function listKb() {
  return api<{ items: Array<Record<string, unknown>> }>("/api/ai-config/kb");
}

export function upsertKb(body: Record<string, unknown>) {
  return api<{ item: Record<string, unknown> }>("/api/ai-config/kb", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export function deleteKb(id: string) {
  return api<{ ok: boolean }>(`/api/ai-config/kb/${id}`, { method: "DELETE" });
}

export function listEnvProfiles() {
  return api<{ items: Array<Record<string, unknown>> }>("/api/env-profiles");
}

export function upsertEnvProfile(body: Record<string, unknown>) {
  return api<{ item: Record<string, unknown> }>("/api/env-profiles", {
    method: "POST",
    body: JSON.stringify(body),
  });
}
