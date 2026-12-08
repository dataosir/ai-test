import type { Run, Step } from "../types/run";

export type PhaseState = "pending" | "running" | "success" | "failed" | "skipped";

export interface FlowLane {
  id: string;
  title: string;
  kind: string;
  source: "ui" | "api" | "codeReview";
  phase: "generate" | "run";
  state: PhaseState;
  summary: string;
}

export interface FlowPhase {
  id: string;
  title: string;
  detail: string;
  index: number;
  state: PhaseState;
  summary: string;
  lanes?: FlowLane[];
}

const FLOW_DEF: Array<Omit<FlowPhase, "index" | "state" | "summary"> & { detail: string }> = [
  { id: "recognize", title: "识别需求", detail: "读取飞书 PRD 或云效链接" },
  { id: "cases", title: "生成用例", detail: "按需求生成测试用例" },
  { id: "review", title: "用例评审", detail: "确认飞书用例后继续" },
  {
    id: "generate",
    title: "生成脚本",
    detail: "自动化",
    lanes: [
      { id: "gen-ui", title: "UI 自动化", kind: "UI", source: "ui", phase: "generate", state: "pending", summary: "" },
      { id: "gen-api", title: "接口自动化", kind: "API", source: "api", phase: "generate", state: "pending", summary: "" },
      {
        id: "cr-backend",
        title: "后端代码走查",
        kind: "CR",
        source: "codeReview",
        phase: "run",
        state: "pending",
        summary: "",
      },
    ],
  },
  {
    id: "execute",
    title: "运行脚本",
    detail: "执行自动化",
    lanes: [
      { id: "run-ui", title: "UI 自动化", kind: "UI", source: "ui", phase: "run", state: "pending", summary: "" },
      { id: "run-api", title: "接口自动化", kind: "API", source: "api", phase: "run", state: "pending", summary: "" },
    ],
  },
  { id: "analyze", title: "分析结果", detail: "汇总失败项并提交缺陷" },
  { id: "report", title: "测试报告", detail: "按运行结果输出测试报告" },
];

function stepMap(run: Run | null): Map<string, Step> {
  const m = new Map<string, Step>();
  for (const s of run?.steps || []) m.set(s.node, s);
  return m;
}

function nodeState(run: Run | null, node: string): PhaseState {
  if (!run) return "pending";
  const step = stepMap(run).get(node);
  if (step) {
    if (step.status === "success") return "success";
    if (step.status === "failed") return "failed";
    if (step.status === "skipped") return "skipped";
    return "running";
  }
  if (run.currentNode === node && run.status === "running") return "running";
  return "pending";
}

function laneState(run: Run | null, source: FlowLane["source"], phase: FlowLane["phase"]): PhaseState {
  const node =
    source === "ui"
      ? "ui_automation"
      : source === "api"
        ? "apifox_automation"
        : "code_review_automation";
  const st = nodeState(run, node);
  if (phase === "generate") {
    if (st === "pending") return "pending";
    if (st === "running") return "running";
    if (st === "failed") return "failed";
    if (st === "skipped" || st === "success") return "success";
  }
  return st;
}

function laneSummary(run: Run | null, source: FlowLane["source"], phase: FlowLane["phase"], state: PhaseState): string {
  if (!run) return "";
  if (source === "codeReview") {
    const cr = run.codeReview || {};
    if (state === "pending") return "等待用例评审后启动";
    if (state === "skipped") return String(cr.note || "未识别到后端仓库");
    if (state === "success") return `扫描 ${cr.fileCount || 0} 个文件`;
    return String(cr.note || "");
  }
  if (source === "ui") {
    const u = run.uiAutomation;
    if (phase === "generate") {
      if (state === "pending") return "等待用例";
      if (state === "running") return "正在生成";
      return u ? `已生成 ${u.total || 0} 条` : "没有可执行的UI用例";
    }
    if (!u) return state === "running" ? "正在执行" : "等待脚本生成";
    return `通过 ${u.passed || 0} · 失败 ${u.failed || 0}`;
  }
  const a = run.apiAutomation;
  if (phase === "generate") {
    if (state === "pending") return "等待用例";
    if (state === "running") return "正在生成";
    return a ? `已生成 ${(a.scripts as unknown[] | undefined)?.length || a.passed || 0} 条` : "没有可执行的接口用例";
  }
  if (!a) return state === "running" ? "正在执行" : "等待脚本生成";
  return `通过 ${a.passed || 0} · 失败 ${a.failed || 0}`;
}

function phaseSummary(run: Run | null, id: string, fallback: string): string {
  if (!run) return fallback;
  const steps = stepMap(run);
  if (id === "recognize") return steps.get("parse_input")?.summary || "需求已识别";
  if (id === "cases") {
    if (run.cases?.length) return `已生成 ${run.cases.length} 条用例`;
    return steps.get("caseforge")?.summary || fallback;
  }
  if (id === "review") {
    if (run.review?.status === "waiting") return "请在飞书确认用例后点击继续";
    if (run.review?.status === "done") return run.review.summary || "用例已确认";
    return fallback;
  }
  if (id === "analyze") {
    const bugs = (run.bugs?.bugs as unknown[] | undefined) || [];
    return bugs.length ? `已提交 ${bugs.length} 个缺陷` : steps.get("submit_bugs")?.summary || "结果已汇总";
  }
  if (id === "report") return steps.get("write_report")?.summary || "报告已生成";
  return fallback;
}

export function buildFlow(run: Run | null): FlowPhase[] {
  return FLOW_DEF.map((def, index) => {
    if (!def.lanes) {
      const nodeMap: Record<string, string> = {
        recognize: "parse_input",
        cases: "caseforge",
        review: "case_review",
        analyze: "submit_bugs",
        report: "write_report",
      };
      let state = nodeState(run, nodeMap[def.id]);
      if (def.id === "review" && run?.review?.status === "waiting") state = "running";
      return {
        ...def,
        index: index + 1,
        state,
        summary: phaseSummary(run, def.id, def.detail),
      };
    }
    const lanes = def.lanes.map((lane) => {
      const state = laneState(run, lane.source, lane.phase);
      return {
        ...lane,
        state,
        summary: laneSummary(run, lane.source, lane.phase, state) || lane.title,
      };
    });
    let state: PhaseState = "pending";
    if (lanes.some((l) => l.state === "failed")) state = "failed";
    else if (lanes.some((l) => l.state === "running")) state = "running";
    else if (lanes.every((l) => l.state === "success" || l.state === "skipped")) state = "success";
    return {
      ...def,
      index: index + 1,
      state,
      summary: def.detail,
      lanes,
    };
  });
}

export function formatTime(v?: string | null) {
  if (!v) return "—";
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return v;
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

export function sourceLabel(v?: string) {
  if (v === "feishu") return "飞书 PRD";
  if (v === "yunxiao") return "云效需求";
  return "自动识别";
}

export function statusLabel(v?: string) {
  if (v === "completed") return "已完成";
  if (v === "failed") return "失败";
  if (v === "running") return "进行中";
  return v || "—";
}
