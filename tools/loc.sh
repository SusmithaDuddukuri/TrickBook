#!/bin/sh
# Count lines in all source files of the site.
cd "$(dirname "$0")/.." || exit 1
find . -type f \( -name '*.html' -o -name '*.css' -o -name '*.js' -o -name '*.py' -o -name '*.md' -o -name '*.svg' \) -print0 | xargs -0 cat | wc -l
