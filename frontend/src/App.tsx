import { Navigate, Route, Routes } from "react-router-dom";
import { AppShell } from "./components/layout/AppShell";
import { DataFactoryPage } from "./pages/DataFactoryPage";
import { PipelinePage } from "./pages/PipelinePage";
import { PlaceholderPage } from "./pages/PlaceholderPage";
import { RecordsPage } from "./pages/RecordsPage";

export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route path="/" element={<Navigate to="/efficiency/pipeline" replace />} />
        <Route path="/workspace" element={<PlaceholderPage />} />
        <Route path="/logs/live" element={<PlaceholderPage />} />
        <Route path="/efficiency/pipeline" element={<PipelinePage />} />
        <Route path="/efficiency/records" element={<RecordsPage />} />
        <Route path="/efficiency/records/:id" element={<PipelinePage />} />
        <Route path="/efficiency/data-factory" element={<DataFactoryPage />} />
        <Route path="/caseforge/*" element={<PlaceholderPage />} />
        <Route path="/ui-automation/*" element={<PlaceholderPage />} />
        <Route path="/ai-config/*" element={<PlaceholderPage />} />
        <Route path="/tools/*" element={<PlaceholderPage />} />
        <Route path="/csp-staffing-quality/*" element={<PlaceholderPage />} />
        <Route path="*" element={<Navigate to="/efficiency/pipeline" replace />} />
      </Route>
    </Routes>
  );
}
