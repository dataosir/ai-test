import { NavLink, Outlet } from "react-router-dom";

const groups = [
  {
    title: "概览",
    items: [{ to: "/workspace", label: "工作台" }],
  },
  {
    title: "需求与知识",
    items: [
      { to: "/prd", label: "PRD 分析" },
      { to: "/kb", label: "知识问答" },
    ],
  },
  {
    title: "研发助手",
    items: [{ to: "/assistant", label: "研发助手" }],
  },
  {
    title: "质量保障",
    items: [
      { to: "/efficiency/pipeline", label: "场景流水线" },
      { to: "/efficiency/records", label: "运行记录" },
      { to: "/efficiency/data-factory", label: "数据构造" },
      { to: "/caseforge/generate", label: "用例生成" },
      { to: "/caseforge/p0", label: "P0 用例" },
      { to: "/caseforge/cases", label: "全部用例" },
      { to: "/ui-automation", label: "UI 自动化" },
      { to: "/ui-automation/tasks", label: "生成的用例" },
      { to: "/ui-automation/environments", label: "环境账号" },
    ],
  },
  {
    title: "AI 配置",
    items: [
      { to: "/ai-config/prompts", label: "提示词管理" },
      { to: "/ai-config/skills", label: "Skill 管理" },
      { to: "/ai-config/kb", label: "知识库" },
      { to: "/ai-config/llm-models", label: "LLM 模型" },
    ],
  },
  {
    title: "运维工具",
    items: [
      { to: "/tools/platform", label: "平台工具" },
      { to: "/tools/mse", label: "配置管理" },
      { to: "/tools/mock", label: "Mock 配置" },
      { to: "/tools/mq-mock", label: "MQ 模拟发送" },
      { to: "/tools/redis-cache", label: "Redis 缓存" },
      { to: "/tools/schedules", label: "定时任务" },
      { to: "/tools/deploy", label: "部署最新代码" },
      { to: "/logs/live", label: "实时日志" },
    ],
  },
];

export function AppShell() {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          AILab
          <span className="brand-sub">AI 提效平台</span>
        </div>
        {groups.map((g) => (
          <div className="nav-group" key={g.title}>
            <div className="nav-group-title">{g.title}</div>
            {g.items.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
              >
                {item.label}
              </NavLink>
            ))}
          </div>
        ))}
      </aside>
      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}
