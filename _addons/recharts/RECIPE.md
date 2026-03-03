# Add-on: Recharts

Manual install steps (or run `/add-recharts` in Claude Code to do this automatically).

## 1. Install package

```bash
npm install recharts
```

## 2. Copy example component

```bash
cp _addons/recharts/ChartExample.tsx src/components/ui/ChartExample.tsx
```

## 3. Use in your pages

```tsx
import { ChartExample } from '@/components/ui/ChartExample';

// Inside any page or component:
<ChartExample />
```

## 4. Customise

- Replace the `data` array in `ChartExample.tsx` with your own data
- Swap `BarChart` for `LineChart`, `AreaChart`, `PieChart`, etc.
- All Recharts components are available — see https://recharts.org/en-US/api
