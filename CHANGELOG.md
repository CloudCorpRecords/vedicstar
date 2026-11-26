# Changelog

## 0.1.0 (2026-10-28)

- First release: a forwarding client for the hosted Kundaly Vedic astrology MCP server. All four captured tools are answered locally for tools/list, and every tools/call is forwarded upstream over a streamable-HTTP JSON-RPC session (initialize, notifications/initialized, tools/call, honouring the Mcp-Session-Id header when the upstream issues one).
- Tools: `find_birth_star`, `monthly_forecast`, `panchang`, `festivals` — a birth star, Moon sign and ascendant computed from birth details, a monthly transit forecast for a birth-star and ascendant combination, the panchang for a day at New Delhi, and Hindu festivals and observances for the coming week or month.
- Upstream results pass through verbatim, including the isError flag; upstream failures surface as `vedicstar error:` text results.
- One bin serves the CLI (one subcommand per tool, plus `--version`) and the stdio MCP server (`mcp` subcommand). The upstream endpoint can be overridden via `KUNDALY_MCP_URL`. The registry record declares no headers on the remote, so no auth header is ever sent.
