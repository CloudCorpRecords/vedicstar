/**
 * Shared types for vedicstar.
 *
 * This package stores no astrology data of its own. It
 * keeps the captured Kundaly tool definitions as plain
 * data (served locally for tools/list) and forwards
 * every tools/call to the hosted Kundaly endpoint via
 * an injectable fetch, so tests can substitute a stub
 * upstream and never touch the live network.
 */

/** One captured tool definition, served exactly as captured. */
export interface ToolDef {
  name: string;
  title?: string;
  description: string;
  inputSchema: Record<string, unknown>;
  [key: string]: unknown;
}

/** Decoded JSON arguments for a single tool call. */
export type ToolArgs = Record<string, unknown>;

/** A tools/call result; upstream payloads pass through verbatim. */
export interface ToolResult {
  content?: unknown;
  isError?: boolean;
  [key: string]: unknown;
}

/** The slice of a fetch Response the forwarder relies on. */
export interface FetchResponseLike {
  ok: boolean;
  status: number;
  headers: { get(name: string): string | null };
  text(): Promise<string>;
}

/** Injectable fetch, so tests never reach the live network. */
export type FetchFn = (
  url: string,
  init?: {
    method?: string;
    headers?: Record<string, string>;
    body?: string;
    signal?: AbortSignal;
  },
) => Promise<FetchResponseLike>;

/** Injectable dependencies for the forwarding client. */
export interface ForwardDeps {
  /** Fetch implementation. Defaults to the global fetch. */
  fetchFn?: FetchFn;
  /** Environment (KUNDALY_MCP_URL). Defaults to process.env. */
  env?: Record<string, string | undefined>;
  /** Endpoint override. Defaults to env KUNDALY_MCP_URL or the pinned default. */
  url?: string;
  /** Per-request timeout in milliseconds. Defaults to 30000. */
  timeoutMs?: number;
}
