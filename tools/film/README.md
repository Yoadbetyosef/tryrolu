# The products film

`public/assets/vid/rolu-products.mp4` is rendered from `scene.html` (three.js): three shots cut together and looped —
tablets drifting, the two injector pens crossed and turning, the vial making a turn. Colours and marks are the site's own.

To render again:

```bash
mkdir film && cd film && npm init -y && npm i three
cp ../tools/film/* .
python3 -m http.server 8765 &
python3 render.py            # needs Python with playwright + Pillow; writes frames/0000.png …
ffmpeg -framerate 30 -i frames/%04d.png -c:v libx264 -pix_fmt yuv420p -crf 20 -movflags +faststart rolu-products.mp4
```

Each shot is a block in `scene.html` (`shots.push({...})`): what is in it and how it moves over the shot.
