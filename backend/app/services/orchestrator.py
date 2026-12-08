from __future__ import annotations

import asyncio
import re
import uuid
from datetime import datetime, timezone
from typing import Any

from app.core.config import Settings
from app.models.run import Run, RunCreate, Step
from app.services.adapters import MockAdapter
from app.services.store import RunStore

NODE_FLOW = [
    "parse_input",
    "caseforge",
    "case_review",
    "ui_automation",
    "apifox_automation",
    "code_review_automation",
    "submit_bugs",
    "write_report",
]

NODE_TITLE = {
    "parse_input": "识别需求",
    "caseforge": "Caseforge 生成用例",
    "case_review": "用例评审",
    "ui_automation": "UI 自动化",
    "apifox_automation": "Apifox 接口自动化",
    "code_review_automation": "AI Code Review",
    "submit_bugs": "云效提交缺陷",
    "write_report": "生成测试报告",
}


def _now() -> str:
    return datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")


def _run_id() -> str:
    return f"run-{uuid.uuid4().hex[:12]}"


def _detect_source(url: str, source_type: str) -> str:
    if source_type in ("feishu", "yunxiao"):
        return source_type
    text = url.lower()
    if "feishu.cn" in text or "larksuite.com" in text:
        return "feishu"
    if "aliyun.com" in text or "devops.aliyun" in text or re.search(r"\b\d{6,}\b", text):
        return "yunxiao"
    return "feishu"


def _extract_doc_id(url: str) -> str:
    m = re.search(r"/wiki/([A-Za-z0-9]+)", url)
    if m:
        return m.group(1)
    m = re.search(r"([A-Za-z0-9]{10,})", url)
    return m.group(1) if m else "mock-doc"


class Orchestrator:
    def __init__(self, store: RunStore, settings: Settings) -> None:
        self.store = store
        self.settings = settings
        self.adapter = MockAdapter()
        self._tasks: dict[str, asyncio.Task[None]] = {}
        self._lock = asyncio.Lock()

    async def start(self) -> None:
        for run in self.store.list():
            if run.status == "running" and run.currentNode != "case_review":
                self._ensure_task(run.id)

    async def stop(self) -> None:
        tasks = list(self._tasks.values())
        for task in tasks:
            task.cancel()
        if tasks:
            await asyncio.gather(*tasks, return_exceptions=True)
        self._tasks.clear()

    def create(self, body: RunCreate) -> Run:
        now = _now()
        source = _detect_source(body.url, body.sourceType)
        run = Run(
            id=_run_id(),
            status="running",
            url=body.url.strip(),
            sourceType=source,
            currentNode="parse_input",
            createdAt=now,
            updatedAt=now,
            title="",
            prototypeImages=list(body.prototypeImages or []),
            dialogues=[],
        )
        self.store.save(run)
        return run

    def get(self, run_id: str) -> Run | None:
        return self.store.get(run_id)

    def list_runs(self) -> list[Run]:
        return self.store.list()

    def resume(self, run_id: str) -> None:
        self._ensure_task(run_id)

    def review(self, run_id: str) -> Run:
        run = self.store.get(run_id)
        if run is None:
            raise KeyError(run_id)
        if run.currentNode != "case_review":
            raise ValueError("当前不在用例评审节点")
        review = dict(run.review or {})
        if review.get("status") not in ("waiting", "refreshing", None):
            raise ValueError("评审已完成")
        run.review = {
            "status": "done",
            "summary": (
                f"已读取 UI 用例 {len(run.uiCases)} 条、API 接口用例 {len(run.apiCases)} 条；"
                f"手工用例 {len(run.cases)} 条已同步。"
            ),
        }
        run.steps.append(
            Step(
                node="case_review",
                title=NODE_TITLE["case_review"],
                status="success",
                summary=run.review["summary"],
                at=_now(),
                durationMs=200,
                mock=True,
            )
        )
        run.currentNode = "ui_automation"
        run.updatedAt = _now()
        self.store.save(run)
        return run

    def _ensure_task(self, run_id: str) -> None:
        existing = self._tasks.get(run_id)
        if existing and not existing.done():
            return
        self._tasks[run_id] = asyncio.create_task(self._drive(run_id), name=f"run-{run_id}")

    async def _drive(self, run_id: str) -> None:
        try:
            while True:
                run = self.store.get(run_id)
                if run is None or run.status != "running":
                    return
                node = run.currentNode
                if node == "case_review":
                    if (run.review or {}).get("status") == "waiting":
                        return
                if node == "__END__":
                    return
                await self._execute_node(run_id, node)
        except asyncio.CancelledError:
            raise
        except Exception as exc:  # noqa: BLE001
            run = self.store.get(run_id)
            if run:
                run.status = "failed"
                run.error = str(exc)
                run.updatedAt = _now()
                self.store.save(run)
        finally:
            self._tasks.pop(run_id, None)

    async def _execute_node(self, run_id: str, node: str) -> None:
        delay = max(0, self.settings.mock_step_delay_ms) / 1000
        started = datetime.now(timezone.utc)
        await asyncio.sleep(delay)
        await self.adapter.run({"node": node, "runId": run_id})
        async with self._lock:
            run = self.store.get(run_id)
            if run is None or run.status != "running" or run.currentNode != node:
                return
            duration = int((datetime.now(timezone.utc) - started).total_seconds() * 1000)
            self._apply_node(run, node, duration)
            self.store.save(run)

    def _apply_node(self, run: Run, node: str, duration_ms: int) -> None:
        now = _now()
        if node == "parse_input":
            doc_id = _extract_doc_id(run.url)
            label = "飞书 PRD" if run.sourceType == "feishu" else "云效需求"
            wiki = (
                f"https://wanlianyida.feishu.cn/wiki/{doc_id}"
                if run.sourceType == "feishu"
                else ""
            )
            run.requirement = {
                "summary": f"已识别为{label}，文档 {doc_id}",
                "sourceLabel": label,
                "docId": doc_id,
                "wikiUrl": wiki,
                "source": run.sourceType,
                "url": run.url,
                "taskId": uuid.uuid4().hex[:12],
            }
            run.title = run.title or f"Mock · {doc_id}"
            run.dialogues.append(
                {
                    "node": "parse_input",
                    "role": "assistant",
                    "name": "parser",
                    "content": run.requirement["summary"],
                    "at": now,
                }
            )
            self._finish_step(run, node, "success", run.requirement["summary"], duration_ms)
            run.currentNode = "caseforge"

        elif node == "caseforge":
            cases, api_cases, ui_cases = _mock_cases(run)
            run.cases = cases
            run.apiCases = api_cases
            run.uiCases = ui_cases
            summary = (
                f"CaseForge MCP 已完成（Mock）。已生成手工用例 {len(cases)} 条、"
                f"接口用例 {len(api_cases)} 条、UI 用例 {len(ui_cases)} 条。"
            )
            if run.requirement:
                run.requirement["summary"] = summary
                if run.requirement.get("wikiUrl"):
                    summary += f" 飞书用例 {run.requirement['wikiUrl']}。"
            run.dialogues.append(
                {
                    "node": "caseforge",
                    "role": "mcp",
                    "name": "start_testcase_generation",
                    "content": f"参数\n{_jsonish({'requirement_input': run.url})}\n\n返回\n"
                    f"{_jsonish({'task_id': (run.requirement or {}).get('taskId'), 'status': 'done'})}",
                    "at": now,
                }
            )
            self._finish_step(run, node, "success", summary, duration_ms)
            run.review = {"status": "waiting", "summary": "请在飞书确认用例后点击继续"}
            run.currentNode = "case_review"

        elif node == "case_review":
            # Wait for human; do not auto-advance.
            if not run.review:
                run.review = {"status": "waiting", "summary": "请在飞书确认用例后点击继续"}
            run.updatedAt = now

        elif node == "ui_automation":
            total = len(run.uiCases) or 3
            passed = max(1, total // 3)
            failed = max(0, total - passed)
            run.uiAutomation = {
                "server": "ui-automation",
                "total": total,
                "business": {
                    "environmentId": "mock-env",
                    "name": "招聘平台",
                    "id": "csp-recruit",
                    "matchedBy": "mock",
                    "projectId": "0",
                },
                "pending": 0,
                "mock": True,
                "executed": True,
                "passed": passed,
                "failed": failed,
                "scripts": [
                    {
                        "id": c.get("id"),
                        "name": c.get("title"),
                        "status": "passed" if i < passed else "failed",
                    }
                    for i, c in enumerate(run.uiCases or [])
                ],
                "taskId": uuid.uuid4().hex[:12],
            }
            summary = f"Mock UI：脚本 {total} 条就绪，通过 {passed}，失败 {failed}"
            self._finish_step(run, node, "success", summary, duration_ms)
            run.currentNode = "apifox_automation"

        elif node == "apifox_automation":
            total = len(run.apiCases) or 2
            run.apiAutomation = {
                "skillMock": True,
                "note": "Mock Apifox：已按接口用例生成场景并模拟执行",
                "failedStep": False,
                "passed": total,
                "failed": 0,
                "scripts": [
                    {"id": c.get("id"), "name": c.get("title"), "status": "passed"}
                    for c in (run.apiCases or [])
                ],
                "scenarios": [
                    {
                        "id": c.get("id"),
                        "name": c.get("title"),
                        "status": "passed",
                        "requests": [
                            {
                                "method": (c.get("method") or "POST").upper(),
                                "path": c.get("path") or "/",
                                "detail": "mock",
                            }
                        ],
                    }
                    for c in (run.apiCases or [])
                ],
            }
            summary = f"Mock 接口自动化：通过 {total} · 失败 0"
            self._finish_step(run, node, "success", summary, duration_ms)
            run.currentNode = "code_review_automation"

        elif node == "code_review_automation":
            run.codeReview = {
                "skipped": True,
                "mock": True,
                "note": "未识别到后端仓库",
                "fileCount": 0,
                "issueCount": 0,
                "p0": 0,
                "p1": 0,
                "p2": 0,
                "bugCount": 0,
            }
            summary = "未识别到代码仓库"
            self._finish_step(run, node, "skipped", summary, duration_ms)
            run.currentNode = "submit_bugs"

        elif node == "submit_bugs":
            failed_ui = int((run.uiAutomation or {}).get("failed") or 0)
            bugs = []
            if failed_ui:
                bugs.append(
                    {
                        "id": "BUG-MOCK-1",
                        "title": "UI 自动化失败项待确认",
                        "severity": "P2",
                        "status": "open",
                        "source": "ui",
                        "caseId": (run.uiCases[0]["id"] if run.uiCases else ""),
                        "link": "",
                    }
                )
            run.bugs = {
                "skillMock": True,
                "bugs": bugs,
                "note": (
                    f"Mock：登记 {len(bugs)} 个待确认项；UI 失败 {failed_ui} 条未自动提单云效"
                    if failed_ui
                    else "无失败项，未提交缺陷"
                ),
                "submitted": 0,
                "skill": "yunxiao-bug-submit",
                "mock": True,
            }
            summary = run.bugs["note"]
            self._finish_step(run, node, "success", summary, duration_ms)
            run.currentNode = "write_report"

        elif node == "write_report":
            passed_ui = int((run.uiAutomation or {}).get("passed") or 0)
            failed_ui = int((run.uiAutomation or {}).get("failed") or 0)
            passed_api = int((run.apiAutomation or {}).get("passed") or 0)
            failed_api = int((run.apiAutomation or {}).get("failed") or 0)
            conclusion = "通过" if failed_ui == 0 and failed_api == 0 else "不通过"
            advice = (
                "可以进入下一轮验收。"
                if conclusion == "通过"
                else "不建议发布。先修复失败用例并回归。"
            )
            markdown = (
                f"# 测试报告（Mock）\n\n"
                f"- 需求：{run.title or run.url}\n"
                f"- 手工用例：{len(run.cases)}\n"
                f"- UI：通过 {passed_ui} / 失败 {failed_ui}\n"
                f"- 接口：通过 {passed_api} / 失败 {failed_api}\n"
                f"- 结论：**{conclusion}**\n\n{advice}\n"
            )
            run.report = {
                "skillMock": True,
                "summary": advice,
                "specVersion": "TES-REPORT-1",
                "skill": "test-report",
                "markdown": markdown,
                "mock": True,
                "conclusion": conclusion,
            }
            run.conclusion = conclusion
            self._finish_step(run, node, "success", "按 Skill「test-report」生成（Mock）", duration_ms)
            run.currentNode = "__END__"
            run.status = "completed"
            run.updatedAt = now
        else:
            raise ValueError(f"未知节点: {node}")

        run.updatedAt = now

    def _finish_step(
        self,
        run: Run,
        node: str,
        status: str,
        summary: str,
        duration_ms: int,
    ) -> None:
        run.steps.append(
            Step(
                node=node,
                title=NODE_TITLE.get(node, node),
                status=status,  # type: ignore[arg-type]
                summary=summary,
                at=_now(),
                durationMs=duration_ms,
                mock=True,
            )
        )


def _mock_cases(run: Run) -> tuple[list[dict[str, Any]], list[dict[str, Any]], list[dict[str, Any]]]:
    doc = (run.requirement or {}).get("docId") or "mock"
    cases = [
        {
            "id": "CF-001",
            "module": "权限",
            "title": "未授权时隐藏敏感操作入口",
            "priority": "P1",
            "precondition": "测试角色未勾选敏感按钮权限",
            "steps": ["登录系统", "进入目标页面", "检查操作区按钮"],
            "expected": "敏感按钮不展示",
        },
        {
            "id": "CF-002",
            "module": "列表",
            "title": "列表筛选与导出一致",
            "priority": "P2",
            "precondition": "存在多条业务数据",
            "steps": ["设置筛选条件", "点击导出"],
            "expected": "导出行数与筛选结果一致",
        },
        {
            "id": "CF-003",
            "module": "流程",
            "title": "主流程可完整走通",
            "priority": "P0",
            "precondition": "账号具备完整权限",
            "steps": ["创建", "提交", "审核"],
            "expected": "状态正确推进",
        },
    ]
    api_cases = [
        {
            "id": "API-001",
            "title": "权限菜单不返回未授权按钮",
            "method": "post",
            "path": "/recruit/perm/listMyMenus",
            "request": '{"sysCode":"WLYD_ZP"}',
            "expected": "HTTP 200 且不包含未授权 permCode",
        },
        {
            "id": "API-002",
            "title": "业务列表按权限过滤",
            "method": "post",
            "path": "/recruit/delivery/list",
            "request": '{"page":1,"size":20}',
            "expected": "仅返回当前账号可见数据",
        },
    ]
    ui_cases = [
        {
            "id": "UI-001",
            "title": "未授权时隐藏发短信入口",
            "priority": "P1",
            "platform": "RPO人力外包平台",
            "side": "招聘端",
            "route": "/recruit/entp/rpo/delivery",
            "requirement_id": doc,
            "preconditions": "未授权角色已登录",
            "steps": [
                {"action": "goto", "target": "/recruit/entp/rpo/delivery", "value": ""},
                {"action": "click", "target": "交付管理/阶段Tab/面试中", "value": ""},
            ],
            "assertions": [
                {"type": "hidden", "target": "交付管理/候选人行/发短信", "expected": ""},
            ],
        },
        {
            "id": "UI-002",
            "title": "导出按钮按权限展示",
            "priority": "P2",
            "platform": "RPO人力外包平台",
            "side": "招聘端",
            "route": "/recruit/entp/rpo/delivery",
            "requirement_id": doc,
            "preconditions": "已授权导出",
            "steps": [{"action": "goto", "target": "/recruit/entp/rpo/delivery", "value": ""}],
            "assertions": [
                {"type": "visible", "target": "工具栏/导出", "expected": ""},
            ],
        },
        {
            "id": "UI-003",
            "title": "主流程页面可访问",
            "priority": "P0",
            "platform": "RPO人力外包平台",
            "side": "招聘端",
            "route": "/recruit/entp/rpo/delivery",
            "requirement_id": doc,
            "preconditions": "账号可登录",
            "steps": [{"action": "goto", "target": "/recruit/entp/rpo/delivery", "value": ""}],
            "assertions": [{"type": "visible", "target": "页面标题", "expected": "交付管理"}],
        },
    ]
    return cases, api_cases, ui_cases


def _jsonish(data: Any) -> str:
    import json

    return json.dumps(data, ensure_ascii=False)
