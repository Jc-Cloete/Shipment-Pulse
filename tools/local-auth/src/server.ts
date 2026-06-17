import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import {
  createLocalAuthJwks,
  createLocalAuthToken,
  isLocalAuthUserId,
  localAuthExpiresAtMs,
  localAuthIssuer,
} from "./issuer.js";

export type LocalAuthApp = (request: Request) => Promise<Response>;

const localAuthPort = 4522;
const localAuthPortText = String(localAuthPort);
const allowedBrowserOrigins = new Set([
  "http://127.0.0.1:4173",
  "http://127.0.0.1:5173",
  "http://localhost:4173",
  "http://localhost:5173",
]);

export function createLocalAuthApp(): LocalAuthApp {
  return async (request: Request): Promise<Response> => {
    const url = new URL(request.url);

    if (request.method === "OPTIONS") {
      return emptyResponse(request);
    }

    if (request.method === "GET" && url.pathname === "/health") {
      return jsonResponse(request, { ok: true });
    }

    if (request.method === "GET" && url.pathname === "/.well-known/jwks.json") {
      return jsonResponse(request, await createLocalAuthJwks());
    }

    if (request.method === "POST" && url.pathname === "/token") {
      return await handleTokenRequest(request);
    }

    return jsonResponse(request, { error: "not_found" }, 404);
  };
}

export function startLocalAuthServer(host = "127.0.0.1"): void {
  const app = createLocalAuthApp();
  const server = createServer((message: IncomingMessage, response: ServerResponse) => {
    void handleNodeRequest(app, message, response);
  });

  server.listen(localAuthPort, host, () => {
    process.stdout.write(`local-auth listening at ${localAuthIssuer} on ${host}\n`);
  });
}

async function handleTokenRequest(request: Request): Promise<Response> {
  const body = await readJsonBody(request);

  if (!isTokenRequestBody(body) || !isLocalAuthUserId(body.userId)) {
    return jsonResponse(request, { error: "invalid_user" }, 400);
  }

  return jsonResponse(request, {
    token: await createLocalAuthToken(body.userId),
    expiresAt: localAuthExpiresAtMs,
  });
}

async function readJsonBody(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

function isTokenRequestBody(value: unknown): value is { readonly userId: string } {
  return (
    typeof value === "object" &&
    value !== null &&
    "userId" in value &&
    typeof value.userId === "string"
  );
}

function emptyResponse(request: Request): Response {
  return new Response(null, {
    headers: corsHeaders(request),
    status: 204,
  });
}

function jsonResponse(request: Request, value: unknown, status = 200): Response {
  return Response.json(value, {
    headers: corsHeaders(request),
    status,
  });
}

function corsHeaders(request: Request): Headers {
  const headers = new Headers({
    "access-control-allow-headers": "content-type",
    "access-control-allow-methods": "GET, POST, OPTIONS",
    "cache-control": "no-store",
    vary: "origin",
  });
  const origin = request.headers.get("origin");

  if (origin !== null && allowedBrowserOrigins.has(origin)) {
    headers.set("access-control-allow-origin", origin);
  }

  return headers;
}

async function handleNodeRequest(
  app: LocalAuthApp,
  message: IncomingMessage,
  response: ServerResponse,
): Promise<void> {
  const body = await readRequestBody(message);
  const requestInit = createRequestInit(message, body);
  const request = new Request(
    `http://127.0.0.1:${localAuthPortText}${message.url ?? "/"}`,
    requestInit,
  );
  const appResponse = await app(request);

  response.writeHead(appResponse.status, Object.fromEntries(appResponse.headers.entries()));
  response.end(Buffer.from(await appResponse.arrayBuffer()));
}

function createRequestInit(message: IncomingMessage, body: Buffer | undefined): RequestInit {
  const method = message.method ?? "GET";
  const headers = new Headers();

  for (const [name, value] of Object.entries(message.headers)) {
    if (typeof value === "string") {
      headers.set(name, value);
      continue;
    }

    if (Array.isArray(value)) {
      headers.set(name, value.join(", "));
    }
  }

  if (body === undefined) {
    return { headers, method };
  }

  return { body, headers, method };
}

async function readRequestBody(message: IncomingMessage): Promise<Buffer | undefined> {
  if (message.method === "GET" || message.method === "HEAD") {
    return undefined;
  }

  const chunks: Buffer[] = [];

  for await (const chunk of message as AsyncIterable<Buffer | string>) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }

  return Buffer.concat(chunks);
}

const entrypointPath = process.argv[1];

if (entrypointPath !== undefined && import.meta.url === `file://${entrypointPath}`) {
  startLocalAuthServer(readHostArgument(process.argv));
}

function readHostArgument(argv: readonly string[]): string {
  const hostIndex = argv.indexOf("--host");

  if (hostIndex === -1) {
    return "127.0.0.1";
  }

  const host = argv[hostIndex + 1];

  if (host === "127.0.0.1" || host === "0.0.0.0") {
    return host;
  }

  throw new Error("--host must be 127.0.0.1 or 0.0.0.0");
}
