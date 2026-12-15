# dodd.zone

The source of [dodd.zone](https://dodd.zone), the home page of [Dodd](https://github.com/Dodd-Zone/dodd), an open-source local workspace for AI-assisted work.

It is a static site: plain HTML and CSS, no JavaScript, no build step and no framework. GitHub Pages serves this repository's root as it is (`CNAME` sets the domain, `.nojekyll` turns off Jekyll).

| Path | What it is |
| --- | --- |
| `index.html` | The page |
| `404.html` | The page GitHub Pages shows for an unknown address |
| `styles.css` | All the styles (the dashboard's dark "Carbon" colours) |
| `img/` | Dashboard screenshots as AVIF and WebP at two widths, with a JPEG fallback |
| `fonts/` | Space Grotesk, Inter and JetBrains Mono, self-hosted, with their SIL Open Font License texts |
| `og.png` | The preview image for links shared on social sites |

The site loads nothing from other domains and sets no cookies. There are no analytics.

## Screenshots

The screenshots show the Dodd v0.60.0 dashboard running on **fictional sample data** (sample projects ORBIT, ATLAS and LEDGER, a made-up owner and made-up tasks). No real workspace, person or machine appears in them.

## Preview locally

Asset paths start at the domain root (`/styles.css`, `/img/...`), so serve the folder over HTTP rather than opening the file directly. Any static server works, for example:

```bash
python -m http.server 8000
# or
npx serve .
```

Then open <http://localhost:8000/>.

## Contributing

Changes to the text or the screenshots are welcome as pull requests. Product questions and bugs belong in the [core repository](https://github.com/Dodd-Zone/dodd). Read the [contributing guide](https://github.com/Dodd-Zone/.github/blob/main/CONTRIBUTING.md) first.

## License

MIT, see [LICENSE](LICENSE). The fonts in `fonts/` are under the SIL Open Font License 1.1 (the `OFL-*.txt` files beside them).
