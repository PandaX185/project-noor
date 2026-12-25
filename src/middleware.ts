import { defineMiddleware } from 'astro:middleware';
import { isolateHtml } from './bidi';
export const onRequest = defineMiddleware(async (ctx, next) => {
  const res = await next();
  if (ctx.params.lang !== 'ar' || !res.headers.get('content-type')?.includes('text/html')) return res;
  return new Response(isolateHtml(await res.text()), { status: res.status, headers: res.headers });
});
