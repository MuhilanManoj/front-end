---
description: Install Recharts and add an example chart component
disable-model-invocation: false
---

Install Recharts and add an example chart component. Follow these steps exactly:

1. **Install package**
   ```bash
   npm install recharts
   ```

2. **Copy example component** — read `_addons/recharts/ChartExample.tsx` and write it
   to `src/components/ui/ChartExample.tsx`.

3. **Run typecheck** to verify:
   ```bash
   npm run typecheck
   ```

4. **Delete the addon source**:
   Delete the `_addons/recharts/` directory.

5. **Tell the user** what was installed and how to use it:
   ```tsx
   import { ChartExample } from '@/components/ui/ChartExample';

   // Inside any page or component:
   <ChartExample />
   ```
   Remind them to replace the sample `data` array and axis keys with their own data,
   and that they can swap `BarChart` for `LineChart`, `AreaChart`, `PieChart`, etc.
