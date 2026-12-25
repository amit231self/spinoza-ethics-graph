# Garden learning-game copy and terminology

This file is the normative English/Hebrew copy deck for the optional Garden learning-game mode. Hebrew game copy follows the modern Hebrew glossary and forbidden-lexicon policy in `add-hebrew-localization/hebrew-copy.md`. Known archaic forms such as `גדר`, `משפט` as proposition, `באור`, `עיון`, `הפעליות`, and `משיג` MUST NOT appear.

## 1. Terminology

| English | Hebrew | Notes |
| --- | --- | --- |
| Garden mode | מצב גן | Optional learning-game view |
| Reader mode | מצב קורא | Default editorial view |
| The Spinoza Ethica learning game | משחק הלימוד של אתיקת שפינוזה | Garden mode subtitle/badge |
| Board | לוח | The graph area in Garden mode |
| Tile | אריח | A clickable node card on the board |
| Stone / stepping stone | אבן / אבן דרך | Focus hub and trail steps; use אבני דרך for sequence links |
| Hub | מוקד | The central focus stone |
| Vine / stem | מטפס / גבעול | Proof links; UI label uses גבעול הוכחה |
| Sequence stones | אבני רצף | Sequence links |
| Branch / root / canopy | ענף / שורש / צמרת | Natural geometry roles |
| Token | אסימון | Game-board movement token |
| You are here | אתם כאן | Marker on the focused tile |
| Garden entrance | כניסה לגן | Start here card in Garden mode |
| Garden path | שביל הגן | Guided-trail stepping-stone path |
| Current stop / Visited / Upcoming | התחנה הנוכחית / ביקרתם כאן / בהמשך | Stepping-stone states |
| Pollen / leaf / firefly | אבקה / עלה / גחלילית | Decorative ambient life |
| Hill contours / water | קווי גובה / מים | Decorative landscape layers |

## 2. Mode switch and HUD copy

| Key | English | Hebrew |
| --- | --- | --- |
| `mode.group` | View mode | מצב תצוגה |
| `mode.reader` | Reader | קורא |
| `mode.garden` | Garden | גן |
| `mode.garden.aria` | Garden learning game | משחק לימוד בגן |
| `mode.switch.reader.aria` | Switch to Reader view | מעבר לתצוגת הקורא |
| `mode.switch.garden.aria` | Switch to Garden learning game | מעבר למשחק הלימוד בגן |
| `garden.badge` | The Spinoza Ethica learning game | משחק הלימוד של אתיקת שפינוזה |
| `garden.board.aria` | Garden proof board | לוח ההוכחות בגן |
| `garden.youAreHere` | You are here | אתם כאן |
| `garden.entrance.kicker` | Garden entrance | כניסה לגן |
| `garden.legend.proof` | Proof stem | גבעול הוכחה |
| `garden.legend.sequence` | Sequence stones | אבני רצף |
| `garden.hint` | Follow the stems for proofs and the stepping stones for sequences. Hover a tile to light its path. | עקבו אחר הגבעולים להוכחות ואחר אבני הדרך לרצף. רחפו מעל אריח כדי להאיר את השביל שלו. |
| `garden.stone.current` | Current stop | התחנה הנוכחית |
| `garden.stone.done` | Visited | ביקרתם כאן |
| `garden.stone.upcoming` | Upcoming | בהמשך |
| `garden.path.aria` | Trail stepping stones | אבני הדרך של המסלול |
| `garden.motion.note` | The garden rests when reduced motion is on. | הגן נח כשהתנועה מופחתת. |

Reader, Start the trail, Other trails, How to move, Back, Level up, Forward, Previous, Next, and Explore freely keep their existing labels and accessible names from `hebrew-copy.md`.

## 3. How to move addition in Garden mode

English: In the Garden, follow the stems for proofs and the stepping stones for sequences. Your token shows where you are, and each trail becomes a path of stones.

Hebrew: בגן, עקבו אחר הגבעולים להוכחות ואחר אבני הדרך לרצף. האסימון מראה היכן אתם, וכל מסלול הופך לשביל של אבנים.

## 4. Garden motion and background rules

- Both Reader and Garden have a decorative layer: `aria-hidden="true"`, `pointer-events: none`, confined to the graph pane viewport behind the tile and edge layers. Reader keeps it quiet and sparse (faint contours, soft branches, few particles, no tokens or stepping stones); Garden expands it with plants, water, richer ambient life, and game-board styling.
- Proof and sequence links remain distinguishable without motion: solid/labelled stems vs dotted/stepped stones and a visible legend.
- Ambient motion is slow and non-flashing: no rapid flashing, no strobing, and no motion beneath reading text.
- Under `prefers-reduced-motion: reduce`, the world renders as a static illustration, movement tokens do not hop, and no ambient animation loop runs.
- Ambient motion pauses when the graph pane is off-screen, when the mobile Text tab is active, and when `document.hidden` is true; it resumes only when visible again.
- Density is lower on phones than on desktop, and pointer/keyboard interaction never waits on animation frames.
