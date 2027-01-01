import { makeRouteHandler } from '@keystatic/next/route-handler';
import config from '../../../../keystatic.config';

/* The editor only runs on Sai's own computer. Deployed sites, live and preview, answer 404. */
const handler = makeRouteHandler({ config });
const deployed = Boolean(process.env.VERCEL_ENV);
const closed = () => new Response('Not found', { status: 404 });

export async function GET(req: Request) {
  return deployed ? closed() : handler.GET(req);
}
export async function POST(req: Request) {
  return deployed ? closed() : handler.POST(req);
}
