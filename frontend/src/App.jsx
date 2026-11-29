import { lazy, Suspense, useEffect } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "./context/AuthContext.jsx";
import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";
import ChatWidget from "./components/ChatWidget.jsx";
import RoleRoute from "./components/RoleRoute.jsx";
import ScrollToTop from "./components/ScrollToTop.jsx";
import ErrorBoundary from "./components/ErrorBoundary.jsx";
import InstallPromptBanner from "./components/InstallPromptBanner.jsx";
import InstallModal from "./components/InstallModal.jsx";
import UpdateNotification from "./components/UpdateNotification.jsx";
import Home from "./pages/Home.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Issues from "./pages/Issues.jsx";
import IssueDetail from "./pages/IssueDetail.jsx";
import ReportIssue from "./pages/ReportIssue.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Profile from "./pages/Profile.jsx";
import About from "./pages/About.jsx";
import Contact from "./pages/Contact.jsx";
import Departments from "./pages/Departments.jsx";
import Escalations from "./pages/Escalations.jsx";
import TrackComplaint from "./pages/TrackComplaint.jsx";
import Feedback from "./pages/Feedback.jsx";
import NotFound from "./pages/NotFound.jsx";

// Code-split heavier role panels, map, and analytics views
const AdminPanel = lazy(() => import("./pages/AdminPanel.jsx"));
const EngineerPanel = lazy(() => import("./pages/EngineerPanel.jsx"));
const IssueMap = lazy(() => import("./pages/IssueMap.jsx"));
const MapView = lazy(() => import("./pages/MapView.jsx"));
const AnalyticsPage = lazy(() => import("./pages/AnalyticsPage.jsx"));
const ManageDepartments = lazy(() => import("./pages/ManageDepartments.jsx"));
const ManageUsers = lazy(() => import("./pages/ManageUsers.jsx"));
const AuthMonitoring = lazy(() => import("./pages/AuthMonitoring.jsx"));

function PageLoader() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 space-y-6">
      <div className="skeleton h-36 w-full rounded-3xl" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="skeleton h-48 rounded-3xl" />
        <div className="skeleton h-48 rounded-3xl" />
        <div className="skeleton h-48 rounded-3xl hidden lg:block" />
      </div>
    </div>
  );
}

export default function App() {
  const { pathname } = useLocation();
  const { user, loading } = useAuth();

  // Apply role identity while allowing Citizens to toggle between Aurora Dark and Light themes
  useEffect(() => {
    const root = document.documentElement;
    if (!user?.role) {
      delete root.dataset.role;
      let saved = "dark";
      try {
        saved = localStorage.getItem("cf-theme") || "dark";
      } catch {}
      root.classList.toggle("dark", saved !== "light");
      return;
    }
    root.dataset.role = user.role;
    if (user.role === "USER") {
      let saved = "dark";
      try {
        saved = localStorage.getItem("cf-theme") || "dark";
      } catch {}
      root.classList.toggle("dark", saved !== "light");
    } else {
      root.classList.add("dark");
    }
  }, [user?.role]);

  // Authentication loading state — dark glassmorphic spinner
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#080D1A] text-cyan-400">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-cyan-500 border-t-transparent shadow-[0_0_15px_rgba(6,182,212,0.5)]" />
          <span className="text-sm font-semibold text-slate-300">Authenticating CivicFix...</span>
        </div>
      </div>
    );
  }

  // PUBLIC LANDING PAGE — BEFORE LOGIN (zero ads)
  if (!user) {
    return (
      <div className="min-h-screen bg-[#070b18] text-white">
        <ScrollToTop />
        <ErrorBoundary>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            {/* Keep application pages private */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </ErrorBoundary>
        <InstallPromptBanner />
        <InstallModal />
        <UpdateNotification />
      </div>
    );
  }

  // AFTER LOGIN: Full application unlocked with Navbar, role theme, and role-based features
  const defaultPath =
    user.role === "ADMIN"
      ? "/admin"
      : user.role === "ENGINEER"
      ? "/engineer"
      : "/dashboard";

  return (
    <div className="cf-role-shell relative isolate flex min-h-screen flex-col overflow-x-hidden">
      {/* Liquid background ambient orbs styled per role in role-themes.css */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="cf-orb cf-orb-blue -top-20 -left-20 h-[500px] w-[500px]" />
        <div className="cf-orb cf-orb-cyan top-1/3 -right-32 h-[550px] w-[550px]" />
        <div className="cf-orb cf-orb-purple -bottom-20 left-1/3 h-[500px] w-[500px]" />
      </div>
      <ScrollToTop />
      <Navbar />
      <main className="flex-1 flex flex-col min-h-0">
        <div key={pathname} className="page-enter flex-1 flex flex-col min-h-0">
          <ErrorBoundary>
            <Suspense fallback={<PageLoader />}>
              <Routes>
                <Route path="/" element={<Navigate to={defaultPath} replace />} />
                <Route path="/login" element={<Navigate to={defaultPath} replace />} />
                <Route path="/register" element={<Navigate to={defaultPath} replace />} />

                {/* Core civic features */}
                <Route path="/map" element={<IssueMap />} />
                <Route path="/map-view" element={<MapView />} />
                <Route path="/issues" element={<Issues />} />
                <Route path="/issues/:id" element={<IssueDetail />} />
                <Route path="/report" element={<ReportIssue />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/analytics" element={<AnalyticsPage />} />
                <Route path="/escalations" element={<Escalations />} />
                <Route path="/feedback" element={<Feedback />} />
                <Route path="/track" element={<TrackComplaint />} />
                <Route path="/departments" element={<Departments />} />
                <Route path="/about" element={<About />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/profile" element={<Profile />} />

                {/* Admin-only features */}
                <Route
                  path="/admin"
                  element={
                    <RoleRoute roles={["ADMIN"]}>
                      <AdminPanel />
                    </RoleRoute>
                  }
                />
                <Route
                  path="/admin/auth-analytics"
                  element={
                    <RoleRoute roles={["ADMIN"]}>
                      <AuthMonitoring />
                    </RoleRoute>
                  }
                />
                <Route
                  path="/manage-departments"
                  element={
                    <RoleRoute roles={["ADMIN"]}>
                      <ManageDepartments />
                    </RoleRoute>
                  }
                />
                <Route
                  path="/manage-users"
                  element={
                    <RoleRoute roles={["ADMIN"]}>
                      <ManageUsers />
                    </RoleRoute>
                  }
                />

                {/* Engineer-only features */}
                <Route
                  path="/engineer"
                  element={
                    <RoleRoute roles={["ENGINEER"]}>
                      <EngineerPanel />
                    </RoleRoute>
                  }
                />

                <Route path="/404" element={<NotFound />} />
                <Route path="*" element={<Navigate to="/404" replace />} />
              </Routes>
            </Suspense>
          </ErrorBoundary>
        </div>
      </main>
      <Footer />
      <ChatWidget />
      <InstallPromptBanner />
      <InstallModal />
      <UpdateNotification />
    </div>
  );
}
