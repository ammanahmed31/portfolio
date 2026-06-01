# Amman Ahmed — Portfolio

A fast, single-page portfolio for **Amman Ahmed**, Senior Mobile App Developer & Flutter specialist.

Editorial typography (Playfair Display) on a near-black canvas with bright-yellow sticky-note
accents — built as a zero-dependency static site, inspired by the motion language of high-end
studio sites like [wibify.agency](https://wibify.agency/en).

## Highlights

- **No build step.** Plain HTML / CSS / vanilla JS — open it, deploy it anywhere.
- **Signature motion**
  - Custom dot-and-ring cursor with `View` / link hover states
  - Loading intro with a count-up percentage
  - Cursor-following case preview on the Work list
  - Masked headline reveals (clip-wipe up, line by line)
  - Magnetic CTA buttons, count-up stats, scroll-progress bar
  - Drifting film-grain + parallax glow on the hero, infinite skills marquee
- **Sections:** Hero · Selected Work · Services · Process · About · Reviews · Contact
- **Responsive** down to small phones, with a full-screen mobile menu.
- **Accessible:** respects `prefers-reduced-motion`, semantic landmarks, keyboard-friendly anchors.

## Structure

```
portfolio-code/
├── index.html        # markup + content
├── css/styles.css    # design system + all section styles
├── js/main.js        # all interactions
└── README.md
```

## Run locally

It's a static site — any of these works:

```bash
# Python
python3 -m http.server 8000

# Node
npx serve .
```

Then open <http://localhost:8000>. (Opening `index.html` directly works too, though a local
server is recommended so the fonts and module paths resolve cleanly.)

## Deploy

Drop the folder on any static host — **GitHub Pages, Netlify, Vercel, Cloudflare Pages**. No
configuration required; `index.html` is the entry point.

## Customize

| What | Where |
| --- | --- |
| Colors / fonts / spacing | CSS custom properties at the top of `css/styles.css` (`:root`) |
| Projects | The `.project` cards in `index.html` (`data-name`, `data-tag`, `data-art` drive the hover preview) |
| Stats / copy | Inline in `index.html` (`data-count` + `data-suffix` drive the count-up) |
| Links (CV, email, social) | Search `index.html` for `ammanahmed3016@gmail.com`, `linkedin`, `github` |

### Still to wire up

- **Download CV** and the **project rows** currently link to `#contact` as placeholders — drop in
  a real CV URL and live project/store links.
- The Work hover previews use generated gradient art; swap in real app screenshots by replacing
  the `.wp-art` background (or pointing it at image files) in `css/styles.css`.

---

© 2026 Amman Ahmed.
