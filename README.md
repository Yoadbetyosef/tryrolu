# Rolu — site (Next.js)

The Rolu home page, moved from a single static HTML file to Next.js (App Router, TypeScript, Tailwind), ready for GitHub → Vercel.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build (what Vercel runs)
```

## Put it on Vercel

1. Create an empty GitHub repository and push this folder to it.
2. In Vercel: Add New → Project → import that repository. Framework is detected as Next.js; no settings to change.
3. Every push to `main` deploys.

## What is where

| Path | What it is |
| --- | --- |
| `app/page.tsx` | The home page: the sections in order |
| `app/layout.tsx` | Page title, description, and the locked design choices on `<body>` |
| `app/site.css` | The site's styles (type rules, hero, cards, menu, phone layout) |
| `app/curve.css` | Styles of the curved card row |
| `app/fonts.css` | The three brand fonts (files in `public/assets/fonts`) |
| `components/home/*` | One file per section: intro, header, hero, treatments (cards), menu |
| `components/home/curved-cards.tsx` | The six cards on the curve, at our card size |
| `components/ui/tilted-grid-hero.tsx` | The curved-row component (shadcn-style `components/ui`) |
| `lib/site-config.ts` | `CARDS_MODE`: `"curve"` or `"tilt"` for computers |
| `lib/legacy/home.js` | The page's behaviour, moved over as is |
| `public/assets` | Photos, card pictures, film, fonts |

## Cards on computers

`lib/site-config.ts` → `CARDS_MODE`:

- `"curve"` — the cards run round the inside of a curve and hold still while the pointer is over them.
- `"tilt"` — the flat row; cards rise tilted one after another on scroll.

Add `?cards=tilt` or `?cards=curve` to the address to compare without changing the file. Phones always use the swipe carousel.

## Options bar (temporary)

`components/home/options-bar.tsx` puts a bar at the bottom of the page on computers for trying the open design choices on the live site (what is behind the cards, the sides, the yellow sign, speed, bend). When a choice is locked, its value moves into `CURVE_DEFAULTS` in `components/home/curved-cards.tsx` (or the styles) and its group leaves the bar; when nothing is open, `<OptionsBar />` comes out of `app/page.tsx`.

## Still to do before launch

- Fonts: Söhne Breit and Supreme LL are licensed for gethealo.com only; the licences must cover the Rolu domain.
- Log in has no address yet; every card and button goes to `https://tryrolu.com/intake`.
- `lib/legacy/home.js` is the old page script running as one block. It works, and is to be split into React components section by section.
- The card pictures in `public/assets/cards` are flat pictures of our glass cards. If a card's photo or colour changes, its picture has to be made again.
