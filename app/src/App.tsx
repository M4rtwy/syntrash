import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { RequireAuth } from "./components/RequireAuth";
import AuthPage from "./pages/AuthPage";
import Guide from "./pages/Guide";
import Home from "./pages/Home";
import Leagues from "./pages/Leagues";
import PracticeHome from "./pages/PracticeHome";
import Profile from "./pages/Profile";
import Quests from "./pages/Quests";
import Settings from "./pages/Settings";
import Shop from "./pages/Shop";
import Landing from "./pages/Landing";
import Lesson, { Practice } from "./pages/Lesson";
import WaitlistPage from "./pages/WaitlistPage";
import { I18nProvider } from "./i18n/i18n";
import { AuthProvider } from "./state/auth";
import { ProgressProvider } from "./state/progress";

export default function App() {
  return (
    <I18nProvider>
      <AuthProvider>
      <ProgressProvider>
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
          <Route path="/practice" element={<RequireAuth><PracticeHome /></RequireAuth>} />
          <Route path="/practice/:kind" element={<RequireAuth><Practice /></RequireAuth>} />
          <Route path="/leagues" element={<RequireAuth><Leagues /></RequireAuth>} />
          <Route path="/quests" element={<RequireAuth><Quests /></RequireAuth>} />
          <Route path="/profile" element={<RequireAuth><Profile /></RequireAuth>} />
          <Route path="/shop" element={<RequireAuth><Shop /></RequireAuth>} />
          <Route path="/settings" element={<RequireAuth><Settings /></RequireAuth>} />
          <Route path="/guide/:unit" element={<RequireAuth><Guide /></RequireAuth>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
      </ProgressProvider>
      </AuthProvider>
    </I18nProvider>
  );
}
