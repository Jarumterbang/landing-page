// The list of everything this site serves. One name per page.
// To add a new page: make a folder in src/pages/, then add one "import" line and put its name in the list.
import crochet from "./pages/crochet/crochet.js";
import gunting from "./pages/gunting/gunting.js";
import buku from "./pages/buku/buku.js";
import { klik, stats } from "./api/klik.js";
import { checkout } from "./api/checkout.js";

export default [crochet, klik, stats, checkout, gunting, buku];
