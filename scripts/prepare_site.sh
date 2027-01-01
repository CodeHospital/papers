#!/usr/bin/env bash
# Copies public/ to an output folder and adds the values that need the final site address.
# Usage: RELAY_CALLBACK_TOKEN=... scripts/prepare_site.sh https://owner.github.io/repository _site
set -euo pipefail

site_url="${1:?Give the site address}"
site_url="${site_url%/}"
output_directory="${2:?Give the output folder}"
source_directory="$(cd "$(dirname "$0")/.." && pwd)/public"

if [[ -e "$output_directory" ]]; then
  echo "Output folder already exists: $output_directory" >&2
  exit 1
fi
cp -R "$source_directory" "$output_directory"

export SITE_URL="$site_url"

# The workflow sets the relay callback token. Local copies have none, so they send no messages.
export RELAY_CALLBACK_URL=""
if [[ -z "${RELAY_CALLBACK_TOKEN:-}" ]]; then
  echo "::warning::RELAY_CALLBACK_TOKEN is not set. The site will not send visit messages."
elif [[ "$RELAY_CALLBACK_TOKEN" =~ ^[A-Za-z0-9_-]+$ ]]; then
  RELAY_CALLBACK_URL="https://relay.codehospital.com/callback/$RELAY_CALLBACK_TOKEN"
else
  echo "RELAY_CALLBACK_TOKEN must be the token only, not a full address." >&2
  exit 1
fi

# Arguments: HTML file, address of that page.
prepare_page() {
  PAGE_URL="$2" perl -pi -e '
    s{content="(share-\w+\.png)"}{content="$ENV{SITE_URL}/$1"};
    s{name="relay-callback-url" content=""}{name="relay-callback-url" content="$ENV{RELAY_CALLBACK_URL}"};
    s{</head>}{<link rel="canonical" href="$ENV{PAGE_URL}">
<meta property="og:url" content="$ENV{PAGE_URL}">
<link rel="alternate" hreflang="fa" href="$ENV{SITE_URL}/">
<link rel="alternate" hreflang="en" href="$ENV{SITE_URL}/en/">
<link rel="alternate" hreflang="x-default" href="$ENV{SITE_URL}/">
</head>};
  ' "$1"
}
prepare_page "$output_directory/index.html" "$site_url/"
prepare_page "$output_directory/en/index.html" "$site_url/en/"

# GitHub Pages serves 404.html at any depth, so its links must be absolute.
perl -pi -e 's{(href="|url\(")/}{$1$ENV{SITE_URL}/}g' "$output_directory/404.html"
perl -pi -e 's{\]\(/}{]($ENV{SITE_URL}/}g' "$output_directory/llms.txt"

cat > "$output_directory/sitemap.xml" <<SITEMAP
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>$site_url/</loc></url>
  <url><loc>$site_url/en/</loc></url>
</urlset>
SITEMAP
echo "Sitemap: $site_url/sitemap.xml" >> "$output_directory/robots.txt"
