# Pop-up cards

Paper pop-up cards that unfold in the browser, one link per person, served by GitHub Pages:
`https://metaphorz.github.io/card/<card-name>/`. Built with the [papercraft skill](https://github.com/xikhar/papercraft).

A card opens on a paper cover with the person's name. They tap **Open**, the cover folds away, the world rises from
the page, a small steam train starts round the tree, and a note with your message slides in. It is laid out for
phones and tablets first.

## Make a card

```bash
python3 tools/new_card.py martha-xmas-2026 --to Martha --from "Love, Paul" --message "Wishing you a warm and merry Christmas."
git add martha-xmas-2026 && git commit -m "Add a card" && git push
```

A minute or so after the push the card is live at `https://metaphorz.github.io/card/martha-xmas-2026/`. Send that link.

- The folder name is the address: lowercase letters, digits and dashes.
- `--headline` changes the small line on the banner (default "Merry Christmas"). `--force` overwrites a card.
- Each card is one small `index.html` holding its words as JSON; edit it by hand to change them.
- This repository is public: anyone who has, or guesses, a card's address can read it. Cards ask search engines
  not to index them, but keep private things out of the message.

## Try it locally

```bash
python3 -m http.server 8777 --bind 127.0.0.1     # then open http://127.0.0.1:8777/martha-xmas-2026/
```

It needs a network connection once, for three.js from the jsDelivr CDN. `?capture` skips the cover and opens by itself.
`tools/shots.py <card> 9 --size 390x844` saves review frames into `frames/` (needs Python with Playwright).

## Files

- `engine/card.js`, `engine/card.css`: the page round a card (cover, note, music).
- `engine/themes/xmas.js`: the snowy world. A new theme is another file here that exports `build(card)`; pick it
  with `--theme`.
- `engine/harness.js`, `engine/lib/`: the papercraft skill's harness and kit (MIT, by Shikhar), copied unchanged.

## License

Crafted by Paul Fishwick & Claude Code 2026. Released under the [MIT License](LICENSE); the bundled papercraft kit
keeps its own (`engine/PAPERCRAFT-LICENSE`).
