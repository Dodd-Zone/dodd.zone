# dodd.zone

Static site for [Dodd](https://github.com/Dodd-Zone/dodd), an open-source local workspace for AI-assisted work. GitHub Pages serves the repository root.

| Path | Purpose |
| --- | --- |
| `index.html`, `landing.css`, `home.js` | Home page, its styles and its moving examples |
| `tour/` | The tour: every part of the dashboard with real screens and how it works |
| `docs/` | Visual examples, side navigation, diagram code and links to GitHub reference docs |
| `download/` | Setup page and its styles |
| `changelog/` | Release list with a chart and filters, and one page per release: what to do, what changed, links to the full notes |
| `404.html` | Missing-page response |
| `install.js` | Copy buttons for installation commands |
| `image-dialog.js` | Full-size image dialog |
| `components/workspace-files.*` | Reusable workspace file tree (MIT, see its header) |
| `components/sequence.js` | Plays a scene step by step while it is on screen |
| `components/growth.js` | Curves that grow day by day, in a loop |
| `docs/diagrams.js`, `docs/gallery.css` | Docs diagrams and gallery |
| `changelog/filters.js` | Changelog topic filters |
| `img/tour/` | Screens of version 0.66.3 with made-up projects, for computer and phone |
| `video/` | The two videos and their still pictures. They load only after a click on Play |
| `img/marks/` | Tool marks (marks belong to their owners and appear only to name supported tools) |
| `styles.css`, `fonts/` | Carbon styles and self-hosted fonts |
| `favicon.svg`, `og.png` | Icon and share card |

The site uses HTML, CSS and plain JavaScript. It makes no third-party requests on load, sets no cookies and uses no analytics. Every page stays complete with JavaScript disabled and with reduced motion: the pages hold the finished picture, and the scripts only play it.

## Preview locally

Serve the folder over HTTP because asset paths start at the site root.

```bash
python -m http.server 8000
```

Then open <http://localhost:8000/>. Check the pages with reduced motion enabled and at phone width.

## Check before a merge

```bash
node .github/site-check.mjs
```

Every pull request runs it. It is red when `CNAME` is wrong, a link or anchor of the site leads nowhere, a file is empty, a page isn't whole, a page loads something from another host, a picture carries text, or a command that visitors copy is not on the list in that file. A new command goes on the list in the same pull request.

## Contributing

Product questions and bugs belong in the [core repository](https://github.com/Dodd-Zone/dodd). Read the [contributing guide](https://github.com/Dodd-Zone/.github/blob/main/CONTRIBUTING.md).

## License

See [LICENSE](LICENSE) for the MIT license. The self-hosted typefaces in `fonts/` use their accompanying SIL Open Font License texts.
