# HTML Basics

A responsive, browser-based learning reference for HTML fundamentals and related web technologies.

This redesign presents the original learning material in a structured reading interface with chapter navigation, search, reading modes, and theme controls.

## Features

- **26 learning chapters** discovered from the source document.
- **Chapter navigation** with previous and next controls.
- **Search** across the chapter list.
- **Modern and Original reading modes** for different reading preferences.
- **Light and dark themes**.
- **English source content** with an interface prepared for localization.
- **Supplementary references** for HTML tags, events, and MCQ material.

## Run locally

The project is a static website. No build step is required.

1. Clone the repository and switch to the `redesign` branch.
2. Serve the project directory through a local HTTP server.
3. Open the local address shown by your server.

For live reload with BrowserSync:

```bash
browser-sync start --server --files "index.html, assets/css/*.css, assets/js/*.js, content/**/*.json, content/**/*.md"
```

If BrowserSync is not installed:

```bash
npm install -g browser-sync
```

> Do not open `index.html` directly with the `file://` protocol. The application loads its content using `fetch()`, which requires an HTTP server.

## Project structure

```text
.
├── index.html
├── README.md
├── content/
│   ├── catalog.json
│   └── chapters.md
├── assets/
│   ├── css/
│   │   └── app.css
│   ├── js/
│   │   └── app.js
│   ├── files/
│   ├── images/
│   └── lib/
├── html5-tags.md
├── html5-events.md
└── html-mcq.md
```

## Content source

The original learning material is preserved in **[`content/chapters.md`](content/chapters.md)**. The application reads this file and detects numbered chapter headings from its Markdown structure.

Keep the original material in that file. The root `README.md` is project documentation and is not used as the application's chapter source.

Supplementary reference files remain separate:

- [HTML5 Tags](html5-tags.md)
- [HTML5 Events](html5-events.md)
- [HTML MCQ](html-mcq.md)

## Reading modes and language

The **Modern** mode uses the redesigned reading layout. The **Original** mode provides a more source-like reading presentation while retaining the current reader interface.

The source material is currently in English. The interface supports language selection, but an Indonesian translation of the learning content must be provided separately before it can be displayed in Indonesian.

## Dependencies

Markdown rendering and HTML sanitization use browser libraries loaded from jsDelivr:

- [Marked](https://github.com/markedjs/marked)
- [DOMPurify](https://github.com/cure53/DOMPurify)

An internet connection is required for these CDN dependencies unless local copies are configured.

## Development

Work on the `redesign` branch. Test changes locally with BrowserSync before considering deployment.

The original project material and supporting reference files should remain intact unless a content change is intentional.
