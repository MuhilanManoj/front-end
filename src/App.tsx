import { AppRouter } from './AppRouter';
import { AuthProvider } from './services/auth/useAuth';
import { AbilityProvider } from './config/casl';
import { FlagsProvider } from 'flagged';
import { featureFlags } from './config/featureFlags';
import { CustomToaster } from './components/ui/custom-toast';

export function App() {
  return (
    <FlagsProvider features={featureFlags}>
      <AuthProvider>
        <AbilityProvider>
          <AppRouter />
          <CustomToaster />
        </AbilityProvider>
      </AuthProvider>
    </FlagsProvider>
  );
}
