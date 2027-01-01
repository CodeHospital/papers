#!/usr/bin/env bash
# Copies public/ to an output folder and adds the values that need the final site address.
# Usage: scripts/prepare_site.sh https://owner.github.io/repository _site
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
perl -pi -e '
  s{content="share\.png"}{content="$ENV{SITE_URL}/share.png"};
  s{</head>}{<link rel="canonical" href="$ENV{SITE_URL}/">\n<meta property="og:url" content="$ENV{SITE_URL}/">\n</head>};
' "$output_directory/index.html"

# GitHub Pages serves 404.html at any depth, so its links must be absolute.
perl -pi -e 's{href="/}{href="$ENV{SITE_URL}/}g' "$output_directory/404.html"
perl -pi -e 's{\]\(/\)}{]($ENV{SITE_URL}/)}g' "$output_directory/llms.txt"

cat > "$output_directory/sitemap.xml" <<SITEMAP
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>$site_url/</loc></url>
</urlset>
SITEMAP
echo "Sitemap: $site_url/sitemap.xml" >> "$output_directory/robots.txt"
