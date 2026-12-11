const LINK_HEADER =
  '</.well-known/api-catalog>; rel="api-catalog"; type="application/linkset+json", </openapi.json>; rel="service-desc"; type="application/vnd.oai.openapi+json;version=3.1", </llms.txt>; rel="service-doc"; type="text/plain", </llms-full.txt>; rel="describedby"; type="text/plain"';

export async function onRequest(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const accept = request.headers.get("accept") || "";

  // Read-only Streamable HTTP MCP endpoint (/mcp)
  if (url.pathname === "/mcp") {
    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type, Accept"
        }
      });
    }
    if (request.method === "POST") {
      try {
        const rpc = await request.json();
        const id = rpc.id ?? null;
        if (rpc.method === "initialize") {
          return Response.json({
            jsonrpc: "2.0",
            id,
            result: {
              protocolVersion: "2024-11-05",
              capabilities: { tools: {}, resources: {} },
              serverInfo: { name: "newiracraft-mcp", version: "1.0.0" }
            }
          });
        }
        if (rpc.method === "tools/list") {
          return Response.json({
            jsonrpc: "2.0",
            id,
            result: {
              tools: [
                {
                  name: "get_company_leadership",
                  description: "Get NewiraCRAFT company profile and Founder & CEO Ari Bourne biography.",
                  inputSchema: { type: "object", properties: {} }
                },
                {
                  name: "get_apps_catalog",
                  description: "Get NewiraCRAFT software and mobile applications (Posteazi, Tap, Face Over Time, ArmourDoc).",
                  inputSchema: { type: "object", properties: {} }
                }
              ]
            }
          });
        }
        if (rpc.method === "tools/call") {
          const toolName = rpc.params?.name;
          const targetPath = toolName === "get_apps_catalog" ? "/api/apps.json" : "/api/company.json";
          const dataRes = await env.ASSETS.fetch(new Request(new URL(targetPath, url.origin).toString()));
          const dataText = await dataRes.text();
          return Response.json({
            jsonrpc: "2.0",
            id,
            result: {
              content: [{ type: "text", text: dataText }]
            }
          });
        }
        return Response.json({
          jsonrpc: "2.0",
          id,
          result: { status: "ok", server: "newiracraft-mcp" }
        });
      } catch {
        return Response.json({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }, { status: 400 });
      }
    }
    return Response.json({
      name: "newiracraft-mcp",
      version: "1.0.0",
      endpoint: "https://newiracraft.com/mcp",
      card: "https://newiracraft.com/.well-known/mcp/server-card.json"
    });
  }

  // Support Accept: text/markdown content negotiation on the homepage
  if (
    (url.pathname === "/" || url.pathname === "/index.html") &&
    accept.includes("text/markdown") &&
    !accept.includes("text/html")
  ) {
    const mdUrl = new URL("/llms-full.txt", url.origin);
    const mdRes = await env.ASSETS.fetch(new Request(mdUrl.toString()));
    const body = await mdRes.text();
    const tokenEstimate = Math.max(1, Math.ceil(body.length / 4));
    return new Response(body, {
      status: 200,
      headers: {
        "Content-Type": "text/markdown; charset=utf-8",
        "x-markdown-tokens": String(tokenEstimate),
        "Vary": "Accept, Accept-Encoding",
        "Link": LINK_HEADER,
        "Access-Control-Allow-Origin": "*"
      }
    });
  }

  return context.next();
}
