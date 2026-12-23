# SHARK Home Appliances website

Static website (Arabic / English) for the SHARK shop in Baghdad, with an owner admin at `/admin`.

## Folders
- `customer/` – the public site (this is what goes online). Contains `admin/` (owner panel) and `data/site-data.js` (the published products and categories).
- Source files: `shark-*.html`, `css/`, `js/`, `assets/`, `admin/`, `server/`. After changing any of them run `sh build-customer.sh` to refresh `customer/`.
- `server/` – optional PHP backend for shared hosting (HostGator). Not used on GitHub Pages. To use it, copy `server/config.sample.php` to `server/config.php` and set your own setup code (that file is kept out of git).

## Going online with GitHub Pages
1. Repository → Settings → Pages → Source: **GitHub Actions**.
2. Every push to `main` rebuilds and publishes `customer/` (see `.github/workflows/pages.yml`).

## Updating products and categories (GitHub Pages)
1. Open `/admin`, add / edit / remove products and categories (they save in your browser).
2. Press **Publish for customers**. It downloads `site-data.js`.
3. Replace `customer/data/site-data.js` with that file, commit and push. The site updates in about a minute.

Note: the admin login on a static site is a light barrier only, and edits live in the browser of whoever makes them.
