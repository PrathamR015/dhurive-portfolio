# Pinned: The Issue

An interactive portfolio for **Dhruvie Khanna**, writer, director, poet and performer, built as a Pinterest-style moodboard inside a fashion-magazine frame.

Visitors open a magazine cover ("Issue 01: The Storyteller"), then land on a pinboard of polaroids, film stills, render prints, torn poems, ticket stubs and stickers. Every object can be dragged, and clicking one opens it as a magazine-style feature spread.

Built with **React**, **Vite** and **Framer Motion**.

## Features

- **Magazine cover:** the masthead slides in letter by letter, the cover lines lean toward the cursor, and the cover lifts away like a page to reveal the board.
- **Draggable pinboard:** objects drop in one by one, can be dragged and lifted, and wiggle on hover. A hand-drawn arrow points to where to start.
- **"I'm hiring a…" role switcher:** choose Social Media Manager, Scriptwriter, Video Editor or Animator. The matching work gathers in the centre, and the choice is kept in the URL (`?role=editor`), so you can share a link for one role.
- **Filters:** All, Film, 3D, Writing, Social, Stage and Skills.
- **Tidy Up / Mess It Up:** snaps the board into a clean magazine grid with numbered stories, section headings, pull quotes and big numbers.
- **Feature spreads:** each project opens at `/work/:slug`. There are layouts for films, 3D renders (with a process slider), scripts, social media and poems.
- **Pages:** Editor's Letter (About), Credits (Experience), a postcard contact form with a wax-seal send, and a footer with rolling credits.
- **Mobile layout:** on small screens the board becomes swipeable rows, one per category.

## Getting started

Requires [Node.js](https://nodejs.org/) 18 or newer.

```bash
npm install
npm run dev
```

Then open the URL printed in the terminal (usually http://localhost:5173).

| Command           | What it does                              |
| ----------------- | ----------------------------------------- |
| `npm run dev`     | Start the development server              |
| `npm run build`   | Build for production into `dist/`         |
| `npm run preview` | Serve the production build locally        |

> The cover shows once per browser session. Open a new tab or a private window to see it again.

## Editing content

All content lives in one file: **`src/data/content.js`**. You don't need to touch any components to update the site.

- `person`: name, tagline, location, education, and the portrait (`portrait: '/images/portrait.jpg'`).
- `links`: email, Instagram, LinkedIn, YouTube and the poetry blog.
- `cv`: one PDF per role. Put the files in `public/cv/` and point each role at its PDF.
- `roles`, `filters`, `sections`: the role switcher, the filter tabs and the editorial sections.
- `items`: every board object, with its spread text and its position on the board (`board: { x, y, rotate, w, h }`, on a 1280-pixel-wide design canvas).
- `skills`, `languages`, `experience`, `currently`: About, Credits and the skills stickers.

Images and PDFs go in `public/`, and are served from the site root (for example, `public/images/me.jpg` → `/images/me.jpg`).

## Contact form

The postcard form needs no backend. It posts straight from the browser to [Web3Forms](https://web3forms.com/), which emails each postcard to the inbox the access key was created for.

1. Create an access key at [web3forms.com](https://web3forms.com/). Enter the email that should receive postcards.
2. Add it as an environment variable:

   ```bash
   # .env (git-ignored; copy .env.example to start)
   VITE_WEB3FORMS_KEY=your-access-key
   ```

3. Restart `npm run dev`, because Vite reads env files only when it starts.

The access key is safe to ship in frontend code: it only identifies the destination inbox. A hidden honeypot field filters out simple spam bots. If no key is set, the form falls back to opening the visitor's email app with the message already filled in.

## Deploying to Vercel

1. Push this repository to GitHub.
2. Import it in [Vercel](https://vercel.com/new). It detects Vite automatically (build command `npm run build`, output folder `dist`).
3. Add `VITE_WEB3FORMS_KEY` under **Project → Settings → Environment Variables**, then redeploy. The value is baked into the site when it builds.

Deep links like `/work/kirby-car` or `/about` are client-side routes. The included `vercel.json` sends them to `index.html`, so refreshing or sharing them works on Vercel.

## Project structure

```
src/
  data/content.js          # all content (single source of truth)
  context/BoardContext.jsx # role, filter, mode, drag positions, cover state
  components/
    cover/                 # magazine cover
    board/                 # pinboard, board objects, editorial grid, layout
    spread/                # feature spreads, YouTube embed
    pages/                 # About, Credits, Contact, Footer
    ui/                    # top bar, cursor, icons, shared bits
  styles/                  # design tokens and section styles
public/
  cv/                      # CV PDFs
```

## Design

| Role       | Colour        | Hex       |
| ---------- | ------------- | --------- |
| Background | Warm oat      | `#F6EFE7` |
| Primary    | Blush pink    | `#F4C6CF` |
| Deep       | Dusty rose    | `#D98FA0` |
| Sticker 1  | Lilac mist    | `#D9CFEA` |
| Sticker 2  | Butter yellow | `#F7E7A9` |
| Accent     | Cherry        | `#B8284F` |
| Text       | Espresso ink  | `#2B2024` |
| Paper      | Warm white    | `#FFFDF9` |

Typefaces: **Playfair Display** (headlines), **DM Sans** (body), **Caveat** (handwritten notes) and **Special Elite** (script pages).

## Credits

Design and content © 2026 Dhruvie Khanna. Videos are hosted on YouTube.
