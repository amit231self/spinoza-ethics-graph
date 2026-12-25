# Third-party notices

## Source text

The corpus is built from **Ethics** by Benedict de Spinoza, translated from the Latin by **R. H. M. Elwes** (1883).

- Project Gutenberg eBook: [#3800 — Ethics](https://www.gutenberg.org/ebooks/3800)
- Plain-text source: <https://www.gutenberg.org/cache/epub/3800/pg3800.txt>
- The Elwes translation is in the public domain in the United States.
- The source file in `corpus/ethics-elwes.txt` is the unmodified Project Gutenberg text, including its Project Gutenberg header and license. The Project Gutenberg License and terms are at <https://www.gutenberg.org/policy/license.html>. The Project Gutenberg trademark and license apply to the electronic text as distributed by Project Gutenberg.

The code in this repository is licensed separately under the MIT License in `LICENSE`.

## Fonts and libraries

Runtime JavaScript packages and fonts are distributed through npm under their own licenses:

- React and React DOM — MIT
- d3-selection, d3-zoom and related D3 modules — ISC
- Manrope Variable and JetBrains Mono Variable via Fontsource — SIL Open Font License 1.1
- Cinzel and Cormorant Garamond (locally bundled in `game/fonts/` and `design/ui-previews/fonts/`) — SIL Open Font License 1.1
- Lucide icons — ISC

The Lucide icons used in the interface are covered by their package license. No third-party fonts or scripts are loaded from a remote origin at runtime.

## Design preview photograph

The alpine backdrop in `design/ui-previews/assets/alpine-ascent.jpg` is a resized and color-graded copy of **"Iceline Trail, British Columbia, Canada"** by **Alex Shutin (fiveamstories)**, released under the **CC0 1.0 Universal Public Domain Dedication** and retrieved from Wikimedia Commons:

- <https://commons.wikimedia.org/wiki/File:Iceline_Trail,_British_Columbia,_Canada_(Unsplash).jpg>

It is used only in the standalone design preview under `design/ui-previews/`, not loaded by the production site. No other third-party images are used.
