# Jashn Lawns media

All site media lives in assets/jashn. Edit assets-config.js to change the video, poster, or gallery entries.

## Homepage

- entrance.mp4 is a muted 696 × 466 H.264 loop derived from the supplied screen recording. It uses the clean portion after 10.5 seconds with a short crossfade. Keep the focus near the centre for portrait displays.
- entrance.jpg is the opening frame. It stays visible while loading, if playback fails or if reduced motion is enabled.
- hall.png is the 4:3 venue feature. Edit the venues, celebrate and gallery lists in config-extra.js to change the homepage selections.

## Photos

Each photo entry takes the PNG filename without its extension, pixel width, pixel height, category, caption, alt text, saturation, brightness and contrast. The final three factors default visually to neutral at 1. They are applied in CSS, preserving the files. To switch formats change the photo helper to use the new extension.

Add new photo keys to the relevant catalogue group in config-extra.js. Keep the natural dimensions accurate to reserve space. For best results replace the 141 and 200 pixel thumbnails with full-resolution originals of the same scenes. Check faces, signs and flowers in the viewer and on mobile.

The site serves static files directly. Use wrangler deploy --dry-run to validate packaging without publishing.