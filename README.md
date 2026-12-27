# Tidy.

**Unofficial concept by Lakshay Jain.** Not affiliated with or endorsed by Shumee. Design proposal only: no checkout, no forms, no tracking. Official site: https://www.shumee.in/

Tidy for four seconds, then the toys are in charge. One long scroll.

Three.js, original geometry, shaders and sounds, no photos.

- `src/` is the source. `npm install && npm run build` writes `index.html` and `assets/` to the repo root, which GitHub Pages serves.
- `npm run bake` works out the falling blocks again. It needs `@dimforge/rapier3d-compat` unpacked in `.tmp/rap`.
- `tools/check-v2.py`, `tools/perf-v2.py` and `tools/sheet-v2.py` play it, time it and photograph it.
- Add `?still` for the plain version shown for reduced motion or no WebGL.

Contact: jlakshay05@gmail.com
