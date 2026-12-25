# Garden world preview copy and terminology

This file is the normative English/Hebrew copy deck for the `garden-world.html` preview. Hebrew copy follows the modern glossary, reference notation, and forbidden-lexicon policy in `add-hebrew-localization/hebrew-copy.md`. The Garden terms in `add-garden-learning-game/garden-copy.md` (גן, אריח, אבן דרך, אסימון, אתם כאן, כניסה לגן, שביל הגן) stay valid; this deck adds the world, camera, standing-stone, and trail copy the preview needs.

Archaic or misleading forms MUST NOT appear in Hebrew preview copy, reference labels, or source files: `גדר`, `משפט` as proposition, `באור`, `עיון`, `הפעליות`, `הפעלות`, `משיג`, `למוד`, `מופת`, and `מקרה` as mode. The Elwes source text stays English.

## 1. World-specific terminology

| English | Hebrew | Notes |
| --- | --- | --- |
| Garden of Reasons | גן הסיבות | World title |
| A world of proofs | עולם של הוכחות | World subtitle |
| Alpine climbing board | לוח הטיפוס בהר | The full-viewport mountain board |
| Cairn / waypoint stone | אבן סימון | A compact terrain marker for an item |
| Waypoint | נקודת ציון | A clickable item marker on the mountain |
| Lower waypoint | נקודת ציון נמוכה | Prerequisite waypoint below the camp |
| Higher waypoint | נקודת ציון גבוהה | Dependent waypoint above the camp |
| Root side | צד השורש | Prerequisite side of the camp |
| Canopy side | צד הצמרת | Dependent side of the camp |
| Proof rope | חבל הוכחה | Glowing climbing rope for a proof link |
| Sequence stones | אבני רצף | Stepping-stone path for a sequence link |
| Camera | מצלמה | Camera controls group |
| Climb view | תצוגת טיפוס | Default climbing vista |
| Ridge map | מפת הרכס | Near top-down map view |
| Fit world | התאם עולם | Fit every waypoint into the stage |
| Reset view | אפס תצוגה | Center the camp waypoint at default zoom |
| Reading folio | חלונית הקריאה | The paper reading panel; visible label is `טקסט` on phone tabs |
| Trail stepping stones | אבני הדרך של המסלול | Ordered trail stops |
| You are here | אתם כאן | Gold token on the camp waypoint |

The English and Hebrew names of item types, Parts, sections, trail titles, trail prompts, and connection groups are the exact strings in `add-hebrew-localization/hebrew-copy.md` and `design/ui-previews/data/preview-data.js` (`heTrails`). Do not re-translate them.

## 2. Document, header, and tabs

| Key | English | Hebrew |
| --- | --- | --- |
| `doc.title` | The Garden of Reasons — a world of proofs | גן הסיבות — עולם של הוכחות |
| `brand.kicker` | Spinoza · 1677 | שפינוזה · 1677 |
| `brand.title` | Ethica | אתיקה |
| `world.badge` | The Spinoza Ethica learning game | משחק הלימוד של אתיקת שפינוזה |
| `world.title` | Garden of Reasons | גן הסיבות |
| `world.motto` | Follow a proof. Climb the mountain. | עקבו אחר ההוכחה. טפסו על ההר. |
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
| `world.stage.aria` | Mountain climbing board | לוח הטיפוס בהר |
| `world.legend.types` | Item types | סוגי פריטים |
| `world.legend.links` | Route types | סוגי מסלולים |
| `world.legend.proof` | Proof rope | חבל הוכחה |
| `world.legend.sequence` | Sequence stones | אבני רצף |
| `world.youAreHere` | You are here | אתם כאן |
| `world.inFocus` | In focus | במוקד |
| `world.previous` | Previous | הקודם |
| `world.role.focus` | camp waypoint | נקודת הציון במוקד |
| `world.role.up` | lower waypoint | נקודת ציון נמוכה |
| `world.role.down` | higher waypoint | נקודת ציון גבוהה |
| `world.role.previous` | previous waypoint | נקודת הציון הקודמת |
| `world.empty.up` | No lower waypoints on this side | אין נקודות ציון נמוכות בצד הזה |
| `world.empty.down` | No higher waypoints on this side yet | אין עדיין נקודות ציון גבוהות בצד הזה |
| `world.camera.group` | Camera | מצלמה |
| `world.camera.tilted` | Climb view | תצוגת טיפוס |
| `world.camera.overhead` | Ridge map | מפת הרכס |
| `world.camera.toggle.aria` | Switch camera view | החלפת תצוגת המצלמה |
| `world.camera.zoomIn` | Zoom in | זום פנימה |
| `world.camera.zoomOut` | Zoom out | זום החוצה |
| `world.camera.fit` | Fit world | התאם עולם |
| `world.camera.reset` | Reset view | אפס תצוגה |
| `world.camera.hint` | Drag the mountain to pan. Hover a cairn to trace its route. Use the controls to switch views or zoom. | גררו את ההר להזזה. רחפו מעל אבן סימון כדי לעקוב אחר המסלול שלה. השתמשו בפקדים להחלפת תצוגה או לזום. |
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
| `start.kicker` | Trailhead | ראש השביל |
| `start.cta` | Start the trail | התחל במסלול |
| `start.cta.aria` | Start {title} | התחל את {title} |
| `start.other` | Other trails | מסלולים אחרים |
| `start.other.hide` | Hide other trails | הסתר מסלולים אחרים |
| `start.hint` | Pick a trail to begin, or choose any waypoint on the mountain. | בחרו מסלול כדי להתחיל, או בחרו נקודת ציון כלשהי על ההר. |
| `guide.trigger` | How to move | איך זזים כאן? |
| `guide.title` | How to move | איך זזים כאן? |
| `guide.step1` | Start at the trailhead: pick a guided trail, or choose any waypoint on the mountain. | מתחילים בראש השביל: בחרו מסלול מודרך, או בחרו נקודת ציון כלשהי על ההר. |
| `guide.step2` | Choose a waypoint to make it your camp. Lower waypoints rest below it and higher waypoints climb above it, while the reading folio opens the source. | בחרו נקודת ציון כדי להפוך אותה למחנה שלכם. נקודות ציון נמוכות נחות מתחתיה וגבוהות מטפסות מעליה, וחלונית הקריאה פותחת את הנוסח. |
| `guide.step3` | Hover or focus a waypoint to light its route. A glowing rope is a proof; stepping stones mark a sequence. | רחפו מעל נקודת ציון או קדמו אליה כדי להאיר את המסלול שלה. חבל זוהר הוא הוכחה; אבני דרך מסמנות רצף. |
| `guide.step4` | Drag the mountain to pan, use the camera controls to switch views or zoom, and choose Fit world to bring every waypoint back into view. | גררו את ההר להזזה, השתמשו בפקדי המצלמה להחלפת תצוגה או לזום, ובחרו התאם עולם כדי להחזיר את כל נקודות הציון לתצוגה. |
| `guide.step5` | Move with Back, Level up, and Forward. Level up jumps to a waypoint the current one rests on, and Recent path shows where you have been. | ניווטו עם חזרה, עלה רמה וקדימה. עלה רמה עובר לנקודת ציון שהנוכחית נשענת עליה, והנתיב האחרון מציג את המסלול שעברתם. |
| `guide.step6` | On a phone, choosing a waypoint opens the Text tab; choose World to return to the mountain. | בטלפון, בחירת נקודת ציון פותחת את לשונית הטקסט; בחרו עולם כדי לחזור להר. |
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

- Hero: "A calm reader, and a mountain to climb."
- Hero paragraph: the Reader is the quiet Field Journal; Garden is now a realistic alpine climbing world, built from the same corpus and trails, where proofs are climbing ropes and items are waypoints on the mountain.
- Garden card: "Garden of Reasons — Alpine Climb", described as a realistic mountain world with snow peaks, pine forest, a switchback route, cairn waypoints, climbing-rope proofs, stepping-stone sequences, and a You are here token.
- Gallery notes: the Garden live frame is `garden-world.html`; the earlier flat `garden.html` remains available only as an earlier sketch.
