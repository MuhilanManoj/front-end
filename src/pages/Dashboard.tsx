/**
 * Dashboard — starter stub
 * Replace this with your actual dashboard content.
 */
import { LayoutDashboard } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export function Dashboard() {
  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-muted-foreground mt-1">Welcome to your app. Start building here.</p>
      </div>

      {/* Placeholder metrics grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Metric 1', value: '—' },
          { label: 'Metric 2', value: '—' },
          { label: 'Metric 3', value: '—' },
          { label: 'Metric 4', value: '—' },
        ].map(m => (
          <Card key={m.label} className="border border-slate-200">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{m.label}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-slate-900">{m.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Placeholder content area */}
      <Card className="border border-slate-200 border-dashed">
        <CardContent className="flex flex-col items-center justify-center py-16 text-center">
          <LayoutDashboard className="h-12 w-12 text-slate-300 mb-4" />
          <h3 className="text-lg font-semibold text-slate-500">Your dashboard content goes here</h3>
          <p className="text-sm text-muted-foreground mt-1 max-w-sm">
            Replace this placeholder with charts, tables, or whatever your product needs.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
