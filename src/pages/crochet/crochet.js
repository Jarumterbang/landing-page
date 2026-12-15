// CROCHET page. Address: jarumterbang.com/crochet/ebook  (and /crochet/ebook/CODE)
// The page itself is in index.html (same folder). Edit that file to change text, prices or colours.
import html from "./index.html";
import { htmlResponse } from "../../shared/respond.js";

export default {
  match: (url) => /^\/crochet\/ebook(\/[a-z0-9_-]{1,30})?\/?$/i.test(url.pathname),

  handle() {
    return htmlResponse(html);
  }
};
