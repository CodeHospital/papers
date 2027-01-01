# Landing page: Surrogate ranking, not fewer simulations

Static landing page for the manuscript `Paper1_Manuscript.docx`, in Farsi (default) and English. It has no build step and no dependencies.

## Run locally

```sh
cd public
python3 -m http.server 8080
```

Open http://localhost:8080. Python's server does not show `404.html` for unknown addresses. Open `/404.html` directly to see it.

## Files

- `public/index.html`: Farsi page, the default at `/`
- `public/en/index.html`: English page at `/en/`
- `public/styles.css`, `public/script.js`: design, hero schematic, figure viewer, copy button
- `public/404.html`: animated error page, self-contained
- `public/llms.txt`, `public/robots.txt`: files for language models and search engines
- `public/figures/`: figures 1 to 8 from the manuscript, as WebP
- `public/share-fa.png`, `public/share-en.png`: preview images for shared links
- `public/fonts/`: Vazirmatn, Archivo and STIX Two Text, all under the SIL Open Font License

## Publish on GitHub Pages

Get approval from all authors first, and check the journal's preprint policy. The page is public as soon as it is published.

1. Create a GitHub repository. With a free plan it must be public.
2. In the repository, open Settings > Pages and set Source to "GitHub Actions".
3. Push this folder to the `main` branch. `.gitignore` keeps the manuscript (`*.docx`) out of the repository.

The workflow `.github/workflows/pages.yml` publishes the site after every push to `main`. It gets the address from GitHub, also for a custom domain. `scripts/prepare_site.sh` then adds the canonical link, the share image address, the 404 links and the sitemap.

To check the published version locally, choose a new output folder:

```sh
scripts/prepare_site.sh http://localhost:8080 _site
```

On an address such as `owner.github.io/repository/`, search engines do not read `robots.txt`. Submit `sitemap.xml` in Google Search Console, or use a custom domain.

## Visit messages through relay

Each time a page opens, the browser loads an image from `relay.codehospital.com/callback/<token>/`. The message is "Surrogate ranking paper opened (fa)" or "(en)", with the website that the visitor came from.

The token is set as `RELAY_CALLBACK_TOKEN` in `.github/workflows/pages.yml`. It is not a secret, because visitors can see it in the published page. To change it, edit that line and push. Only the published site sends messages; a local copy does not.

Browsers that send Do Not Track or Global Privacy Control, and visitors who block the request, are not counted. The footer of both pages describes the visit count.

## After acceptance

Update the status, journal reference, DOI, BibTeX entry and Zenodo link in both HTML pages and in `llms.txt`. Add `citation_publication_date`, `citation_journal_title` and `citation_doi` so that Google Scholar can index the page.

The numbers on the page come from the manuscript. If the manuscript changes, check both HTML pages and `llms.txt`. Change both languages together.
