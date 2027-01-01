# Changelog

## 2027-01-01

- Added the Farsi page as the default at `/`. The English page moved to `/en/`. Flags in the header switch the language.
- Added a visit message through relay. The token is set in `.github/workflows/pages.yml`.
- Added a visit count note to the footer, a share image for each language and language links for search engines.
- Changed the 404 page to Farsi with an English line.
- Fixed the BibTeX copy button on plain HTTP.

- Added GitHub Pages publishing: workflow, `scripts/prepare_site.sh` and `.gitignore`, which excludes the manuscript.
- Changed asset paths to relative, so that the site works in a repository subfolder.
- Fixed the gate animation on the 404 page.
- Added the landing page for the manuscript in `public/`: abstract, results, method, figures, limits and citation.
- Added the animated 404 page, `robots.txt`, `llms.txt` and the share image.
- Added the README with run and launch steps.
