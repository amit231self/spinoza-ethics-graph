# Garden world preview copy and terminology

This file is the normative English/Hebrew copy deck for the `garden-world.html` preview. Hebrew copy follows the modern glossary, reference notation, and forbidden-lexicon policy in `add-hebrew-localization/hebrew-copy.md`. The Garden terms in `add-garden-learning-game/garden-copy.md` (גן, אריח, אבן דרך, אסימון, אתם כאן, כניסה לגן, שביל הגן) stay valid; this deck adds the world, camera, standing-stone, and trail copy the preview needs.

Archaic or misleading forms MUST NOT appear in Hebrew preview copy, reference labels, or source files: `גדר`, `משפט` as proposition, `באור`, `עיון`, `הפעליות`, `הפעלות`, `משיג`, `למוד`, `מופת`, and `מקרה` as mode. The Elwes source text stays English.

## 1. World-specific terminology

| English | Hebrew | Notes |
| --- | --- | --- |
| Garden of Reasons | גן הסיבות | World title |
| A world of proofs | עולם של הוכחות | World subtitle |
| World board | לוח העולם | The full-viewport diorama |
| Standing stone | אבן עומדת | A tile in the world; plural אבנים עומדות |
| Stone / tile | אבן / אריח | Use אבן in world copy and אריח for the clickable card |
| Root side | צד השורש | Prerequisite side of the hub |
| Canopy side | צד הצמרת | Dependent side of the hub |
| Proof stem | גבעול הוכחה | Glowing vine path for a proof link |
| Sequence stones | אבני רצף | Stepping-stone path for a sequence link |
| Camera | מצלמה | Camera controls group |
| Garden tilt | זווית גן | Default three-dimensional camera |
| Overhead | מלמעלה | Near top-down camera |
| Fit world | התאם עולם | Fit every stone into the stage |
| Reset view | אפס תצוגה | Center the focus stone at default zoom |
| Reading folio | חלונית הקריאה | The paper reading panel; visible label is `טקסט` on phone tabs |
| Trail stepping stones | אבני הדרך של המסלול | Ordered trail stops |
| You are here | אתם כאן | Gold token on the focus stone |

The English and Hebrew names of item types, Parts, sections, trail titles, trail prompts, and connection groups are the exact strings in `add-hebrew-localization/hebrew-copy.md` and `design/ui-previews/data/preview-data.js` (`heTrails`). Do not re-translate them.

## 2. Document, header, and tabs

| Key | English | Hebrew |
| --- | --- | --- |
| `doc.title` | The Garden of Reasons — a world of proofs | גן הסיבות — עולם של הוכחות |
| `brand.kicker` | Spinoza · 1677 | שפינוזה · 1677 |
| `brand.title` | Ethica | אתיקה |
| `world.badge` | The Spinoza Ethica learning game | משחק הלימוד של אתיקת שפינוזה |
| `world.title` | Garden of Reasons | גן הסיבות |
| `world.motto` | Follow a proof. Walk the garden. | עקבו אחר ההוכחה. צעדו בגן. |
| `language.group` | Language | שפה |
| `language.english` | English | English |
| `language.hebrew` | עברית | עברית |
| `world.readerLink` | Reader preview ↗ | תצוגת קורא ↗ |
| `skip.reading` | Skip to reading panel | דלג לחלונית הקריאה |
| `tabs.list` | Explorer panes | חלוניות התצוגה |
| `tabs.world` | World | עולם |
| `tabs.text` | Text | טקסט |

## 3. World stage and camera

| Key | English | Hebrew |
| --- | --- | --- |
| `world.stage.aria` | Garden game board | לוח המשחק בגן |
| `world.legend.types` | Item types | סוגי פריטים |
| `world.legend.links` | Path types | סוגי שבילים |
| `world.legend.proof` | Proof stem | גבעול הוכחה |
| `world.legend.sequence` | Sequence stones | אבני רצף |
| `world.youAreHere` | You are here | אתם כאן |
| `world.inFocus` | In focus | במוקד |
| `world.previous` | Previous | הקודם |
| `world.role.focus` | focused stone | האבן במוקד |
| `world.role.up` | prerequisite stone | אבן מוקדמת |
| `world.role.down` | dependent stone | אבן שתלויה בה |
| `world.role.previous` | previous stone | האבן הקודמת |
| `world.empty.up` | No prerequisites on this side | אין פריטים מוקדמים בצד הזה |
| `world.empty.down` | No dependents on this side yet | אין עדיין פריטים שתלויים בצד הזה |
| `world.camera.group` | Camera | מצלמה |
| `world.camera.tilted` | Garden tilt | זווית גן |
| `world.camera.overhead` | Overhead | מלמעלה |
| `world.camera.toggle.aria` | Switch camera tilt | החלפת זווית המצלמה |
| `world.camera.zoomIn` | Zoom in | זום פנימה |
| `world.camera.zoomOut` | Zoom out | זום החוצה |
| `world.camera.fit` | Fit world | התאם עולם |
| `world.camera.reset` | Reset view | אפס תצוגה |
| `world.camera.hint` | Drag the world to pan. Hover a stone to trace its paths. Use the controls to tilt or zoom. | גררו את העולם להזזה. רחפו מעל אבן כדי לעקוב אחר השבילים שלה. השתמשו בפקדים להטיה או לזום. |
| `world.motion.note` | The garden rests when reduced motion is on. | הגן נח כשהתנועה מופחתת. |

## 4. Filters, depth, and item types

| Key | English | Hebrew |
| --- | --- | --- |
| `filters.aria` | Part filters | סינון לפי חלקים |
| `filters.label` | Show Parts | הצג חלקים |
| `filters.part` | Part {p} | חלק {p} |
| `filters.all` | Show all Parts | הצג את כל החלקים |
| `graph.depth` | Depth | עומק |
| `graph.depthN` | Depth {n} | עומק {n} |
| `type.proposition` | Proposition | טענה |
| `type.definition` | Definition | הגדרה |
| `type.axiom` | Axiom | אקסיומה |
| `type.postulate` | Postulate | פוסטולט |
| `type.lemma` | Lemma | למה |
| `type.emotion` | Emotion definition | הגדרת רגש |

Part filter buttons show `I`–`V` in English and `א׳`–`ה׳` in Hebrew, with accessible names `Part I`…`Part V` / `חלק א׳`…`חלק ה׳`.

## 5. Garden entrance, trails, and guide

| Key | English | Hebrew |
| --- | --- | --- |
| `start.kicker` | Garden entrance | כניסה לגן |
| `start.cta` | Start the trail | התחל במסלול |
| `start.cta.aria` | Start {title} | התחל את {title} |
| `start.other` | Other trails | מסלולים אחרים |
| `start.other.hide` | Hide other trails | הסתר מסלולים אחרים |
| `start.hint` | Pick a trail to begin, or choose any standing stone. | בחרו מסלול כדי להתחיל, או בחרו אבן עומדת כלשהי. |
| `guide.trigger` | How to move | איך זזים כאן? |
| `guide.title` | How to move | איך זזים כאן? |
| `guide.step1` | Start at the Garden entrance: pick a guided trail, or choose any standing stone in the world. | מתחילים בכניסה לגן: בחרו מסלול מודרך, או בחרו אבן עומדת כלשהי בעולם. |
| `guide.step2` | Choose a stone to make it the hub. Its prerequisites stand on the root side and its dependents on the canopy side, and the reading folio opens the source. | בחרו אבן כדי להפוך אותה למוקד. הפריטים המוקדמים שלה עומדים בצד השורש והפריטים שתלויים בה בצד הצמרת, וחלונית הקריאה פותחת את הנוסח. |
| `guide.step3` | Hover or focus a stone to light its paths. A glowing stem is a proof; stepping stones are a sequence. | רחפו מעל אבן או קדמו אליה כדי להאיר את השבילים שלה. גבעול זוהר הוא הוכחה; אבני דרך הן רצף. |
| `guide.step4` | Drag the world to pan, use the camera controls to zoom or tilt it, and choose Fit world to bring every stone back into view. | גררו את העולם להזזה, השתמשו בפקדי המצלמה לזום או להטיה, ובחרו התאם עולם כדי להחזיר את כל האבנים לתצוגה. |
| `guide.step5` | Move with Back, Level up, and Forward. Level up goes to a prerequisite the current stone rests on, and Recent path shows where you have been. | ניווטו עם חזרה, עלה רמה וקדימה. עלה רמה עולה לפריט מוקדם שהאבן הנוכחית נשענת עליו, והנתיב האחרון מציג את המסלול שעברתם. |
| `guide.step6` | On a phone, choosing a stone opens the Text tab; choose World to return to the garden. | בטלפון, בחירת אבן פותחת את לשונית הטקסט; בחרו עולם כדי לחזור לגן. |
| `trail.progress` | Step {n} of {total} | שלב {n} מתוך {total} |
| `trail.complete` | Trail complete. | המסלול הושלם. |
| `trail.previous` | Previous | הקודם |
| `trail.next` | Next | הבא |
| `trail.explore` | Explore freely | חקור בחופשיות |
| `garden.path.aria` | Trail stepping stones | אבני הדרך של המסלול |
| `garden.stone.current` | Current stop | התחנה הנוכחית |
| `garden.stone.done` | Visited | ביקרתם כאן |
| `garden.stone.upcoming` | Upcoming | בהמשך |

## 6. Navigation and recent path

| Key | English | Hebrew |
| --- | --- | --- |
| `nav.group` | Passage navigation | ניווט בין פריטים |
| `nav.back` | Back | חזרה |
| `nav.back.aria` | Go back in history | חזרה בהיסטוריית הניווט |
| `nav.forward` | Forward | קדימה |
| `nav.forward.aria` | Go forward in history | קדימה בהיסטוריית הניווט |
| `nav.levelUp` | Level up | עלה רמה |
| `nav.levelUp.empty` | No direct prerequisites | אין פריטים מוקדמים ישירים |
| `nav.levelUp.single` | Go up to {ref} | עלה אל {ref} |
| `nav.levelUp.many` | Choose a prerequisite | בחר פריט מוקדם |
| `nav.levelUp.close` | Close prerequisite list | סגור את רשימת הפריטים המוקדמים |
| `nav.levelUp.menu` | Choose a prerequisite | בחר פריט מוקדם |
| `nav.levelUp.menuTitle` | Go up to a prerequisite | עלה לפריט מוקדם |
| `nav.kind.proof` | Proof | הוכחה |
| `nav.kind.sequence` | Sequence | רצף |
| `path.label` | Recent path | הנתיב האחרון |
| `path.via.start` | Start | התחלה |
| `path.via.proof` | via proof | דרך הוכחה |
| `path.via.sequence` | via sequence | דרך רצף |
| `path.via.note` | via note | דרך הערה |
| `path.via.step` | via step | דרך שלב במסלול |
| `path.via.jump` | via jump | דרך דילוג |

## 7. Reading folio

| Key | English | Hebrew |
| --- | --- | --- |
| `reading.aria` | Reading folio | חלונית הקריאה |
| `reading.source.notice` | Source text is shown in English (Elwes translation, 1883). | נוסח המקור מוצג באנגלית (תרגום אלווס, 1883). |
| `section.statement` | Statement | ניסוח |
| `section.proof` | Proof | הוכחה |
| `section.another-proof` | Another proof | הוכחה נוספת |
| `section.corollary` | Corollary | מסקנה |
| `section.note` | Note | הערה |
| `section.explanation` | Explanation | הסבר |
| `section.scholium` | Scholium | סקוליום |
| `section.footnotes` | Footnotes | הערות שוליים |
| `connections.dependsOn` | Depends on | נשענת על |
| `connections.leadsTo` | Leads to | מובילה אל |
| `connections.mentioned` | Mentioned in notes | מוזכרת בהערות |
| `connections.dependsOn.empty` | No proof dependencies. | אין תלויות הוכחה. |
| `connections.leadsTo.empty` | No dependents yet. | אין עדיין פריטים שתלויים בזה. |
| `connections.mentioned.empty` | No note mentions. | אין אזכורים בהערות. |
| `connection.kind.proof` | Proof reference | הפניה בהוכחה |
| `connection.kind.sequence` | Sequence reference | הפניה ברצף |
| `connection.kind.mention` | Note mention | אזכור בהערה |
| `connection.filtered` | Filtered | מסונן |
| `connection.mention.incoming` | Cites this item | מפנה לפריט הזה |
| `connection.mention.outgoing` | Cited by this item | הפריט הזה מפנה אליו |
| `evidence.proof` | Proof | הוכחה |
| `evidence.sequence` | Sequence | רצף |
| `evidence.note` | Note | הערה |
| `evidence.explanation` | Explanation | הסבר |
| `evidence.scholium` | Scholium | סקוליום |
| `evidence.footnote` | Footnote | הערת שוליים |
| `evidence.statement` | Statement | ניסוח |
| `evidence.another-proof` | Another proof | הוכחה נוספת |
| `evidence.corollary` | Corollary | מסקנה |

## 8. Source labels and references

- English format: `Part I Proposition II`, `Part I Definition III`, `Part I Axiom IV`, `Part II Lemma I`.
- Hebrew format: `חלק א׳ · טענה 2`, `חלק א׳ · הגדרה 3`, `חלק א׳ · אקסיומה 4`, `חלק ב׳ · למה 1`, `חלק ג׳ · הגדרה כללית של הרגשות`.
- Hebrew tile/reading refs: `א׳ · טענה 2`, `א׳ · הגדרה 3`, `א׳ · אקסיומה 4`, `ב׳ · למה 1`. Repeated Part II axiom labels include the localized group, for example `ב׳ · אקסיומה 1 (תנועה ומנוחה)`.
- Source section bodies stay Elwes English inside `lang="en" dir="ltr"` elements under Hebrew headings. Tile previews, path chips, connection labels, and Level up entries isolate English text the same way.

## 9. Gallery promotion copy

Update `design/ui-previews/index.html` so the Garden cards, gallery notes, and live preview frame promote `garden-world.html`:

- Hero: "A calm reader, and a world to walk through."
- Hero paragraph: the Reader is the quiet Field Journal; Garden is now a full-viewport 3D board-game world at golden hour, built from the same corpus and trails.
- Garden card: "Garden of Reasons — World", described as a 3D board-game world with standing stones, glowing proof stems, stepping stones, a floating garden island, and a You are here token.
- Gallery notes: the Garden live frame is `garden-world.html`; the earlier flat `garden.html` remains available only as an earlier sketch.
