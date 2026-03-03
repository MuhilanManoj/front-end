import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Alert } from '@/components/ui/alert';
import { Footer } from '@/components/layout/Footer';
import { supabase } from '@/services/auth/authClient';
import { useAbility, type UserRole } from '@/config/casl';
import { APP_CONFIG } from '@/config/app';

export function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { updateRole } = useAbility();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) { setError('Please enter a valid email address'); return; }
    if (!password || password.length < 6) { setError('Password must be at least 6 characters'); return; }
    if (!supabase) { setError('Authentication service is not available'); return; }

    setIsLoading(true);
    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword({ email, password });
      if (authError) { setError(authError.message || 'Login failed'); return; }

      if (data.user) {
        const roleFromApi = data.user.app_metadata?.role;
        const statesFromApi = data.user.app_metadata?.states as string[] | undefined;

        if (!roleFromApi) {
          setError('Your account has no role assigned. Please contact your administrator.');
          return;
        }

        updateRole(roleFromApi as UserRole, statesFromApi || []);
        navigate('/dashboard');
      }
    } catch {
      setError('An unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 bg-pattern-dots flex flex-col">
      <div className="flex-1 flex items-center justify-center p-4">
        <main className="w-full max-w-[400px]">
          <Card className="shadow-xl">
            <CardHeader className="space-y-3 text-center pb-8">
              <div className="mx-auto w-16 h-16 rounded-2xl gradient-primary flex items-center justify-center shadow-lg">
                <span className="text-3xl font-bold text-white">{APP_CONFIG.name[0]}</span>
              </div>
              <h1 className="text-3xl font-bold text-primary">{APP_CONFIG.name}</h1>
              <CardDescription className="text-muted-foreground text-base">{APP_CONFIG.tagline}</CardDescription>
            </CardHeader>
            <CardContent>
              {error && (
                <Alert variant="destructive" className="mb-6" role="alert">
                  {error}
                </Alert>
              )}
              <form onSubmit={handleSubmit} className="space-y-6" role="form" noValidate>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" placeholder="your@email.com" value={email}
                    onChange={e => { setEmail(e.target.value); setError(''); }} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <div className="relative">
                    <Input id="password" type={showPassword ? 'text' : 'password'} placeholder="••••••••" value={password}
                      onChange={e => { setPassword(e.target.value); setError(''); }} required />
                    <Button type="button" variant="ghost" size="icon"
                      className="absolute right-0 top-0 h-full aspect-square"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}>
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>
                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? (
                    <><Loader2 className="h-4 w-4 mr-2 animate-spin" data-testid="loading-spinner" />Signing In...</>
                  ) : 'Sign In'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </main>
      </div>
      <Footer />
    </div>
  );
}
