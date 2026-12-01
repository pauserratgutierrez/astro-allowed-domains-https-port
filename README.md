# `X-Forwarded-Proto: HTTPS` no longer matches an `allowedDomains` entry with `port: '443'`

Since Astro 7.4.14, an `allowedDomains` entry with a `port` stops matching when `X-Forwarded-Proto` is uppercase (`HTTPS`), though the protocol itself now matches regardless of case. The `Host` is then not trusted: `Astro.url` falls back to `localhost`, `X-Forwarded-For` is ignored, and `checkOrigin` rejects same-site form posts. Astro 7.4.13 accepted the same request.

`astro.config.mjs` allows `{ hostname: 'app.example', protocol: 'https', port: '443' }`, as for a site behind a proxy at `https://app.example`. `src/pages/index.astro` returns `Astro.url` and `Astro.clientAddress`; `src/pages/form.ts` accepts a POST.

## Steps

```sh
npm install
npm run build
HOST=127.0.0.1 PORT=4390 npm start
```

In another terminal, send what a TLS-terminating proxy sends, first with `https`, then with `HTTPS`:

```sh
curl -s http://127.0.0.1:4390/ -H 'Host: app.example' -H 'X-Forwarded-Proto: https' -H 'X-Forwarded-For: 203.0.113.7'
# {"url":"https://app.example/","clientAddress":"203.0.113.7"}
curl -s http://127.0.0.1:4390/ -H 'Host: app.example' -H 'X-Forwarded-Proto: HTTPS' -H 'X-Forwarded-For: 203.0.113.7'
# {"url":"http://localhost:4390/","clientAddress":"127.0.0.1"}   <- 7.4.13: https://app.example/, 203.0.113.7

curl -s -X POST http://127.0.0.1:4390/form -H 'Host: app.example' -H 'X-Forwarded-Proto: https' -H 'Origin: https://app.example' -H 'Content-Type: application/x-www-form-urlencoded' -d a=1
# accepted
curl -s -X POST http://127.0.0.1:4390/form -H 'Host: app.example' -H 'X-Forwarded-Proto: HTTPS' -H 'Origin: https://app.example' -H 'Content-Type: application/x-www-form-urlencoded' -d a=1
# Cross-site POST form submissions are forbidden (403)   <- 7.4.13: accepted
```

With the entry's `port` removed, `HTTPS` matches again.

## Expected

`X-Forwarded-Proto: HTTPS` is accepted as `https` is, as in Astro 7.4.13: `Astro.url` is `https://app.example/`, and the form post is accepted.
