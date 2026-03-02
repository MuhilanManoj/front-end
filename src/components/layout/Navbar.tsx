import { useState, useMemo } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, User, LogOut, Menu } from 'lucide-react';
import toast from 'react-hot-toast';
import { useFeatures } from 'flagged';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useAuth } from '@/services/auth/useAuth';
import { signOut } from '@/services/auth/session';
import { useAbility, type Actions, type Subjects } from '@/config/casl';
import { APP_CONFIG } from '@/config/app';

// ─── Navigation item types ───────────────────────────────────────────
type NavSubItem = {
  name: string;
  path: string;
  requiredAction?: Actions;
  requiredSubject?: Subjects;
  featureFlag?: string;
};

type NavItem = {
  name: string;
  path: string;
  requiredAction?: Actions;
  requiredSubject?: Subjects;
  dropdown?: NavSubItem[];
  excludeRoles?: string[];
  featureFlag?: string;
};

// ─── Navigation items ────────────────────────────────────────────────
// Add your nav items here. Use requiredAction/requiredSubject to gate
// items behind CASL permissions. Use featureFlag to gate behind flags.
const NAV_ITEMS: NavItem[] = [
  {
    name: 'Dashboard',
    path: '/dashboard',
    requiredAction: 'read',
    requiredSubject: 'Dashboard',
  },
  // Example with dropdown:
  // {
  //   name: 'Orders',
  //   path: '/orders',
  //   requiredAction: 'read',
  //   requiredSubject: 'Order',
  //   featureFlag: 'orders',
  //   dropdown: [
  //     { name: 'All Orders', path: '/orders', requiredAction: 'read', requiredSubject: 'Order' },
  //     { name: 'Reports', path: '/orders/reports', requiredAction: 'read', requiredSubject: 'Report' },
  //   ],
  // },
];
// ─────────────────────────────────────────────────────────────────────

export function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const { can, isLoading: permissionsLoading, role, clearRole } = useAbility();
  const features = useFeatures() as Record<string, boolean>;

  const isFeatureEnabled = (flag?: string) => !flag || !!features[flag];

  const navItems = useMemo(() => {
    if (permissionsLoading || !role) return NAV_ITEMS;
    return NAV_ITEMS.map(item => {
      if (!isFeatureEnabled(item.featureFlag)) return null;
      if (item.excludeRoles?.includes(role)) return null;
      if (item.dropdown) {
        const filtered = item.dropdown.filter(sub => {
          if (!isFeatureEnabled(sub.featureFlag)) return false;
          if (!sub.requiredAction || !sub.requiredSubject) return true;
          return can(sub.requiredAction, sub.requiredSubject);
        });
        if (filtered.length === 0) return null;
        return { ...item, dropdown: filtered };
      }
      if (!item.requiredAction || !item.requiredSubject) return item;
      if (!can(item.requiredAction, item.requiredSubject)) return null;
      return item;
    }).filter(Boolean) as NavItem[];
  }, [can, permissionsLoading, role, features]);

  const isActive = (path: string) => location.pathname === path || location.pathname.startsWith(path + '/');
  const isDropdownActive = (item: NavItem) => item.dropdown?.some(sub => location.pathname.startsWith(sub.path)) ?? false;

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await signOut();
      clearRole();
      toast.success('Logged out successfully', { duration: 2000 });
      navigate('/login');
    } catch {
      clearRole();
      const keys = Object.keys(localStorage).filter(k => k.startsWith('sb-') || k.includes('supabase'));
      keys.forEach(k => localStorage.removeItem(k));
      toast.dismiss();
      toast.success('Logged out successfully', { duration: 2000 });
      setTimeout(() => { window.location.href = '/login'; }, 500);
    } finally {
      setIsLoggingOut(false);
    }
  };

  const getUserInitials = () => {
    const name = user?.user_metadata?.full_name as string | undefined;
    if (name) {
      const parts = name.split(' ');
      return parts.length >= 2 ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase() : parts[0][0].toUpperCase();
    }
    return user?.email?.[0].toUpperCase() ?? 'U';
  };

  const getDisplayName = (): string => {
    const name = user?.user_metadata?.full_name as string | undefined;
    if (name) return name;
    return user?.email?.split('@')[0] ?? 'User';
  };

  return (
    <nav className="fixed top-0 left-0 right-0 h-16 gradient-header shadow-md z-50">
      <div className="h-full max-w-[1440px] mx-auto px-6 flex items-center justify-between">
        {/* Logo */}
        <Link to="/dashboard" className="flex items-center gap-2.5 group transition-all duration-200 hover:opacity-90">
          <div className="w-9 h-9 rounded-xl gradient-primary flex items-center justify-center shadow-md">
            <span className="text-lg font-bold text-white">{APP_CONFIG.name[0]}</span>
          </div>
          <div className="flex flex-col">
            <span className="text-xl font-bold text-white tracking-tight leading-none">{APP_CONFIG.name}</span>
            <span className="text-[10px] font-medium text-amber-200/80 tracking-wide leading-none mt-0.5">{APP_CONFIG.tagline}</span>
          </div>
        </Link>

        {/* Mobile menu toggle */}
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden text-white hover:bg-white/10"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          aria-label="Toggle mobile menu"
        >
          <Menu className="h-5 w-5" />
        </Button>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center space-x-1 flex-1 justify-center">
          {navItems.map(item => {
            if (item.dropdown && item.dropdown.length === 1) {
              const single = item.dropdown[0];
              return (
                <Link key={item.name} to={single.path}
                  className={`px-3 py-2 text-sm font-medium relative group ${location.pathname.startsWith(single.path) ? 'text-white' : 'text-white/80 hover:text-white'}`}>
                  {single.name}
                  <span className={`absolute bottom-0 left-0 w-full h-0.5 bg-white ${location.pathname.startsWith(single.path) ? '' : 'scale-x-0 group-hover:scale-x-100 transition-transform duration-200'}`} />
                </Link>
              );
            }
            return item.dropdown ? (
              <DropdownMenu key={item.name}>
                <DropdownMenuTrigger asChild>
                  <button className={`px-3 py-2 text-sm font-medium relative group flex items-center gap-1 ${isDropdownActive(item) ? 'text-white' : 'text-white/80 hover:text-white'}`}>
                    {item.name}
                    <ChevronDown className="h-3.5 w-3.5" />
                    <span className={`absolute bottom-0 left-0 w-full h-0.5 bg-white ${isDropdownActive(item) ? '' : 'scale-x-0 group-hover:scale-x-100 transition-transform duration-200'}`} />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="center" className="w-44">
                  {item.dropdown.map(sub => (
                    <DropdownMenuItem key={sub.name} asChild>
                      <Link to={sub.path} className={`cursor-pointer ${location.pathname.startsWith(sub.path) ? 'bg-primary/10 text-primary font-medium' : ''}`}>
                        {sub.name}
                      </Link>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Link key={item.name} to={item.path}
                className={`px-3 py-2 text-sm font-medium relative group ${isActive(item.path) ? 'text-white' : 'text-white/80 hover:text-white'}`}>
                {item.name}
                <span className={`absolute bottom-0 left-0 w-full h-0.5 bg-white ${isActive(item.path) ? '' : 'scale-x-0 group-hover:scale-x-100 transition-transform duration-200'}`} />
              </Link>
            );
          })}
        </div>

        {/* User dropdown */}
        <div className="hidden md:flex items-center space-x-4">
          {loading ? (
            <div className="flex items-center space-x-3 p-1">
              <div className="w-8 h-8 rounded-full bg-white/20 animate-pulse" />
              <div className="flex flex-col gap-1">
                <div className="h-4 w-16 bg-white/20 rounded animate-pulse" />
                <div className="h-3 w-12 bg-white/10 rounded animate-pulse" />
              </div>
            </div>
          ) : (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center space-x-1 p-1 hover:bg-white/10">
                  <div className="w-8 h-8 rounded-full bg-white text-primary flex items-center justify-center">
                    <span className="text-sm font-medium">{getUserInitials()}</span>
                  </div>
                  <div className="flex flex-col items-start -space-y-1">
                    <span className="text-sm font-medium text-white leading-tight">{getDisplayName()}</span>
                    <span className="text-xs text-white/70 leading-tight">{user?.email?.split('@')[0] ?? 'User'}</span>
                  </div>
                  <ChevronDown className="h-4 w-4 text-white/80" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuItem asChild>
                  <Link to="/profile" className="flex items-center cursor-pointer">
                    <User className="h-4 w-4 mr-2" /> Profile
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="flex items-center cursor-pointer" disabled={isLoggingOut}>
                  <LogOut className="h-4 w-4 mr-2" />
                  {isLoggingOut ? 'Logging out...' : 'Logout'}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>

      {/* Mobile menu */}
      {isMobileMenuOpen && (
        <div className="fixed top-16 left-0 right-0 md:hidden gradient-header border-t border-white/10 shadow-lg z-40">
          <div className="px-4 py-3 space-y-1">
            {navItems.map(item =>
              item.dropdown ? (
                <div key={item.name} className="space-y-1">
                  <div className="px-3 py-2 text-xs font-semibold text-white/60 uppercase tracking-wide">{item.name}</div>
                  {item.dropdown.map(sub => (
                    <Link key={sub.name} to={sub.path}
                      className={`block px-3 py-2 text-base font-medium rounded-md ml-2 ${location.pathname.startsWith(sub.path) ? 'bg-white/20 text-white border-l-4 border-white pl-2' : 'text-white/80 hover:bg-white/10 hover:text-white'}`}
                      onClick={() => setIsMobileMenuOpen(false)}>
                      {sub.name}
                    </Link>
                  ))}
                </div>
              ) : (
                <Link key={item.name} to={item.path}
                  className={`block px-3 py-2 text-base font-medium rounded-md ${isActive(item.path) ? 'bg-white/20 text-white border-l-4 border-white pl-2' : 'text-white/80 hover:bg-white/10 hover:text-white'}`}
                  onClick={() => setIsMobileMenuOpen(false)}>
                  {item.name}
                </Link>
              )
            )}
            <div className="border-t border-white/10 pt-2 mt-2">
              {!loading && (
                <>
                  <div className="flex items-center px-3 py-2 mb-2">
                    <div className="w-8 h-8 rounded-full bg-white text-primary flex items-center justify-center mr-3">
                      <span className="text-sm font-medium">{getUserInitials()}</span>
                    </div>
                    <div>
                      <div className="text-sm font-medium text-white">{getDisplayName()}</div>
                      <div className="text-xs text-white/70">{user?.email?.split('@')[0] ?? 'User'}</div>
                    </div>
                  </div>
                  <Link to="/profile" className="flex items-center px-3 py-2 text-base font-medium text-white/80 hover:bg-white/10 hover:text-white rounded-md" onClick={() => setIsMobileMenuOpen(false)}>
                    <User className="h-5 w-5 mr-2" /> Profile
                  </Link>
                  <button onClick={() => { handleLogout(); setIsMobileMenuOpen(false); }} disabled={isLoggingOut}
                    className="flex items-center px-3 py-2 text-base font-medium text-white/80 hover:bg-white/10 hover:text-white rounded-md w-full text-left disabled:opacity-50">
                    <LogOut className="h-5 w-5 mr-2" />
                    {isLoggingOut ? 'Logging out...' : 'Logout'}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
