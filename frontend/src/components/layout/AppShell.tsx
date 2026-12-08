import { NavLink, Outlet } from "react-router-dom";

const groups = [
  {
    title: "概览",
    items: [{ to: "/workspace", label: "工作台" }],
  },
  {
    title: "测试提效",
    items: [
      { to: "/efficiency/pipeline", label: "测试流水线" },
      { to: "/efficiency/records", label: "测试记录" },
      { to: "/efficiency/data-factory", label: "数据构造" },
    ],
  },
  {
    title: "用例生成",
    items: [
      { to: "/caseforge/generate", label: "测试用例生成" },
      { to: "/caseforge/p0", label: "P0 用例" },
      { to: "/caseforge/cases", label: "全部用例" },
    ],
  },
  {
    title: "UI 自动化",
    items: [
      { to: "/ui-automation", label: "AI + UI 自动化" },
      { to: "/ui-automation/tasks", label: "生成的测试用例" },
      { to: "/ui-automation/environments", label: "环境账号" },
    ],
  },
  {
    title: "AI 生成配置",
    items: [
      { to: "/ai-config/prompts", label: "提示词管理" },
      { to: "/ai-config/skills", label: "用例生成 Skill" },
      { to: "/ai-config/kb", label: "知识图谱" },
      { to: "/ai-config/llm-models", label: "LLM 模型列表" },
    ],
  },
  {
    title: "工具",
    items: [
      { to: "/tools/platform", label: "测试工具" },
      { to: "/tools/mse", label: "配置管理" },
      { to: "/tools/mock", label: "Mock 配置" },
      { to: "/tools/mq-mock", label: "MQ 模拟发送" },
      { to: "/tools/redis-cache", label: "Redis 缓存" },
      { to: "/tools/schedules", label: "定时任务" },
      { to: "/tools/deploy", label: "部署最新代码" },
    ],
  },
  {
    title: "日志中心",
    items: [{ to: "/logs/live", label: "实时日志" }],
  },
];

export function AppShell() {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">企服测试平台 · EFLab</div>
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
