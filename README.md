# portfolio

Personal site, served by GitHub Pages at https://sittch.github.io/portfolio/.

Plain HTML/CSS/JS with no build step. Layout loosely follows the vCard-style portfolio
used at kimdaisyyr.github.io.

- `index.html`: all content (from the LinkedIn profile export).
- `assets/css/style.css`: styles. Colors are CSS variables at the top.
- `assets/js/script.js`: contact panel toggle and tab switching (tabs work as `#about`, `#projects`, `#writing`).
- `assets/images/`: avatar and project images.

Preview locally: `python3 -m http.server` and open http://localhost:8000.
