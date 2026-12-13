[![Website](https://img.shields.io/website?url=https%3A//thesubroot.com)](https://thesubroot.com)
[![GitHub License](https://img.shields.io/github/license/thesubr00t/thesubr00t.github.io)](https://github.com/thesubr00t/thesubr00t.github.io/blob/main/LICENSE)
[![GitHub repo size](https://img.shields.io/github/repo-size/thesubr00t/thesubr00t.github.io)](#)

The code behind my personal website.

---

## Files

The site is built with [Jekyll](https://jekyllrb.com) 4 and deployed to GitHub Pages by [a GitHub Actions workflow](.github/workflows/pages.yml) on every push to `main`.

- [`index.html`](index.html): the home page's content, with its title and description at the top
- [`404.html`](404.html): the "page not found" page, which GitHub Pages shows for any missing URL
- [`_layouts/default.html`](_layouts/default.html): what every page shares: the `<head>`, the header, the footer and the analytics script
- [`_includes/`](_includes/): pieces some pages use: the "Say hello." block and the structured data for search engines
- [`_config.yml`](_config.yml): the site's settings
- [`_sass/`](_sass/): the styles, one file per part of the site
- [`assets/`](assets/): everything the pages load
  - [`css/main.scss`](assets/css/main.scss): the stylesheet, built by Jekyll from the parts in [`_sass/`](_sass/)
  - [`js/headline.js`](assets/js/headline.js): the headline that strikes out words when you tap "simple"
  - [`fonts/`](assets/fonts/): the two self-hosted fonts and their licences
  - [`icons/`](assets/icons/): the favicons
  - `og-image.png`: the link preview image

`sitemap.xml` is generated at build time by the `jekyll-sitemap` plugin.

## Run locally

You need Ruby (the version is in [`.ruby-version`](.ruby-version)). Then:

```sh
bundle install
bundle exec jekyll serve
```

Then visit http://localhost:4000. The site rebuilds when you save a file.

## Licence

The code is under the [MIT licence](LICENSE), so feel free to reuse it.

The text and images are © Oussama Issaoui, all rights reserved. That covers the page's wording, `assets/og-image.png` and the icons. Please replace them with your own if you reuse the code.

The fonts have their own licence, below.

## Fonts

The fonts in [`assets/fonts/`](assets/fonts/) are not covered by the MIT licence. They are under the SIL Open Font License 1.1:

- Bricolage Grotesque, © The Bricolage Grotesque Project Authors ([licence](assets/fonts/bricolage-grotesque-OFL.txt))
- Fira Code, © The Fira Code Project Authors ([licence](assets/fonts/fira-code-OFL.txt))
