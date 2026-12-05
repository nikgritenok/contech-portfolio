export function GET({ site }: { site?: URL }) {
  const sitemap = site ? `Sitemap: ${new URL('sitemap-index.xml', site).href}\n` : '';
  const body = `User-agent: *\nAllow: /\n\nUser-agent: OAI-SearchBot\nAllow: /\n\nUser-agent: ChatGPT-User\nAllow: /\n\nUser-agent: GPTBot\nAllow: /\n\n${sitemap}`;
  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
