import { useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { AppLayout } from "./components/Layout";
import { ProtectedRoute } from "./components/ProtectedRoute";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Library from "./pages/Library";
import SmartPage from "./pages/SmartPage";
import Chat from "./pages/Chat";
import Study from "./pages/Study";
import Compare from "./pages/Compare";
import Convert from "./pages/Convert";
import Settings from "./pages/Settings";
import NotFound from "./pages/NotFound";

function ScrollToTop() {
  const location = useLocation();
  useEffect(() => {
    if (location.hash) return;
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [location.pathname, location.hash]);
  return null;
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/library" element={<Library />} />
            <Route path="/smartpage" element={<SmartPage />} />
            <Route path="/chat" element={<Chat />} />
            <Route path="/study" element={<Study />} />
            <Route path="/compare" element={<Compare />} />
            <Route path="/convert" element={<Convert />} />
            <Route path="/settings" element={<Settings />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}
