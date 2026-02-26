#!/bin/bash
set -e

WIN_PATH="/mnt/c/Users/AL-Majeed Trader/OneDrive/Desktop/6 Semester/Work/realstate/realestate"
WSL_PATH="/home/omega/realestate"

echo '==> Syncing source files...'
rsync -a --exclude=node_modules --exclude=.next --exclude='*.db' "$WIN_PATH/" "$WSL_PATH/"

echo '==> Starting PostgreSQL...'
echo 'Cyso1' | sudo -S service postgresql start 2>/dev/null || true

echo '==> Installing dependencies...'
cd "$WSL_PATH"
npm install

echo '==> Generating Prisma client...'
./node_modules/.bin/prisma generate

echo '==> Starting dev server...'
npm run dev
