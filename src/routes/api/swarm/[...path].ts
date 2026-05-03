import { APIEvent } from "@solidjs/start/server";

export async function GET(event: APIEvent) {
  return handleRequest(event);
}

export async function POST(event: APIEvent) {
  return handleRequest(event);
}

async function handleRequest(event: APIEvent) {
  const env = event.nativeEvent.context.cloudflare.env;
  
  if (!env.SWARM_MANAGER) {
    return new Response("Swarm Manager binding missing", { status: 500 });
  }

  try {
    const id = env.SWARM_MANAGER.idFromName("global-swarm");
    const stub = env.SWARM_MANAGER.get(id);

    const url = new URL(event.request.url);
    const subpath = url.pathname.replace("/api/swarm", "");
    const doUrl = `http://swarm${subpath || "/"}`;

    return await stub.fetch(new Request(doUrl, {
      method: event.request.method,
      headers: event.request.headers,
      body: event.request.method === "POST" ? await event.request.arrayBuffer() : null
    }));
  } catch (e: any) {
    return new Response(JSON.stringify({ error: e.message, stack: e.stack }), { status: 500 });
  }
}
