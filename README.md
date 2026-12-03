# HTML Basics

A redesigned, static learning reference for HTML fundamentals and browser APIs.

## Project structure

```text
html-basics/
├── index.html                 # Redirects to Modern
├── modern/
│   ├── index.html
│   ├── assets/
│   │   ├── css/app.css
│   │   └── js/app.js
│   └── content/
│       ├── catalog.json
│       └── chapters.md
├── README.md
└── bs.bat
```

## Original and Modern

- **Modern** is the application developed in this branch. Its interface supports English and Indonesian.
- **Original** remains on the `master` branch and is accessed only through its published GitHub Pages website.
- The Original link in Modern points directly to https://learning-zone.github.io/html-basics/ and opens in a new browser tab. No Original source files, assets, styles, scripts, or Jekyll configuration are included in this branch.

## Run locally

Install BrowserSync once:

```bash
npm install -g browser-sync
```

Then run `bs.bat` on Windows, or:

```bash
browser-sync start --server --startPath "modern/" --files "**/*.html, **/*.css, **/*.js, **/*.json, **/*.md"
```

The root page redirects to Modern. BrowserSync serves the static files directly; Jekyll and the Cayman theme are not required.

## Development boundary

Keep all Modern application code, styles, scripts, and content under `modern/`. Do not copy or modify Original files in this branch. The only connection between the two versions is the external Original link.

## Modern dependencies

Modern uses Marked and DOMPurify from jsDelivr. An internet connection is required unless these libraries are later stored locally.
