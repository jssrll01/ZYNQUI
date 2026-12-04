cd ~/zynqui
echo "== sw.js =="
cat public/sw.js | head -60
echo; echo "== version/cache bumps =="
grep -n "CACHE\|VERSION\|skipWaiting\|clients.claim" public/sw.js
echo; echo "== latest commit on remote =="
git log --oneline -3
