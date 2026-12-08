import { Navigate, Route, Routes } from "react-router-dom";
import { AppShell } from "./components/layout/AppShell";
import { AiConfigPage } from "./pages/AiConfigPage";
import { AssistantPage } from "./pages/AssistantPage";
import { DataFactoryPage } from "./pages/DataFactoryPage";
import { KbPage } from "./pages/KbPage";
import { PipelinePage } from "./pages/PipelinePage";
import { PlaceholderPage } from "./pages/PlaceholderPage";
import { PrdPage } from "./pages/PrdPage";
import { RecordsPage } from "./pages/RecordsPage";
import { WorkspacePage } from "./pages/WorkspacePage";

export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route path="/" element={<Navigate to="/workspace" replace />} />
        <Route path="/workspace" element={<WorkspacePage />} />
        <Route path="/prd" element={<PrdPage />} />
        <Route path="/kb" element={<KbPage />} />
        <Route path="/assistant" element={<AssistantPage />} />
        <Route path="/logs/live" element={<PlaceholderPage />} />
        <Route path="/efficiency/pipeline" element={<PipelinePage />} />
        <Route path="/efficiency/records" element={<RecordsPage />} />
        <Route path="/efficiency/records/:id" element={<PipelinePage />} />
        <Route path="/efficiency/data-factory" element={<DataFactoryPage />} />
        <Route path="/caseforge/*" element={<PlaceholderPage />} />
        <Route path="/ui-automation/*" element={<PlaceholderPage />} />
        <Route path="/ai-config/*" element={<AiConfigPage />} />
        <Route path="/tools/*" element={<PlaceholderPage />} />
        <Route path="*" element={<Navigate to="/workspace" replace />} />
      </Route>
    </Routes>
  );
}
