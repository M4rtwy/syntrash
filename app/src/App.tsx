import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { RequireAuth } from "./components/RequireAuth";
import { RequireCourse } from "./components/RequireCourse";
import AuthPage from "./pages/AuthPage";
import Courses from "./pages/Courses";
import Goal from "./pages/Goal";
import Guide from "./pages/Guide";
import Home from "./pages/Home";
import Leagues from "./pages/Leagues";
import Level from "./pages/Level";
import PracticeHome from "./pages/PracticeHome";
import Profile from "./pages/Profile";
import Quests from "./pages/Quests";
import Settings from "./pages/Settings";
import Shop from "./pages/Shop";
import Speed from "./pages/Speed";
import Landing from "./pages/Landing";
import Lesson, { Placement, Practice } from "./pages/Lesson";
import WaitlistPage from "./pages/WaitlistPage";
import { I18nProvider } from "./i18n/i18n";
import { AuthProvider } from "./state/auth";
import { ProgressProvider } from "./state/progress";

/** VITE_WAITLIST=1 builds the version where login and sign up only collect emails (used for the public page until the app opens). */
const WAITLIST = import.meta.env.VITE_WAITLIST === "1";

export default function App() {
  return (
    <I18nProvider>
      <AuthProvider>
      <ProgressProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={WAITLIST ? <WaitlistPage /> : <AuthPage mode="login" />} />
          <Route path="/signup" element={WAITLIST ? <WaitlistPage /> : <AuthPage mode="signup" />} />
          <Route
            path="/learn"
            element={
              <RequireAuth>
                <RequireCourse>
                  <Home />
                </RequireCourse>
              </RequireAuth>
            }
          />
          <Route
            path="/lesson/:key"
            element={
              <RequireAuth>
                <Lesson />
              </RequireAuth>
            }
          />
          <Route path="/practice" element={<RequireAuth><PracticeHome /></RequireAuth>} />
          <Route path="/practice/speed" element={<RequireAuth><Speed /></RequireAuth>} />
          <Route path="/goal" element={<RequireAuth><Goal /></RequireAuth>} />
          <Route path="/practice/:kind" element={<RequireAuth><Practice /></RequireAuth>} />
          <Route path="/leagues" element={<RequireAuth><Leagues /></RequireAuth>} />
          <Route path="/quests" element={<RequireAuth><Quests /></RequireAuth>} />
          <Route path="/profile" element={<RequireAuth><Profile /></RequireAuth>} />
          <Route path="/shop" element={<RequireAuth><Shop /></RequireAuth>} />
          <Route path="/settings" element={<RequireAuth><Settings /></RequireAuth>} />
          <Route path="/guide/:unit" element={<RequireAuth><Guide /></RequireAuth>} />
          <Route path="/courses" element={<RequireAuth><Courses /></RequireAuth>} />
          <Route path="/level/:course" element={<RequireAuth><Level /></RequireAuth>} />
          <Route path="/placement/:course" element={<RequireAuth><Placement /></RequireAuth>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
      </ProgressProvider>
      </AuthProvider>
    </I18nProvider>
  );
}
