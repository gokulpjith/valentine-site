# 💖 Valentine 3D — a story-driven valentine site (v2)

A rebuild of the original `valentine-site`, now with real **3D structures** and
**cinematic page transitions**. Built with **React 19 + Vite + plain CSS** and a
tiny hand-written canvas 3D engine. **No 3D library is required**, so the bundle stays small and fast.

The story is the same five screens as before (Welcome → The Question → The Reveal → Video → Finale).
The whole thing is a single-page app. It is deployable to Vercel as-is.

---

## ✨ What's new

### 3D structures
| Element | Where | How it's built |
|---|---|---|
| **Particle heart** — ~2,400 glowing points sampled on a puffy heart volume. It sways, beats, and follows your pointer. | Welcome + Finale | `components/HeartCanvas.jsx` — custom 3D rotation + perspective projection on a `<canvas>` |
| **Photo cube** — a rotating cube with your two photos and glowing symbols on its faces | The Reveal | `components/PhotoCube.jsx` — CSS `transform-style: preserve-3d` |
| **Gyroscope** — three gold rings spinning on different axes around 🧪 | The Question | `components/Gyroscope.jsx` — CSS 3D keyframes |
| **Tilting glass card** — every card tilts toward your cursor, has a moving glare, and its contents float in front of the glass | All screens | `components/TiltCard.jsx` |
| **3D petals** — each petal has its own depth and tumbles on all axes | Background | `components/Petals.jsx` |
| **Parallax glow orbs** — soft colour blobs that drift with the pointer | Background | CSS variables `--mx` / `--my` set in `App.jsx` |

### Page transitions (View Transitions API)
Each screen change plays a different 3D transition, picked in `src/content.js`:

| Transition | Looks like | Used for |
|---|---|---|
| `cube` | the page swings around a 3D corner | Welcome → Question |
| `iris` | the next page blooms out of the button you clicked | Question → Reveal, Video → Finale |
| `flip` | the page turns edge-on, then the next unfolds | Reveal → Video |
| `tunnel` | you fly through the old page into the new one | spare (use it anywhere) |

Falls back to an instant swap with a soft 3D "rise-in" animation in browsers without
`document.startViewTransition` (older Firefox), and when the user has
**reduced motion** turned on.

### Smaller upgrades
- Staggered 3D entrance animation for the text on every screen
- Mute/unmute music button (top-right)
- Story text moved to `src/content.js`, so you can change the words without touching the UI
- Old bug fixed: blast particles now get unique ids (no more key collisions)
- Heart canvas pauses when the tab is hidden and respects `prefers-reduced-motion`

---

## 🚀 Getting started

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
npm run preview    # serve the production build
npm run lint       # oxlint
```

Requires Node 20+ (tested with Node 22).

## 🗂 Project structure

```
valentine-3d/
├── index.html
├── package.json
├── vite.config.js
├── vercel.json
├── public/                  # photos, video, music (same assets as v1)
│   ├── maomao.jpg
│   ├── jinshi-maomao.jpg
│   ├── video.mp4
│   └── bg-music.mp3
├── server/                  # optional Express stub from v1 (not used by the UI)
└── src/
    ├── main.jsx
    ├── App.jsx              # screens, state, click effects
    ├── content.js           # dodge-button phrases + transition per screen
    ├── index.css            # theme, 3D scenes, page transitions
    ├── hooks/
    │   └── usePhase.js      # phase state + View Transition wrapper
    └── components/
        ├── HeartCanvas.jsx
        ├── PhotoCube.jsx
        ├── Gyroscope.jsx
        ├── TiltCard.jsx
        └── Petals.jsx
```

## 🎛 Customising

- **Change the transition for a screen:** edit `PHASES` in `src/content.js`
  (`cube`, `iris`, `flip`, `tunnel`).
- **Add a new transition:** add an `html[data-vt='name']::view-transition-old/new(root)`
  rule and keyframes at the bottom of `index.css`, then use `name` in `PHASES`.
- **Heart look:** colours (`COLORS`), point count (`COUNT`), sway amount and size are at the top of `HeartCanvas.jsx`.
- **Cube photos:** edit the `FACES` array in `PhotoCube.jsx`.
- **Colours:** CSS variables at the top of `index.css` (`--imperial-gold`, `--night-plum`, ...).
- **Names and text:** the screen copy is in `App.jsx`. The dodge-button phrases are in `content.js`.

## 🌐 Browser support

| Feature | Chrome / Edge / Safari 18+ | Firefox |
|---|---|---|
| CSS 3D (cube, gyroscope, tilt, petals) | ✅ | ✅ |
| Canvas 3D heart | ✅ | ✅ |
| View Transitions (cube/iris/flip/tunnel) | ✅ | falls back to the soft 3D rise-in |

## ☁️ Deploying

Push to GitHub and import into Vercel,
or run `npm run build` and upload `dist/` to any static host.

## 📝 Notes

- Browsers block autoplay audio, so the music starts on the first "Let's Go ✨" click.
- `public/jinshi-maomao.jpg` is ~2.7 MB and `bg-music.mp3` ~5 MB; compressing them will speed up first load.

## 📄 License

See `LICENSE`.
