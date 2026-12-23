#!/bin/sh
# Builds the customer/ folder from the admin pages: copies the shared css/js/assets into it
# and adds the "public" flag + published data file to each page, so customer/ is fully
# self-contained (Safari blocks "../" file access when pages are opened straight from disk).
# Run this after changing anything in the pages, css/, js/ or assets/.
cd "$(dirname "$0")" || exit 1
mkdir -p customer/data
[ -f customer/data/site-data.js ] || echo 'window.SHARK_DATA={};' > customer/data/site-data.js
for d in css js assets; do rm -rf "customer/$d"; cp -R "$d" "customer/$d"; done
for f in shark-website-winter.html shark-category.html shark-product.html shark-website.html; do
  python3 - "$f" <<'PY'
import sys
f=sys.argv[1]
s=open(f,encoding='utf-8').read()
i=s.index('<script src="js/')
s=s[:i]+'<script>window.SHARK_PUBLIC=true;</script>\n<script>document.write(\'<script src="data/site-data.js\'+(location.protocol.indexOf("http")===0?"?t="+Date.now():"")+\'"><\\/script>\')</script>\n'+s[i:]
open('customer/'+f,'w',encoding='utf-8').write(s)
PY
done
cp customer/shark-website-winter.html customer/index.html
# /admin: self-contained copy (needs the catalog + art + logo next to it, no "../" files)
cp js/catalog.js js/product-art.js assets/logo.png admin/
rm -rf customer/admin; cp -R admin customer/admin
# server part (PHP, for HostGator): api.php + config.php at the site root, data/.htaccess protects the data folder
cp server/api.php customer/api.php
# config.php holds the private setup code and is not in git; create server/config.php from config.sample.php
if [ -f server/config.php ] && [ ! -f customer/config.php ]; then cp server/config.php customer/config.php; fi
cp server/data/.htaccess customer/data/.htaccess
echo "customer/ updated (includes /admin and the PHP server)"
