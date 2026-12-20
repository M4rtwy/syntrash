import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { RequireAuth } from "./components/RequireAuth";
import AuthPage from "./pages/AuthPage";
import Home from "./pages/Home";
import Landing from "./pages/Landing";
import Lesson from "./pages/Lesson";
import WaitlistPage from "./pages/WaitlistPage";
import { I18nProvider } from "./i18n/i18n";
import { AuthProvider } from "./state/auth";

export default function App() {
  return (
    <I18nProvider>
      <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<WaitlistPage />} />
          <Route path="/signup" element={<WaitlistPage />} />
          {import.meta.env.DEV && <Route path="/dev-login" element={<AuthPage mode="signup" />} />}
          <Route
            path="/learn"
            element={
              <RequireAuth>
                <Home />
              </RequireAuth>
            }
          />
          <Route
            path="/lesson/:n"
            element={
              <RequireAuth>
                <Lesson />
              </RequireAuth>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
      </AuthProvider>
    </I18nProvider>
  );
}
