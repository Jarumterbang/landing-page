# Jarum Terbang websites

One Cloudflare Worker that serves three pages. Each page has its own folder, so people can work on
one page without touching the others.

| Page    | Address                                  | Folder               |
|---------|------------------------------------------|----------------------|
| Gunting | jarumterbang.com/                        | `src/pages/gunting/` |
| Crochet | jarumterbang.com/crochet/ebook/CODE      | `src/pages/crochet/` |
| Buku    | jarumterbang.com/buku/pola/CODE          | `src/pages/buku/`    |

## Who edits what

Each page folder has two files:
- `index.html` is the page itself (text, pictures, prices, colours). **Most edits happen here.**
- `<name>.js` (for example `gunting.js`) decides which address shows the page. Rarely edited.

Other files:
- `src/api/klik.js`: the click counter for Gunting. Only change it if the counter needs to change.
- `src/routes.js`: the list of all pages.
- `src/index.js`: the front door. Not normally edited.
- `src/shared/respond.js`: small helpers. Not normally edited.
- `wrangler.toml`: Cloudflare settings. Not normally edited.

Rule of thumb: if you only work on one page, stay inside that page's folder.

## Common changes

**Buku: WhatsApp number, product name, picture**
Open `src/pages/buku/index.html`, find `CONFIG` near the bottom (inside `<script>`):
- `wa`: your number, format `60123456789` (no + and no dashes)
- `nama`: product name (appears in the WhatsApp message)
- `gambar`: link to the product picture. Empty means a sample drawing is shown.
- `pautanGambar`: where the picture goes when tapped. Empty means it scrolls to the form.

**Buku: add another product**
1. In `src/pages/buku/buku.js`, add the name to `PRODUK`, for example `["buku/pola", "buku/kain"]`.
2. In `src/pages/buku/index.html`, copy the `"buku/pola": { ... }` block inside `CONFIG.produk`
   and change the name, for example `"buku/kain": { ... }`.
The link then works as `/buku/kain/ANYCODE`. The code at the end (like `ZBK01`) is free text and shows up in the WhatsApp message so you know which ad it came from.

**Gunting: countdown date and WhatsApp button**
Open `src/pages/gunting/index.html`.
- Search `targetDate` to change the end date.
- Search `cs.jarumterbang.com` to change where the green button goes.
- Do not delete `{{TOTAL_KLIK}}`. It becomes the number of people who clicked.

**Crochet: text and prices**
Open `src/pages/crochet/index.html` and change the words and prices.

## Add a brand new page

1. Copy a folder in `src/pages/` (for example `crochet`) and rename it and its `.js` file.
2. In the new `.js` file, change the address rule inside `match`.
3. In `src/routes.js`, add one `import` line and put the new name in the list.

## Put it live: GitHub to Cloudflare

1. Upload this whole folder to a GitHub repository.
2. Open `wrangler.toml` and change the two lines marked CHANGE (Worker name and KV ID).
3. In Cloudflare, open your Worker, go to Settings > Builds, and connect the repository and branch.
4. After that, every change saved to that branch on GitHub updates the live site automatically.

Once linked, edit in GitHub only. Code pasted into the Cloudflare dashboard will be overwritten.

## Working as a team

- Give each member access to the repository.
- Best habit: change a page on a separate branch, open a pull request, and let the owner approve it
  before it reaches the live branch (usually `main`).
- Each person should stay in their own page folder, so changes do not collide.
