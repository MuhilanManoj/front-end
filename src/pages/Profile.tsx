/**
 * Profile — starter stub
 */
import { User } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { useAuth } from '@/services/auth/useAuth';

export function Profile() {
  const { user } = useAuth();

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Profile</h1>
        <p className="text-muted-foreground mt-1">Your account details.</p>
      </div>

      <Card>
        <CardContent className="pt-6 flex items-start gap-4">
          <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
            <User className="h-7 w-7 text-primary" />
          </div>
          <div className="space-y-1">
            <p className="font-semibold text-slate-900">
              {(user?.user_metadata?.full_name as string) ?? 'User'}
            </p>
            <p className="text-sm text-muted-foreground">{user?.email ?? '—'}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
