# Landing page: Surrogate ranking, not fewer simulations

Static landing page for the manuscript `Paper1_Manuscript.docx`. It has no build step and no dependencies.

## Run locally

```sh
cd public
python3 -m http.server 8080
```

Open http://localhost:8080. Python's server does not show `404.html` for unknown addresses. Open `/404.html` directly to see it.

## Files

- `public/index.html`: page content, search metadata and citation
- `public/styles.css`, `public/script.js`: design, hero schematic, figure viewer, copy button
- `public/404.html`: animated error page, self-contained
- `public/llms.txt`, `public/robots.txt`: files for language models and search engines
- `public/figures/`: figures 1 to 8 from the manuscript, as WebP
- `public/fonts/`: Archivo and STIX Two Text, both under the SIL Open Font License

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

## After acceptance

Update the status, journal reference, DOI, BibTeX entry and Zenodo link in `index.html` and `llms.txt`. Add `citation_publication_date`, `citation_journal_title` and `citation_doi` so that Google Scholar can index the page.

The numbers on the page come from the manuscript. If the manuscript changes, check `index.html`, `script.js` and `llms.txt`.
