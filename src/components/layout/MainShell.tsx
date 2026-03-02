import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Breadcrumb } from './Breadcrumb';
import { Footer } from './Footer';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';

export function MainShell() {
  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-slate-50 bg-pattern-dots">
        {/* Fixed Navbar */}
        <Navbar />
        {/* Main Content with proper spacing for fixed navbar */}
        <div className="pt-16">
          <Breadcrumb />
          <main className="max-w-[1440px] mx-auto px-6 py-8">
            <Outlet />
          </main>
          <Footer />
        </div>
        {/* Toaster is rendered at App.tsx root level - no duplicate needed here */}
      </div>
    </ProtectedRoute>
  );
}