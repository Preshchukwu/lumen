# Video prompts: LUMEN GT (the white coupe in the hero photo)

The site is click-only now: **Explore inside** plays clip 1 once, a hotspot plays its room clip once, and "Back" plays them in reverse. So every clip must be one clean, self-contained move that ends on a held frame.

Settings for every clip: image-to-video, 16:9, 1080p, 5-8 s, no audio, single continuous shot, no cuts.
Use first-frame + last-frame if your tool supports it (Kling, Veo, Runway, Luma).

Paste this at the end of every prompt:
> Photorealistic automotive commercial, locked vehicle geometry, the car keeps exactly the same shape, no morphing, no extra vehicles, no people, no on-screen text, no logos or badges, consistent lighting, smooth cinematic camera movement, no camera shake.

## Clip 1: fly.mp4 (exterior to x-ray)
First frame: `assets/gt/exterior.jpg`. Last frame: `assets/gt/xray.png`.
> A white grand-tourer coupe faces the camera at golden-hour dusk, parked on dark gravel in front of two huge concrete bridge pillars, with a still lake and misty hills behind. The camera starts at the hero framing and pushes slowly forward and upward in an arc. As it moves, the white paint and glass turn transparent like glass, revealing an amber glowing V8 engine, a silver chassis with red brake calipers and a dark cabin. The dusk landscape fades into a deep dark teal void while the car rotates to a three-quarter high-angle view. The camera settles and holds on the transparent x-ray car, centered.

## Clip 2: room-engine.mp4
First frame: `assets/gt/xray.png`.
> From the held x-ray view, the camera glides toward the front of the transparent car and dips down onto the glowing amber V8 engine. Fine cyan energy lines run along the intake manifold and exhaust and a soft heat shimmer rises. The camera slowly arcs a few degrees around the engine and ends held on a tight close-up, shallow depth of field, dark teal background.

## Clip 3: room-chassis.mp4
First frame: `assets/gt/xray.png`.
> From the held x-ray view, the camera swoops down to a low side angle and travels along the car past the front wheel, over the brake disc with its red caliper, then along the silver chassis rail toward the rear axle. A thin line of light sweeps across the suspension arms. Ends held on a slightly tilted low close-up of the front wheel and brake.

## Clip 4: room-cabin.mp4
First frame: `assets/gt/xray.png`.
> From the held x-ray view, the camera rises and pushes forward through the windshield into the cabin. The glass effect solidifies into a real interior: a perforated black-leather steering wheel, analogue dials with a digital centre, a wide navigation screen and blue ambient light strips. Ends held on a centred driver's-eye view of the wheel and dashboard, soft light.

## Tips
- Generate each clip 3-4 times and keep the one where the car shape stays constant.
- If clip 1 won't morph to x-ray in one shot, split it: (a) push in on the dusk scene, (b) a dissolve from the hero last frame to the x-ray still. Join them with `ffmpeg` or in the tool's editor.
- Raw clips go in `public/gt/` named exactly as above, then run `node scripts/prepare-assets.mjs gt` (needs ffmpeg).

## LUMEN X (SUV)
Same four prompts. Swap in "black luxury SUV on a wet city road at blue hour, five seats, air suspension" and use `assets/suv/exterior.png` as the first frame.
