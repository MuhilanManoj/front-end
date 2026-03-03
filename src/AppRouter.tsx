import { Routes, Route, Navigate } from 'react-router-dom';
import { ErrorBoundary } from './components/ui/error-boundary';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { Profile } from './pages/Profile';
import { NotFound } from './pages/NotFound';
import { MainShell } from './components/layout/MainShell';
import { RedirectIfAuthenticated } from './components/auth/RedirectIfAuthenticated';

export function AppRouter() {
  return (
    <ErrorBoundary>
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

          {/* ─── Add your routes here ──────────────────────────────────────
           *  Example:
           *  <Route path="/orders" element={<Orders />} />
           * ─────────────────────────────────────────────────────────────── */}
        </Route>

        {/* Fallback */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </ErrorBoundary>
  );
}
