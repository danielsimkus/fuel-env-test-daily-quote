import type { openQuotes } from "./quotes.ts";

type Quotes = ReturnType<typeof openQuotes>;

const escape = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

export function createFetch(quotes: Quotes, now: () => Date = () => new Date()) {
  return async (req: Request): Promise<Response> => {
    const url = new URL(req.url);
    if (req.method === "GET" && url.pathname === "/") {
      const q = quotes.forDay(now());
      return new Response(
        `<!doctype html><html><head><meta charset="utf-8"><title>Quote of the day</title>
<style>body{font-family:Georgia,serif;max-width:36rem;margin:4rem auto;font-size:1.3rem}</style></head>
<body><blockquote id="quote">“${escape(q.text)}”</blockquote><p>— ${escape(q.author)}</p>
<form method="post" action="/quotes/${q.id}/like"><button>♥ ${q.likes}</button></form>
<p><small>${quotes.count()} quotes in the collection</small></p></body></html>`,
        { headers: { "content-type": "text/html; charset=utf-8" } },
      );
    }
    const like = url.pathname.match(/^\/quotes\/(\d+)\/like$/);
    if (req.method === "POST" && like) {
      const q = quotes.like(Number(like[1]));
      if (!q) return new Response("not found", { status: 404 });
      return Response.redirect(new URL("/", url), 303);
    }
    if (url.pathname === "/api/today") return Response.json(quotes.forDay(now()));
    return new Response("not found", { status: 404 });
  };
}
