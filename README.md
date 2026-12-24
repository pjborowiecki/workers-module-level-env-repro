# When does `process.env` exist on Cloudflare Workers?

A Worker with one text variable reads it once while its module loads and once in the request, under three compatibility dates.

```sh
npm install
npm run repro
```

```
┌─────────┬────────────────────┬─────────────────────┬─────────────┬─────────────┐
│ (index) │ compatibility_date │ compatibility_flags │ atLoad      │ inRequest   │
├─────────┼────────────────────┼─────────────────────┼─────────────┼─────────────┤
│ 0       │ '2026-12-01'       │ ''                  │ 'hello'     │ 'hello'     │
│ 1       │ '2025-09-02'       │ 'nodejs_compat'     │ 'hello'     │ 'hello'     │
│ 2       │ '2025-03-01'       │ 'nodejs_compat'     │ 'undefined' │ 'undefined' │
└─────────┴────────────────────┴─────────────────────┴─────────────┴─────────────┘
```

Measured with wrangler 4.177.0. The two reads never differ: either the variables are in `process.env` before the module loads, or they are not there in the request either. Workers fill `process.env` by default with `nodejs_compat` from [compatibility date 2025-04-01](https://developers.cloudflare.com/workers/configuration/compatibility-flags/#enable-auto-populating-processenv).
