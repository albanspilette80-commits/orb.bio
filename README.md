This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

## Checks

```bash
npm run typecheck
npm run lint
npm test          # logic, with Vitest
npm run test:e2e  # production build in Chrome, with Playwright
```

The browser tests start their own fake Supabase server and never touch real data.
`npm run dev` connects to the live Supabase project unless `NEXT_PUBLIC_SUPABASE_URL`
and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are set.

After an intended design change, refresh the reference screenshots with
`npm run test:e2e -- --update-snapshots`.

## Environment

| Variable | Use |
| --- | --- |
| `NEXT_PUBLIC_SITE_HOST` | Public domain shown to creators, `orb-bio.vercel.app` by default. Set it once a custom domain answers over HTTPS. |
| `NEXT_PUBLIC_GOOGLE_LOGIN` | `1` shows « Continuer avec Google », once the provider is enabled in Supabase. |
| `STRIPE_SECRET_KEY`, `STRIPE_PRICE_MONTHLY`, `STRIPE_PRICE_YEARLY` | Checkout, customer portal and cancellation. |
| `RESEND_API_KEY`, `MAIL_FROM` | Booking alerts, crew campaigns and the Monday report, sent from a domain verified in Resend. |
| `CRON_SECRET` | Protects the Monday report (`vercel.json`) and signs unsubscribe links. |
| `STRIPE_WEBHOOK_SECRET`, `SUPABASE_SERVICE_ROLE_KEY` | Plan updates sent by Stripe: `checkout.session.completed`, `customer.subscription.updated` and `customer.subscription.deleted`. |

## Database

SQL to run in Supabase before deploying the code that needs it is in `supabase/migrations`.

## Structure

- `app/page.tsx` and `app/[slug]`: routes, both rendering `app/features/OrbPage.tsx`
- `app/features`: one folder per feature (auth, pro, chat, booking, editor, solar…). Its `use…` hook owns the state and
  actions, its components draw it, and `OrbPage` wires the features together
- `app/components/ui`: controls shared between features and the other pages
- `app/lib`: logic without UI; database access is in `app/lib/data`
- `app/lib/i18n`: interface texts, one file per language. Add a key to `fr.ts` and `en.ts`, then read it with `useUi()`;
  the other languages fall back to English

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
