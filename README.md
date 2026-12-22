# Ranmika Kalhan — Christmas Edition 2026 (Cassette update)

Plain HTML, CSS and vanilla JavaScript. No React, TypeScript, package installation or build step.
Serve this folder with any static web host (including GitHub Pages). For a local preview run `python3 -m http.server 8000`, then open http://localhost:8000. Do not open index.html as a file URL: JavaScript modules need a web server.

## Add your licensed music
Open music-config.js. Set `source` to your audio file's relative path, e.g. `audio/christmas-track.mp3`, and place your licensed file there. Set `title` and `artist` to your track's real details. The source is empty on purpose: no commercial or sample audio is included. Keep the file on the same website for the reacting audio visualizer.

Visitors open the cassette and press Play. It never autoplays. Pause resumes at the same position; volume and mute controls are included, and mute preference is saved. Internal Home, Blog and article links preserve uninterrupted playback by swapping HTML content, leaving the audio element attached. External destinations, refreshes and manually opening another URL are full page loads and do not preserve audio playback. Turning Christmas mode off pauses the music and hides seasonal additions; turning it on does not automatically restart music.

Seasonal CSS is consolidated into styles.css, and snow, Santa and cassette behavior into ui.js. music-config.js is the small easy-to-replace audio configuration. Original filenames and .html URLs are preserved. Profile image is untouched. Images and Lucide icons use the original external URLs and require internet.

Keyboard: Tab to the cassette, Enter to open, Escape to close. Reduced motion stops decorative animation; Christmas mode turns seasonal decoration off. Light mode uses subtle red/green snowfall for visibility.
