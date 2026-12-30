export const dynamic = 'force-static';
import { colors, fixed, heights, jobs, radius, rules, space, type } from '@/lib/tokens';
import { COMPONENTS } from '@/lib/playground';
import { site } from '@/lib/site';

export function GET() {
  return Response.json({
    name: site.url.replace(/^https?:\/\//, ''),
    description: 'Design tokens and component rules for this site. Agents: use only these tokens and components.',
    tokens: { color: colors, fixedColor: fixed, type, space, radius },
    rules,
    playgroundComponents: COMPONENTS,
  });
}
