import { Routes, Route, Navigate } from 'react-router-dom';
import { useFeatures } from 'flagged';
import { ConsoleErrorBoundary } from './components/ui/ConsoleErrorBoundary';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { Profile } from './pages/Profile';
import { NotFound } from './pages/NotFound';
import { MainShell } from './components/layout/MainShell';
import { RedirectIfAuthenticated } from './components/auth/RedirectIfAuthenticated';

// Helper: gate a route behind a feature flag
function FeatureRoute({ flag, children }: { flag: string; children: React.ReactNode }) {
  const features = useFeatures() as Record<string, boolean>;
  if (!features[flag]) return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}

export function AppRouter() {
  return (
    <ConsoleErrorBoundary>
      <Routes>
        {/* Public routes */}
        <Route
          path="/login"
          element={
            <RedirectIfAuthenticated>
              <Login />
            </RedirectIfAuthenticated>
          }
        />

        {/* Protected routes inside MainShell layout */}
        <Route path="/" element={<MainShell />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/profile" element={<Profile />} />

          {/* ─── Add your feature-flagged routes here ─────────────────────────
           *  Example:
           *  <Route path="/orders" element={<FeatureRoute flag="orders"><Orders /></FeatureRoute>} />
           * ─────────────────────────────────────────────────────────────────── */}
        </Route>

        {/* Fallback */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </ConsoleErrorBoundary>
  );
}

// Re-export FeatureRoute for use in extended AppRouter files
export { FeatureRoute };
