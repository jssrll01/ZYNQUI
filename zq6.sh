cd ~/zynqui
echo "== file =="
ls -l public/logos/
head -c 8 public/logos/motionx.png | od -c | head -1
git ls-files public/logos
echo; echo "== how existing logos are referenced =="
grep -rnE "receiptx|pricee|/logos/" src index.html public/*.json 2>/dev/null | cut -c1-180 | head
echo; echo "== ui.jsx top =="
sed -n 1,25p src/ui.jsx
echo; echo "== SPA rewrite / static config =="
ls public | head -20
cat public/_redirects 2>/dev/null
echo; echo "== live check (tries likely domains) =="
for d in zynqui zynquiapp zynqui-store zynquixcl; do
  printf "%s: " $d
  (wget -q --spider -T 10 "https://$d.onrender.com/logos/motionx.png" && echo "YES") || echo "no"
done
