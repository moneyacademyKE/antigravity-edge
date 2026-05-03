import { APIEvent } from "@solidjs/start/server";

export async function GET(event: APIEvent) {
  return handleRequest(event);
}

export async function POST(event: APIEvent) {
  return handleRequest(event);
}

async function handleRequest(event: APIEvent) {
  const env = event.nativeEvent.context.cloudflare.env;
  
  if (!env.BROWSER_HARNESS) {
    return new Response("Durable Object binding missing", { status: 500 });
  }

  const id = env.BROWSER_HARNESS.idFromName("global-harness");
  const stub = env.BROWSER_HARNESS.get(id);

  const url = new URL(event.request.url);
  const subpath = url.pathname.replace("/api/harness", "");
  const doUrl = `http://harness${subpath || "/"}`;

  return stub.fetch(new Request(doUrl, event.request));
}
