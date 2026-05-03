import { APIEvent } from "@solidjs/start/server";

export async function GET(event: APIEvent) {
  const env = event.nativeEvent.context.cloudflare.env;
  
  if (!env.BROWSER_HARNESS) {
    return new Response("Durable Object binding missing", { status: 500 });
  }

  const id = env.BROWSER_HARNESS.idFromName("global-harness");
  const stub = env.BROWSER_HARNESS.get(id);

  // Forward the request to the Durable Object
  return stub.fetch(event.request);
}
