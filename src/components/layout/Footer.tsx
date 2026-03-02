import { Heart } from 'lucide-react';
import { APP_CONFIG } from '@/config/app';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="gradient-header border-t border-white/10 mt-auto bottom-0 w-full">
      <div className="max-w-[1440px] mx-auto px-6 py-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-white/80 text-sm">
            <span>© {currentYear} {APP_CONFIG.name}. All rights reserved.</span>
            <span className="hidden md:inline">•</span>
            <span className="flex items-center gap-1">
              Made with <Heart className="h-3 w-3 text-red-400 fill-red-400" /> by {APP_CONFIG.company}
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
