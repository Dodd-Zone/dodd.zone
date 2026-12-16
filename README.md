# dodd.zone

Static site for [Dōdd](https://github.com/Dodd-Zone/dodd), an open-source local workspace for AI-assisted work. GitHub Pages serves the repository root.

| Path | Purpose |
| --- | --- |
| `index.html` | Home page, with a looping workflow and a static outline |
| `docs/` | Visual examples, diagram code and links to GitHub reference docs |
| `download/index.html` | CLI setup and source installation |
| `changelog/` | Filterable release timeline, individual release pages and links to the full notes |
| `404.html` | Missing-page response |
| `workflow-graph.js` | Workflow diagram and ambient motion |
| `install.js` | Copy buttons for installation commands |
| `styles.css`, `fonts/` | Carbon styles and self-hosted fonts |
| `favicon.svg`, `og.png` | Icon and share card |

The site uses HTML, CSS and plain JavaScript. It makes no third-party requests on load, sets no cookies and uses no analytics. The workflow and examples have text outlines that work with JavaScript disabled. The release example and lesson are anonymized.

## Preview locally

Serve the folder over HTTP because asset paths start at the site root.

```bash
python -m http.server 8000
```

Then open <http://localhost:8000/>. Check the diagram with reduced motion enabled. Keep its labels and the written outline in sync.

## Contributing

Product questions and bugs belong in the [core repository](https://github.com/Dodd-Zone/dodd). Read the [contributing guide](https://github.com/Dodd-Zone/.github/blob/main/CONTRIBUTING.md).

## License

See [LICENSE](LICENSE) for the MIT license. The self-hosted typefaces in `fonts/` use their accompanying SIL Open Font License texts.
