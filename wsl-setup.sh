#!/bin/bash
set -e
cd "/mnt/c/Users/AL-Majeed Trader/OneDrive/Desktop/6 Semester/Work/realstate/realestate"

# Update .env DATABASE_URL
sed -i 's|DATABASE_URL=.*|DATABASE_URL="postgresql://realestate:password@localhost:5432/realestate?schema=public"|' .env

# Start PostgreSQL just in case
echo 'Cyso1' | sudo -S service postgresql start 2>/dev/null || true

# Remove old SQLite migrations if any
rm -rf prisma/migrations

# Install deps
npm install

# Generate prisma client
./node_modules/.bin/prisma generate || node node_modules/prisma/build/index.js generate

# Run migrations
./node_modules/.bin/prisma migrate dev --name init_postgres || node node_modules/prisma/build/index.js migrate dev --name init_postgres

echo "=== Setup complete. Run: npm run dev ==="
