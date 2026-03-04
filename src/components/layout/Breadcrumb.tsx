import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';
interface BreadcrumbItem {
  name: string;
  path: string;
}
interface BreadcrumbProps {
  items?: BreadcrumbItem[];
}
export function Breadcrumb({
  items = []
}: BreadcrumbProps) {
  const location = useLocation();
  // Add URL path segments that are route groupings only (not real pages) and should be
  // skipped in breadcrumbs. Example: if your routes use /app/dashboard, add 'app' here.
  const skipSegments = new Set<string>([]);

  // Generate breadcrumb items if not provided
  const getBreadcrumbs = () => {
    if (items.length > 0) return items;
    const paths = location.pathname.split('/').filter(Boolean);
    if (paths.length === 0) return [];
    const result: BreadcrumbItem[] = [];
    for (let index = 0; index < paths.length; index++) {
      if (skipSegments.has(paths[index])) continue;
      const url = `/${paths.slice(0, index + 1).join('/')}`;
      result.push({
        name: paths[index].charAt(0).toUpperCase() + paths[index].slice(1),
        path: url
      });
    }
    return result;
  };
  const breadcrumbs = getBreadcrumbs();
  return <div className="h-12 bg-white border-b border-slate-200/60 shadow-sm">
      <div className="h-full max-w-[1440px] mx-auto px-6 flex items-center">
        <nav className="flex" aria-label="Breadcrumb">
          <ol className="flex items-center space-x-1">
            <li>
              <Link to="/dashboard" className="text-muted-foreground hover:text-primary transition-colors">
                <Home className="h-4 w-4" />
                <span className="sr-only">Home</span>
              </Link>
            </li>
            {breadcrumbs.map((item, index) => <li key={item.path} className="flex items-center">
                <ChevronRight className="h-4 w-4 text-slate-400 mx-1" />
                {index === breadcrumbs.length - 1 ? <span className="text-sm font-semibold text-slate-900">{item.name}</span> : <Link to={item.path} className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
                    {item.name}
                  </Link>}
              </li>)}
          </ol>
        </nav>
      </div>
    </div>;
}