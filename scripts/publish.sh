#!/usr/bin/env bash
# Membuat repo baru kiranexa/kiranexa-ai-office, push kode, dan mengaktifkan GitHub Pages (Actions).
# Prasyarat: git + GitHub CLI (gh) sudah login:  gh auth login
set -euo pipefail

OWNER="${1:-kiranexa}"
REPO="${2:-kiranexa-ai-office}"

[ -d .git ] || git init -b main
git add -A
git commit -m "Initial commit: Kiranexa AI Office" || true
git branch -M main

gh repo create "$OWNER/$REPO" --public --source=. --remote=origin --push \
  || { git remote add origin "https://github.com/$OWNER/$REPO.git" 2>/dev/null || true; git push -u origin main; }

# Aktifkan Pages dengan sumber GitHub Actions (abaikan error jika sudah aktif)
gh api -X POST "repos/$OWNER/$REPO/pages" -f build_type=workflow >/dev/null 2>&1 \
  || gh api -X PUT "repos/$OWNER/$REPO/pages" -f build_type=workflow >/dev/null 2>&1 || true

echo "Selesai. Pantau deploy: https://github.com/$OWNER/$REPO/actions"
echo "URL: https://$OWNER.github.io/$REPO/"
