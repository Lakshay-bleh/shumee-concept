# Go on, open it

**Unofficial concept by Lakshay Jain.** Not affiliated with or endorsed by Shumee. Design proposal only: no checkout, no forms, no tracking. Official site: https://www.shumee.in/

A wooden busy board. Seven latches, one per age group: pull the door, push the beads, slide the bolt, turn the gears, fit the shapes, pull the cord, match the drums. Each opens a toy you can play with, and a link to that age on the real shop. In a hurry? Tap an age on the ruler and the board opens itself.

Three.js, original geometry, shaders and sounds, no photos. Type: Bagel Fat One and Baloo 2 (SIL Open Font License 1.1).

- `src/` is the source. `npm install && npm run build` writes `index.html` and `assets/` to the repo root, which GitHub Pages serves.
- `tools/play.py` plays every latch and toy with a real mouse or finger; `tools/check.py` checks the plain version, load size and frame times.
- Add `?still` for the plain version shown for reduced motion or no WebGL.

Contact: jlakshay05@gmail.com
