# Bimbo Adekanmbi — Public Information Hub

A mobile-first public information website and aggregate open-source discussion dashboard. It uses the visual and engineering approach of the Sharafadeen reference project, but has its own Bimbo/APM identity and content.

## Deployment
- GitHub Pages workflow deploys this repository's root directory from `main`.
- Enable **Settings → Pages → Build and deployment → GitHub Actions** if required.
- Expected project URL: https://demtaiwo1-eng.github.io/bimboadekanmbi.github.io/

## Supabase connection
Edit `config.js` and set:
```js
window.BIMBO_APP_CONFIG = {
  SUPABASE_URL: "https://YOUR_PROJECT.supabase.co",
  SUPABASE_ANON_KEY: "YOUR_PUBLIC_ANON_KEY",
  PUBLIC_UPDATES_TABLE: "public_updates"
};
```
Only use the Supabase anon/publishable key in browser code. Never expose a service-role key. Apply the SQL migration in the companion `bimboadekanmbi` repository before enabling public reads.

## Monitoring guardrails
- Public-source material only.
- Aggregate topic and source counts only.
- No voter profiling, individual-level scoring, private-data collection, or personal targeting.
- Counts describe the collected sample, not public support or voting intention.
- Original source links and publication dates should be retained.
- No fabricated/sample posts or analytics are displayed.

## Identity and verification
This repository is an independent public-information interface, not the official campaign website. Official statements and policy details should be checked against the candidate's published site and independent sources.
