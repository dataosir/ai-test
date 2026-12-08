import { useLocation } from "react-router-dom";

const COPY: Record<string, { title: string; summary: string }> = {
  "/workspace": {
    title: "工作台",
    summary: "首页快捷入口与环境连通性检测。MVP-1 占位，后续接入 ES 健康检查与模块卡片。",
  },
  "/caseforge/generate": {
    title: "测试用例生成",
    summary: "云效/飞书 → Skill/知识库 → 飞书 Wiki/表格/xmind。将在 MVP-2 实装。",
  },
  "/logs/live": {
    title: "实时日志",
    summary: "按秒追 Elasticsearch 日志。后续阶段接入。",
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
          本页路径与参考站对齐，用于导航完整性。优先完成「测试提效」主路径后，按
          MVP-2/3/4 顺序替换占位。
        </p>
        <p className="muted" style={{ marginBottom: 0 }}>
          详见 <code>docs/product/02-feature-map.md</code> 与 <code>docs/plan/03-progress.md</code>
        </p>
      </div>
    </div>
  );
}
