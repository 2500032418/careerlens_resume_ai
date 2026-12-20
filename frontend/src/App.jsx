import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { ToastContainer } from './components/ToastContainer';
import { DashboardLayout } from './layouts/DashboardLayout';
import { LandingPage } from './pages/LandingPage';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';
import { NewAnalysisPage } from './pages/NewAnalysisPage';
import { SkillVerificationPage } from './pages/SkillVerificationPage';
import { AnalysisReportPage } from './pages/AnalysisReportPage';
import { HiddenSkillsPage } from './pages/HiddenSkillsPage';
import { ResumeImprovementPage } from './pages/ResumeImprovementPage';
import { RoadmapPage } from './pages/RoadmapPage';
import { ProjectFinisherPage } from './pages/ProjectFinisherPage';
import { HistoryPage } from './pages/HistoryPage';
import { MyResumesPage } from './pages/MyResumesPage';
import { SettingsPage } from './pages/SettingsPage';

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Pages */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<AuthPage mode="login" />} />
          <Route path="/signup" element={<AuthPage mode="signup" />} />
          <Route path="/forgot-password" element={<AuthPage mode="forgot" />} />

          {/* Application Dashboard Routes */}
          <Route element={<DashboardLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/analyze" element={<NewAnalysisPage />} />
            <Route path="/skill-verification" element={<SkillVerificationPage />} />
            <Route path="/skill-verification/:verificationId" element={<SkillVerificationPage />} />
            <Route path="/analysis/:id" element={<AnalysisReportPage />} />
            <Route path="/hidden-skills" element={<HiddenSkillsPage />} />
            <Route path="/improve" element={<ResumeImprovementPage />} />
            <Route path="/roadmap" element={<RoadmapPage />} />
            <Route path="/project-finisher" element={<ProjectFinisherPage />} />
            <Route path="/history" element={<HistoryPage />} />
            <Route path="/resumes" element={<MyResumesPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <ToastContainer />
      </BrowserRouter>
    </AppProvider>
  );
}
