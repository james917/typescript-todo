# Typescript-todo

From the Typescript-todo folder, run the included build locally with Python 3.

    `python3 -m http.server 8000 --bind 127.0.0.1 --directory dist`

Open `http://127.0.0.1:8000` in your browser. Press Ctrl+C to stop the server.

## Development

With Node.js and npm installed, run `npm ci` once. Edit app.ts and run `npm run build` to regenerate dist/app.js. Edit the HTML, CSS and SVG directly in dist. Keep that directory when rebuilding.

Tasks are saved locally in each browser for each site address. Your private hosted list is separate from this local copy.
