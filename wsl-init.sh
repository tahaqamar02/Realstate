#!/bin/bash
set -e

PROJECT_WS="/mnt/c/Users/AL-Majeed Trader/OneDrive/Desktop/6 Semester/Work/realstate/realestate"
WSL_PROJECT="/home/omega/realestate"

echo "==> Copying project to WSL filesystem..."
rm -rf "$WSL_PROJECT"
rsync -a --exclude=node_modules --exclude=.next --exclude='*.db' "$PROJECT_WS/" "$WSL_PROJECT/"

echo "==> Starting PostgreSQL..."
echo 'Cyso1' | sudo -S service postgresql start

echo "==> Installing npm packages..."
cd "$WSL_PROJECT"
npm install

echo "==> Generating Prisma client..."
./node_modules/.bin/prisma generate

echo "==> Running database migrations..."
./node_modules/.bin/prisma migrate dev --name init_postgres

echo ""
echo "=== DONE! Run the dev server with: ==="
echo "    wsl -d Ubuntu-omega bash -c 'cd ~/realestate && npm run dev'"
