#!/bin/bash
echo 'Cyso1' | sudo -S service postgresql start
echo 'Cyso1' | sudo -S -u postgres createuser realestate --createdb 2>/dev/null || true
echo 'Cyso1' | sudo -S -u postgres psql -c "ALTER USER realestate WITH PASSWORD 'password';" 2>/dev/null || true
echo 'Cyso1' | sudo -S -u postgres createdb realestate -O realestate 2>/dev/null || true
echo "PostgreSQL setup done"
