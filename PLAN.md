# Plan

## 2027-01-01: Landing page for the paper

Request: create a landing page for `Paper1_Manuscript.docx`.

- [x] Static page in `public/`
- [x] Animated 404 page, search metadata, `llms.txt`
- [x] Prepare publishing on GitHub Pages (second request)
- [x] Create the repository, set Pages to "GitHub Actions" and push
- [ ] Add the journal reference, DOI and Zenodo link after acceptance

## 2027-01-01: Farsi and visit messages

Request: add a Farsi version, make Farsi the default language, and send a relay message when someone opens the page.

- [x] Farsi page at `/`, English page at `/en/`
- [x] Relay message on page open
- [x] Set `RELAY_CALLBACK_TOKEN` in the workflow (follow-up request: hard-code it)
- [ ] Authors check the Farsi text and the spelling of their names
