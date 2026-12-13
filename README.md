[![Website](https://img.shields.io/website?url=https%3A//thesubroot.com)](https://thesubroot.com)
[![GitHub License](https://img.shields.io/github/license/thesubr00t/thesubr00t.github.io)](https://github.com/thesubr00t/thesubr00t.github.io/blob/main/LICENSE)
[![GitHub repo size](https://img.shields.io/github/repo-size/thesubr00t/thesubr00t.github.io)](#)

The code behind my personal website.

---

## Files

- [`index.html`](index.html): the page's content and metadata
- [`404.html`](404.html): the "page not found" page, which GitHub Pages shows for any missing URL
- [`assets/`](assets/): everything the page loads
  - [`style.css`](assets/style.css): all the styles, including the font declarations
  - [`script.js`](assets/script.js): the headline that strikes out words when you tap "simple"
  - [`fonts/`](assets/fonts/): the two self-hosted fonts and their licences
  - [`icons/`](assets/icons/): the favicons
  - `og-image.png`: the link preview image

There is nothing to install or build.

## Run locally

The page uses paths that start with `/`, so open it through a local server rather than as a file:

```sh
python3 -m http.server
```

Then visit http://localhost:8000.

## Licence

The code is under the [MIT licence](LICENSE), so feel free to reuse it.

The text and images are © Oussama Issaoui, all rights reserved. That covers the page's wording, `assets/og-image.png` and the icons. Please replace them with your own if you reuse the code.

The fonts have their own licence, below.

## Fonts

The fonts in [`assets/fonts/`](assets/fonts/) are not covered by the MIT licence. They are under the SIL Open Font License 1.1:

- Bricolage Grotesque, © The Bricolage Grotesque Project Authors ([licence](assets/fonts/bricolage-grotesque-OFL.txt))
- Fira Code, © The Fira Code Project Authors ([licence](assets/fonts/fira-code-OFL.txt))
