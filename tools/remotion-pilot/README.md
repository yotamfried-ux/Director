# Marketing render pilot (preview only)
This isolated tool renders a Tori Hebrew reel from three existing, known demo screenshots. Their digests are pinned and identifying demo details are cropped before rendering. The soundtrack is synthesized locally and uses no external music. An English text-only fixture checks layout but is not product copy. This does not upload assets, use production credentials, or publish anything.

Run the manifest tests with `npm ci && npm test`. Then create local dirs `out public/media`, provide the Noto Sans Hebrew Bold and DejaVu Sans Bold fonts in `public/media`, run `python audio-and-media.py`, `npm run render`, and `python check_output.py`. The CI environment has no access to publishing credentials and does not upload previews as artifacts.
