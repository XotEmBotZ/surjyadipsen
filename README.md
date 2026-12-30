# Surjyadip Sen

Personal site built with Next.js, React, Tailwind CSS, and Keystatic. Content lives in `src/content` as YAML and Markdoc files.

## Development

Install Bun 1.5.0 or a compatible newer version, then run:

```bash
bun install
bun run dev
```

Open http://localhost:3000. The local Keystatic editor is available at http://localhost:3000/keystatic during development; it writes to the content files in this repository.

## Configuration

Create `.env.local` for the integrations you use:

| Variable                            | Purpose                                                                                                 |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`              | Public site URL used for canonical links, sitemap, and robots.txt. Defaults to `http://localhost:3000`. |
| `NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN` | PostHog project token for analytics.                                                                    |
| `NEXT_PUBLIC_POSTHOG_HOST`          | PostHog host used for server-side analytics.                                                            |
| `DISCORD_WEBHOOK_URL`               | Discord webhook used by the contact form.                                                               |

The browser analytics proxy in `next.config.ts` targets PostHog's EU endpoints. Update those routes if the project uses a different region. The contact form requires the Discord webhook to send messages.

## Checks

```bash
bun run lint
bun run build
```

`bun run lint` runs ESLint and TypeScript. `bun run build` creates a production build; use `bun run start` to serve it. `bun run format` formats the repository with Prettier.
