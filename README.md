# dodd.zone

Static site for [Dōdd](https://github.com/Dodd-Zone/dodd), an open-source local workspace for AI-assisted work. GitHub Pages serves the repository root.

| Path | Purpose |
| --- | --- |
| `index.html` | Home page, with an interactive workflow and a static outline |
| `docs/index.html` | User guide |
| `download/index.html` | Source installation and the planned CLI |
| `404.html` | Missing-page response |
| `workflow-stages.js`, `workflow-graph.js`, `workflow.js` | Local walkthrough data, diagram and playback |
| `install.js` | Copy buttons for installation commands |
| `styles.css`, `fonts/` | Carbon styles and self-hosted fonts |
| `favicon.svg`, `og.png` | Icon and share card |

The site uses HTML, CSS and plain JavaScript. It makes no third-party requests on load, sets no cookies and uses no analytics. The workflow outline is available with JavaScript disabled. The short release example and lesson are anonymized.

## Preview locally

Serve the folder over HTTP because asset paths start at the site root.

```bash
python -m http.server 8000
```

Then open <http://localhost:8000/>. Try the walkthrough with keyboard controls and reduced motion enabled. When updating the workflow copy, keep the static outline and the interactive stages in sync.

## Contributing

Product questions and bugs belong in the [core repository](https://github.com/Dodd-Zone/dodd). Read the [contributing guide](https://github.com/Dodd-Zone/.github/blob/main/CONTRIBUTING.md).

## License

See [LICENSE](LICENSE) for the MIT license. The self-hosted typefaces in `fonts/` use their accompanying SIL Open Font License texts.
