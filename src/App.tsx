import { AppRouter } from './AppRouter';
import { AuthProvider } from './services/auth/useAuth';
import { CustomToaster } from './components/ui/custom-toast';

export function App() {
  return (
    <AuthProvider>
      <AppRouter />
      <CustomToaster />
    </AuthProvider>
  );
}
