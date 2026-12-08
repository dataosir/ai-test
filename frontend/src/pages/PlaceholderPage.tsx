import { useLocation } from "react-router-dom";

const COPY: Record<string, { title: string; summary: string }> = {
  "/caseforge/generate": {
    title: "用例生成",
    summary: "从需求产出 Wiki / 表格 / xmind 用例。质量场景 Phase 4 实装。",
  },
  "/caseforge/p0": {
    title: "P0 用例",
    summary: "高优先级用例集合。后续与 CaseForge 打通。",
  },
  "/caseforge/cases": {
    title: "全部用例",
    summary: "用例库列表与检索。后续阶段接入。",
  },
  "/ui-automation": {
    title: "UI 自动化",
    summary: "AI + UI 自动化任务与环境。Phase 4 接入真实执行器。",
  },
  "/ui-automation/tasks": {
    title: "生成的用例",
    summary: "UI 自动化任务产物列表。",
  },
  "/ui-automation/environments": {
    title: "环境账号",
    summary: "UI 执行环境与账号管理。",
  },
  "/logs/live": {
    title: "实时日志",
    summary: "运维日志追更。Phase 5 按需接入。",
  },
  "/tools/platform": {
    title: "平台工具",
    summary: "通用运维工具入口。",
  },
  "/tools/mse": {
    title: "配置管理",
    summary: "配置中心相关工具占位。",
  },
  "/tools/mock": {
    title: "Mock 配置",
    summary: "接口 Mock 管理占位。",
  },
  "/tools/mq-mock": {
    title: "MQ 模拟发送",
    summary: "消息队列模拟发送占位。",
  },
  "/tools/redis-cache": {
    title: "Redis 缓存",
    summary: "缓存查看与清理占位。",
  },
  "/tools/schedules": {
    title: "定时任务",
    summary: "调度任务管理占位。",
  },
  "/tools/deploy": {
    title: "部署最新代码",
    summary: "部署入口占位；生产需鉴权令牌。",
  },
};

export function PlaceholderPage({ title, summary }: { title?: string; summary?: string }) {
  const loc = useLocation();
  const preset = COPY[loc.pathname];
  return (
    <div>
      <div className="page-head">
        <div>
          <h1>{title || preset?.title || "功能规划中"}</h1>
          <p>{summary || preset?.summary || `${loc.pathname} 已进入功能地图，实装见 docs/plan。`}</p>
        </div>
      </div>
      <div className="placeholder-card">
        <p style={{ marginTop: 0 }}>
          本页属于 AILab 功能地图中的规划能力。优先打通工作台、PRD 分析、知识问答、研发助手与质量场景主路径。
        </p>
        <p className="muted" style={{ marginBottom: 0 }}>
          详见 <code>docs/product/02-feature-map.md</code> 与 <code>docs/plan/03-progress.md</code>
        </p>
      </div>
    </div>
  );
}
