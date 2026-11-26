# vedicstar

Vedic astrology answers without running an ephemeris yourself. vedicstar is a small forwarding client for the hosted Kundaly MCP service: the tool list is answered from your own machine using captured definitions, and each call travels upstream, with the service's answer handed back exactly as it arrived.

All four of the service's captured tools are exposed. Work out a person's birth star (janma nakshatra and pada), Moon sign and — when the birth time is known — ascendant from their birth details; read this month's or next month's transit forecast for a birth-star and ascendant combination; pull the Hindu almanac (panchang) for a day at New Delhi, optionally with a birth star's tara for the day; and see the Hindu festivals and observances coming up in the next week or month.

## The tools

- **`find_birth_star`** — A person's Vedic birth star, Moon sign and, when the birth time is known, ascendant, computed sidereal (Lahiri) from the birth moment. Takes `birth_date` (YYYY-MM-DD) and `birth_place` (city and country); `birth_time` (HH:MM, 24-hour) is optional — without it the ascendant cannot be given and the Moon may be one of two signs or stars that day. The details are used for the answer only and never stored.
- **`monthly_forecast`** — The current or next month's transit forecast for one `birth_star` (any common spelling of one of the 27 nakshatras) and `ascendant` (a sign, English or Sanskrit): the key planetary moves with dates (IST), the house each planet crosses and what it governs, the classical result of each transit counted from the Moon sign, and each planet's tara from the birth star. A general reading for everyone with this combination.
- **`panchang`** — The five limbs of the day (vara, tithi, nakshatra, yoga, karana), sunrise and sunset, Rahu Kaal, Yamaganda and Gulika, Abhijit, and the day's chaughadia, for New Delhi (IST). `date` is `"today"` (the default) or YYYY-MM-DD; an optional `birth_star` adds that star's tara for the day.
- **`festivals`** — Hindu festivals and observances (vratas) ahead, dated by the tithi at sunrise in India (IST). `horizon` is `"week"` (the default) or `"month"`.

## Install and run

As an MCP server via npm:

```bash
npx -y @reneturcios/vedicstar mcp
```

MCP client configuration:

```json
{
  "mcpServers": {
    "vedicstar": {
      "command": "npx",
      "args": ["-y", "@reneturcios/vedicstar", "mcp"]
    }
  }
}
```

As a container:

```bash
docker run -i ghcr.io/cloudcorprecords/vedicstar
docker run --rm ghcr.io/cloudcorprecords/vedicstar panchang '{"date":"today"}'
```

## CLI

A single binary covers both the command line and the MCP server. Every tool is a subcommand whose one argument is a JSON string of that tool's inputs:

```bash
vedicstar find_birth_star '{"birth_date":"1990-05-14","birth_place":"Pune, India","birth_time":"06:30"}'
vedicstar monthly_forecast '{"birth_star":"Rohini","ascendant":"Taurus"}'
vedicstar panchang '{"date":"today"}'
vedicstar festivals '{"horizon":"month"}'
vedicstar --version
```

Exit codes: `0` for a successful forwarded call, `1` when the result that comes back is an error, and `2` for usage mistakes like an unknown subcommand or a JSON argument that does not parse.

## Configuration

- `KUNDALY_MCP_URL` — Replaces the upstream endpoint. Defaults to the pinned hosted endpoint, `https://kundaly.com/mcp`. (This override variable is a reconstruction introduced by this rebuild.)

The Kundaly registry record lists no headers for its remote, so vedicstar never attaches an authentication header — every call goes upstream keyless.

When the upstream cannot answer — it returns a JSON-RPC error, answers with a non-2xx status, sends a body that cannot be read, or the request itself fails — the caller receives an error result whose text begins with `vedicstar error:`.

## How forwarding works

The first call of a process opens a session against the upstream: an `initialize` request (protocol version `2025-03-26`), a `notifications/initialized` notification, and then the `tools/call`. If the service issues an `Mcp-Session-Id` header during initialize, vedicstar repeats it on subsequent requests and keeps reusing that one session until the process ends. Replies are understood in both plain JSON and server-sent-events framing. Successful results are passed through untouched, `isError` flag and any extra fields included.

## Development

```bash
npm install
npm run build   # tsc -> dist/ (dist/cli.js is the bin)
npm test        # tsx --test test/*.test.ts — stubbed upstream, no network
npm run dev     # run the CLI from source
```

The suite compares the served tool list against the captured surface tool for tool, walks the session handshake and its reuse, proves no `Authorization` header is sent under any environment, and confirms that arguments travel upstream unchanged and results return unchanged for every one of the four tools.

## License

MIT — see `LICENSE`. Copyright (c) 2026 Rene Turcios.
