# HTML Basics — Modern

A standalone, static redesign of the HTML learning reference.

## Project structure

```text
html-basics/
├── index.html
├── assets/
│   ├── css/app.css
│   └── js/app.js
├── content/
│   ├── catalog.json
│   └── chapters.md
├── README.md
└── bs.bat
```

## Original source

The Original version is maintained in the upstream fork:
https://learning-zone.github.io/html-basics/

The Original link in this application opens that source directly in a new tab. No Original source files, assets, styles, scripts, or build output are copied into this branch.

## Run locally

Install BrowserSync once:

```bash
npm install -g browser-sync
```

Run `bs.bat` on Windows, or:

```bash
browser-sync start --server --startPath "/" --files "**/*.html, **/*.css, **/*.js, **/*.json, **/*.md"
```

This is a static application. Jekyll is not required.

## Dependencies

Marked and DOMPurify are loaded from jsDelivr. An internet connection is required unless these libraries are later stored locally.
