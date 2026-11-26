/**
 * vedicstar core: a forwarding client for the hosted
 * Kundaly Vedic astrology MCP server.
 *
 * Nothing is computed locally. tools/list is answered
 * from the literal definitions below, which reproduce
 * a live capture of the upstream server (name, title,
 * description and inputSchema exactly as captured).
 * A tools/call travels upstream over a streamable-HTTP
 * JSON-RPC session: an initialize POST, a
 * notifications/initialized POST, then the tools/call
 * POST, carrying the Mcp-Session-Id response header on
 * later requests when the upstream issues one. The
 * session opens lazily on the first forwarded call and
 * is reused for the client's lifetime.
 *
 * The full captured surface is registered: all 4 tools.
 * The tools are compute-only over caller-supplied birth
 * details and dates, plus published almanac data: a
 * birth-star, Moon-sign and ascendant computation, a
 * general monthly transit forecast for a birth-star and
 * ascendant combination, the panchang for a day at New
 * Delhi, and upcoming Hindu festivals and observances.
 *
 * The endpoint is pinned to https://kundaly.com/mcp and
 * may be replaced with the KUNDALY_MCP_URL environment
 * variable (that override is a labelled reconstruction).
 * The registry record declares NO headers on the remote:
 * no auth header is ever sent, under any environment.
 *
 * A successful upstream result is returned exactly as
 * received, isError flag and extra fields included.
 * Failures — an upstream JSON-RPC error, a non-2xx
 * status, a body that cannot be parsed, or a fetch that
 * throws or times out — become an isError result whose
 * text begins with `vedicstar error:` (that rendering
 * is a labelled reconstruction). Replies may be plain
 * JSON or SSE (`data:` lines); the JSON-RPC message
 * whose id matches the request wins.
 */
import type {
  FetchFn,
  FetchResponseLike,
  ForwardDeps,
  ToolArgs,
  ToolDef,
  ToolResult,
} from "./types.js";

export const VERSION = "0.1.0";

export const DEFAULT_ENDPOINT_URL = "https://kundaly.com/mcp";

export const DEFAULT_TIMEOUT_MS = 30000;

export const PROTOCOL_VERSION = "2025-03-26";

/* ------------------------------------------------------------------ */
/* Tool definitions (tools/list literals, verbatim from the live       */
/* capture in harness/fixtures/kundaly-tools-original.json;            */
/* generated programmatically by parsing and re-serialising the        */
/* fixture JSON, never retyped)                                        */
/* ------------------------------------------------------------------ */

// TOOL_DEFS_GENERATED_START
export const TOOL_DEFS: ToolDef[] = [
  {
    "name": "find_birth_star",
    "title": "Find a birth star",
    "description": "Compute a person's Vedic birth star (janma nakshatra and pada), Moon sign and — when the birth time is known —\n    ascendant (lagna), from their birth details. Sidereal (Lahiri), computed\n    from the birth moment.\n\n    birth_date: YYYY-MM-DD. birth_place: city and country, e.g. \"Pune, India\". birth_time: HH:MM, 24-hour, local time\n    at the birth place — omit if unknown (the ascendant then can't be given, and the Moon may be one of two signs or\n    stars that day). The details are used for this answer only and never stored.",
    "inputSchema": {
      "properties": {
        "birth_date": {
          "description": "Date of birth",
          "title": "Birth Date",
          "type": "string"
        },
        "birth_place": {
          "description": "Place of birth",
          "title": "Birth Place",
          "type": "string"
        },
        "birth_time": {
          "description": "Time of birth, when known",
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "title": "Birth Time"
        }
      },
      "required": [
        "birth_date",
        "birth_place"
      ],
      "type": "object",
      "title": "find_birth_starArguments"
    }
  },
  {
    "name": "monthly_forecast",
    "title": "Monthly forecast",
    "description": "This month's (or next month's) Vedic transit forecast for one birth star (nakshatra) and ascendant: the key\n    planetary moves with dates (IST), the house each planet crosses from the ascendant and what it governs, the\n    classical result of each transit counted from the Moon sign (Phaladīpikā ch. 26, cited per verse — both Moon signs\n    where the star spans two), and each planet's tārā from the birth star. A general reading for everyone with this\n    combination, for reflection.\n\n    birth_star: one of the 27 nakshatras (any common spelling). ascendant: a sign, English or Sanskrit.\n    month: \"current\" or \"next\".",
    "inputSchema": {
      "properties": {
        "birth_star": {
          "description": "Birth star (nakshatra) to forecast for",
          "title": "Birth Star",
          "type": "string"
        },
        "ascendant": {
          "description": "Ascendant (lagna) sign, when known",
          "title": "Ascendant",
          "type": "string"
        },
        "month": {
          "description": "Month to forecast: current or next",
          "default": "current",
          "title": "Month",
          "type": "string"
        }
      },
      "required": [
        "birth_star",
        "ascendant"
      ],
      "type": "object",
      "title": "monthly_forecastArguments"
    }
  },
  {
    "name": "panchang",
    "title": "Today's panchang",
    "description": "The Hindu almanac (panchang) for a day at New Delhi (IST): the five limbs (vāra, tithi, nakshatra, yoga,\n    karana), sunrise and sunset, Rahu Kaal, Yamaganda and Gulika, Abhijit, and the day's chaughadia. With a\n    birth_star, also that star's tārā for the day.\n\n    date: \"today\" or YYYY-MM-DD (within a year either way). birth_star: optional nakshatra name.",
    "inputSchema": {
      "properties": {
        "date": {
          "description": "Date to compute the panchang for",
          "default": "today",
          "title": "Date",
          "type": "string"
        },
        "birth_star": {
          "description": "Birth star (nakshatra) to forecast for",
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "title": "Birth Star"
        }
      },
      "type": "object",
      "title": "panchangArguments"
    }
  },
  {
    "name": "festivals",
    "title": "Festivals ahead",
    "description": "Hindu festivals and observances (vratas) in the coming week or month, dated by the tithi at sunrise in India\n    (IST). horizon: \"week\" or \"month\".",
    "inputSchema": {
      "properties": {
        "horizon": {
          "description": "Forecast horizon: week or month",
          "default": "week",
          "title": "Horizon",
          "type": "string"
        }
      },
      "type": "object",
      "title": "festivalsArguments"
    }
  }
];
// TOOL_DEFS_GENERATED_END

export const TOOL_NAMES = TOOL_DEFS.map((t) => t.name);

/** Whether `name` belongs to the captured surface. */
export function isKnownTool(name: string): boolean {
  return TOOL_NAMES.includes(name);
}

/* ------------------------------------------------------------------ */
/* Forwarding client                                                   */
/* ------------------------------------------------------------------ */

function errorResult(detail: string): ToolResult {
  return {
    content: [{ type: "text", text: `vedicstar error: ${detail}` }],
    isError: true,
  };
}

function rpcErrorMessage(error: unknown): string {
  if (error !== null && typeof error === "object") {
    const message = (error as { message?: unknown }).message;
    if (typeof message === "string" && message !== "") return message;
    return JSON.stringify(error);
  }
  return String(error);
}

/**
 * Read a JSON-RPC response body, tolerating SSE framing.
 * Returns the message whose id matches `expectedId` when
 * present, otherwise the last parseable message, otherwise
 * null when nothing in the body parses.
 */
export function parseRpcBody(
  text: string,
  expectedId?: number,
): Record<string, unknown> | null {
  const trimmed = text.trim();
  if (trimmed === "") return null;
  const candidates: Record<string, unknown>[] = [];
  const tryPush = (payload: string): void => {
    try {
      const parsed: unknown = JSON.parse(payload);
      if (parsed !== null && typeof parsed === "object" && !Array.isArray(parsed)) {
        candidates.push(parsed as Record<string, unknown>);
      }
    } catch {
      // Not a JSON payload; skip this candidate.
    }
  };
  if (trimmed.includes("data:")) {
    for (const line of trimmed.split("\n")) {
      const t = line.trim();
      if (!t.startsWith("data:")) continue;
      const payload = t.slice("data:".length).trim();
      if (payload !== "" && payload !== "[DONE]") tryPush(payload);
    }
  } else {
    tryPush(trimmed);
  }
  if (candidates.length === 0) return null;
  if (expectedId !== undefined) {
    const match = candidates.find((c) => c.id === expectedId);
    if (match !== undefined) return match;
  }
  return candidates[candidates.length - 1];
}

async function defaultFetch(
  url: string,
  init?: {
    method?: string;
    headers?: Record<string, string>;
    body?: string;
    signal?: AbortSignal;
  },
): Promise<FetchResponseLike> {
  return fetch(url, init) as unknown as FetchResponseLike;
}

/**
 * A forwarding client holding a single upstream session,
 * opened lazily on first use and reused from then on
 * (for the process lifetime in the MCP server, or for a
 * single invocation in the CLI).
 */
export class VedicstarClient {
  private readonly deps: ForwardDeps;
  private sessionId: string | null = null;
  private ready = false;
  private sessionPromise: Promise<void> | null = null;
  private idCounter = 0;

  constructor(deps: ForwardDeps = {}) {
    this.deps = deps;
  }

  private fetchFn(): FetchFn {
    return this.deps.fetchFn ?? defaultFetch;
  }

  private endpointUrl(): string {
    if (this.deps.url && this.deps.url.trim() !== "") return this.deps.url.trim();
    const raw = (this.deps.env ?? process.env).KUNDALY_MCP_URL;
    if (raw && raw.trim() !== "") return raw.trim();
    return DEFAULT_ENDPOINT_URL;
  }

  private timeoutMs(): number {
    if (typeof this.deps.timeoutMs === "number" && this.deps.timeoutMs > 0) {
      return this.deps.timeoutMs;
    }
    return DEFAULT_TIMEOUT_MS;
  }

  private nextId(): number {
    this.idCounter += 1;
    return this.idCounter;
  }

  private async post(
    body: unknown,
    withSession: boolean,
  ): Promise<FetchResponseLike> {
    // The registry record declares NO headers on the remote:
    // no Authorization (or any other auth) header is ever sent.
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
    };
    if (withSession && this.sessionId !== null) {
      headers["Mcp-Session-Id"] = this.sessionId;
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs());
    try {
      return await this.fetchFn()(this.endpointUrl(), {
        method: "POST",
        headers,
        body: JSON.stringify(body),
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timer);
    }
  }

  private async ensureSession(): Promise<void> {
    if (this.ready) return;
    if (this.sessionPromise === null) {
      this.sessionPromise = (async () => {
        const initId = this.nextId();
        const initRes = await this.post(
          {
            jsonrpc: "2.0",
            id: initId,
            method: "initialize",
            params: {
              protocolVersion: PROTOCOL_VERSION,
              capabilities: {},
              clientInfo: { name: "vedicstar", version: VERSION },
            },
          },
          false,
        );
        const sessionId = initRes.headers.get("mcp-session-id");
        if (sessionId) this.sessionId = sessionId;
        const initText = await initRes.text();
        const initParsed = parseRpcBody(initText, initId);
        if (initParsed !== null && initParsed.error) {
          throw new Error(rpcErrorMessage(initParsed.error));
        }
        if (initRes.status < 200 || initRes.status >= 300) {
          throw new Error(`HTTP ${initRes.status}`);
        }
        if (initParsed === null && initText.trim() !== "") {
          throw new Error("malformed response");
        }
        const initializedRes = await this.post(
          { jsonrpc: "2.0", method: "notifications/initialized" },
          true,
        );
        try {
          await initializedRes.text();
        } catch {
          // Nothing needed from the notification response body.
        }
        this.ready = true;
      })();
    }
    try {
      await this.sessionPromise;
    } catch (err) {
      this.sessionPromise = null;
      this.sessionId = null;
      throw err;
    }
  }

  /** Forward one tool call; upstream failures come back as isError results. */
  async callTool(name: string, args: ToolArgs): Promise<ToolResult> {
    try {
      await this.ensureSession();
    } catch (err) {
      return errorResult(err instanceof Error ? err.message : String(err));
    }

    const callId = this.nextId();
    let callRes: FetchResponseLike;
    try {
      callRes = await this.post(
        {
          jsonrpc: "2.0",
          id: callId,
          method: "tools/call",
          params: { name, arguments: args ?? {} },
        },
        true,
      );
    } catch (err) {
      return errorResult(
        `request failed: ${err instanceof Error ? err.message : String(err)}`,
      );
    }

    const parsed = parseRpcBody(await callRes.text(), callId);
    if (parsed !== null && parsed.error) {
      return errorResult(rpcErrorMessage(parsed.error));
    }
    if (callRes.status < 200 || callRes.status >= 300) {
      return errorResult(`HTTP ${callRes.status}`);
    }
    if (parsed === null) return errorResult("malformed response");
    const result = parsed.result as ToolResult | undefined;
    if (result === undefined || result === null || typeof result !== "object") {
      return errorResult("malformed response");
    }
    // Hand the upstream result back exactly as received.
    return result;
  }
}

/** Build a forwarding client; tests inject a fake fetch and env through deps. */
export function createClient(deps: ForwardDeps = {}): VedicstarClient {
  return new VedicstarClient(deps);
}

/** One-shot helper: a fresh client for a single call (the CLI path). */
export async function callTool(
  name: string,
  args: ToolArgs,
  deps: ForwardDeps = {},
): Promise<ToolResult> {
  return new VedicstarClient(deps).callTool(name, args);
}
