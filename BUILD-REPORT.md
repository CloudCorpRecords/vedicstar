# BUILD REPORT — vedicstar

Clean-room rebuild of `com.kundaly/vedic-astrology` v1.0.0
(remote-only MCP server at `https://kundaly.com/mcp`),
built 2026-10-28 as a forwarding client. Package: `@reneturcios/vedicstar`
0.1.0, registry name `io.github.CloudCorpRecords/vedicstar`.

## Surface built

**FULL surface: all 4 captured tools built**, none omitted.

| Tool | Required fields as served |
|------|---------------------------|
| `find_birth_star` | `birth_date`, `birth_place` |
| `monthly_forecast` | `birth_star`, `ascendant` |
| `panchang` | *(none — no `required` key in the capture, served verbatim)* |
| `festivals` | *(none — no `required` key in the capture, served verbatim)* |

Each served tool carries exactly the keys `name`, `title`,
`description`, `inputSchema`, exactly as captured. No inputSchema
carries a `$schema` marker or an `additionalProperties` key — none
was captured, none was invented. Property shapes are served
verbatim, including `find_birth_star`'s optional `birth_time`
(anyOf string/null, default null), `monthly_forecast`'s optional
`month` (default `"current"`), `panchang`'s optional `date`
(default `"today"`) and nullable `birth_star` (default null), and
`festivals`' optional `horizon` (default `"week"`). Each
inputSchema carries its captured `title` (`<tool>Arguments`).
The tool literals were generated programmatically from
`harness/fixtures/kundaly-tools-original.json` by the script
at `/tmp/laneb8-vedicstar-scratch/gen.py` (parse + re-serialise,
spliced into `src/forward.ts` between the TOOL_DEFS_GENERATED
markers) — never retyped — and the generator's round-trip check
confirmed the spliced block parses back deep-equal to the
fixture's 4 tool objects, in order. Tools are registered via
the MCP SDK low-level Server API (`ListToolsRequestSchema` /
`CallToolRequestSchema` handlers), not McpServer+zod.

The surface is compute-only Vedic astrology over
caller-supplied figures and dates plus published almanac
data: a birth-star (janma nakshatra/pada), Moon-sign and
ascendant computation from birth details (the captured
description states the details "are used for this answer
only and never stored"); a general monthly transit
forecast for a birth-star + ascendant combination; the
Hindu almanac (panchang) for a day at New Delhi; and Hindu
festivals/observances for the coming week or month. No
sends, no accounts, no payments, no screening of any
third party.

## Fixture conflicts

**None.** The spec and the fixture agree on the tools' names,
titles, descriptions, the `required` arrays (`birth_date` +
`birth_place`; `birth_star` + `ascendant`; and none for
`panchang` / `festivals`), and the property shapes.

## Labelled reconstructions (from the spec's Wire section)

- Upstream endpoint pinned: `https://kundaly.com/mcp`.
- Env override `KUNDALY_MCP_URL` — labelled reconstruction.
- The registry record declares NO headers on the remote: no auth
  header is ever sent, under any environment. Tests assert that no
  `Authorization` header (and no `X-API-Key` header) is sent with an
  empty environment, with a `KUNDALY_API_KEY`-style variable
  present, and with `AUTHORIZATION` / `API_KEY` /
  `KUNDALY_TOKEN` variables present.
- Error rendering `vedicstar error:` text for upstream failures
  — labelled reconstruction.
- Upstream results pass through verbatim, including `isError` and
  extra fields. tools/call is forwarded as streamable-HTTP JSON-RPC:
  initialize (protocolVersion `2025-03-26`) →
  notifications/initialized → tools/call, honouring `Mcp-Session-Id`
  when issued; plain-JSON and SSE replies are both parsed. The
  forwarding core takes an injectable fetch; tests stub the
  upstream — no live network calls in tests, and no live call is
  claimed beyond the coordinator's tools/list capture.

## Deviations

**None.** No write-guard workaround was needed in this session:
the lockfile, `npm ci`, `tsc` build and test suite all ran
through the normal routes, and `dist/` is the direct output of
`tsc` on the validated sources.

## Lockfile

Generated clean from birth (Route 3, clean dir, no
`node_modules`, no pre-existing lockfile):
`npm install --package-lock-only --ignore-scripts --offline`
→ success. Parses as JSON; `name` == `@reneturcios/vedicstar`;
exactly **128** package entries; sha256
`db1eed5a5bc1d8333cbb4acbdab80937424fc5a469929968b12fca01e445a849`.
`npm ci --ignore-scripts --offline` then succeeded and the
lockfile sha256 was re-verified **unchanged** afterwards.

## server.json

- Description exactly: "Vedic astrology calculators: birth star, monthly transit forecast, panchang and festivals." — **90 characters**.
- npm package entry carries `"version": "0.1.0"`; the OCI entry
  (`ghcr.io/cloudcorprecords/vedicstar:0.1.0`) carries **no**
  `version` field. Both entries carry packageArguments
  `[{type: positional, value: mcp}]` and transport stdio. Dockerfile
  (node:20-alpine, both stages) carries the label
  `io.modelcontextprotocol.server.name="io.github.CloudCorpRecords/vedicstar"`.
  Container workflow `IMAGE` is `ghcr.io/cloudcorprecords/vedicstar`
  and its smoke test asserts the server name `vedicstar`.

## Verification (run 2026-10-28, builder session)

1. `npm install --package-lock-only --ignore-scripts --offline`
   → success; lockfile parses, name `@reneturcios/vedicstar`,
   128 package entries (see Lockfile).
2. `npm ci --ignore-scripts --offline` → success; lockfile
   sha256 unchanged.
3. `tsc --noEmit` (direct `node_modules/.bin/tsc`) → exit 0.
4. `tsc` build → exit 0; `node dist/cli.js --version` → `0.1.0`.
5. Full suite (`node_modules/.bin/tsx --test test/*.test.ts`) → **67 tests,
   67 pass, 0 fail** (registration-integrity suite deep-equals
   the served tools/list against the fixture's 4 tools, in
   order, at both the registry level and through an
   in-memory-transport MCP `tools/list`; plus per-tool schema
   detail assertions, session handling/reuse, env override,
   the no-Authorization-header assertions under every
   environment, verbatim argument forwarding for all 4 tools
   and result pass-through including upstream isError, SSE
   parsing, error rendering, MCP-layer validation, and CLI
   behaviour).
6. Parity (harness, tools-file mode):
   `python3 /home/hatch/workspace/mcp-rebuild-100/harness/parity.py --original /home/hatch/workspace/mcp-rebuild-100/harness/fixtures/kundaly-tools-original.json --rebuild "stdio:node /home/hatch/workspace/mcp-rebuild-100/builds/vedicstar/dist/cli.js mcp" --out /home/hatch/workspace/mcp-rebuild-100/builds/vedicstar/parity-out/`
   → **verdict PASS, parity 100.0** (4/4 identical, 0 missing,
   0 extra, no schema diffs). Output in `parity-out/`.
