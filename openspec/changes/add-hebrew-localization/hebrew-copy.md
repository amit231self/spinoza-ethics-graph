# Modern Hebrew copy and terminology

This file is the normative Hebrew copy deck for the EN/HE localization. Runtime UI strings, reference labels, study aids, and trail copy MUST use these terms. Do not substitute archaic Spinoza-translation vocabulary.

The source text of the *Ethics* remains the English Elwes translation in this change. Only interface copy and study aids are Hebrew.

## 1. Normative terminology

### 1.1 Parts

| English | Hebrew |
| --- | --- |
| Part I — Concerning God | חלק א׳ — על אלוהים |
| Part II — On the Nature and Origin of the Mind | חלק ב׳ — על טבע הנפש ומקורה |
| Part III — On the Origin and Nature of the Emotions | חלק ג׳ — על מקור הרגשות וטבעם |
| Part IV — Of Human Bondage, or the Strength of the Emotions | חלק ד׳ — על שעבוד האדם, או על כוחם של הרגשות |
| Part V — Of the Power of the Understanding, or of Human Freedom | חלק ה׳ — על עוצמת השכל, או על חירות האדם |

### 1.2 Item types and source groups

| English | Hebrew | Notes |
| --- | --- | --- |
| Definition | הגדרה | Not גדר |
| Axiom | אקסיומה | Plural: אקסיומות |
| Postulate | פוסטולט | Plural: פוסטולטים |
| Lemma | למה | Plural: למות |
| Proposition | טענה | Not משפט |
| Definition of an emotion | הגדרת רגש | Item type `emotion` |
| Definitions of the Emotions | הגדרות הרגשות | Group heading |
| General Definition of the Emotions | הגדרה כללית של הרגשות | `III-E-GENERAL` |
| Proof | הוכחה | |
| Another proof | הוכחה נוספת | |
| Corollary | מסקנה | |
| Scholium | סקוליום | A short gloss may say „הערת פרשנות” |
| Note | הערה | |
| Explanation | הסבר | |
| Statement | ניסוח | Section heading for the item text |
| Footnote | הערת שוליים | Plural: הערות שוליים |
| Definitions / Axioms / Propositions / Postulates | הגדרות / אקסיומות / טענות / פוסטולטים | |
| Opening definitions / Opening axioms | הגדרות פתיחה / אקסיומות פתיחה | Part II groups |
| Motion and rest | תנועה ומנוחה | Part II group |
| Modes of one body | אופנים של גוף אחד | Part II group |
| Compound bodies | גופים מורכבים | Part II group |

### 1.3 Philosophical terms used in study aids

| English | Hebrew | Avoid |
| --- | --- | --- |
| Substance | עצם | חומר |
| Attribute | תואר | משיג, תכונה as the technical term |
| Mode | אופן | מקרה |
| God | אלוהים | אלהים as the UI spelling |
| Nature | טבע | |
| Mind | נפש | רוח, תודעה as the technical term |
| Body | גוף | |
| Idea | אידיאה | רעיון as the technical term |
| Understanding / Intellect | שכל | בינה as the faculty in the Part V title |
| Reason | תבונה | הגיון as the faculty |
| Emotion / Affect | רגש | הפעליות, הפעלות, יצר |
| Freedom | חירות | חופש as the technical term |
| Blessedness | אושר | ברכה as the technical term |
| Bondage | שעבוד | עבדות |
| Virtue | מידה טובה | סגולה |
| Joy | שמחה | |
| Sadness | עצבות | |
| Desire | תשוקה | |
| Love / Hatred | אהבה / שנאה | |
| Striving to persist | השאיפה להתמיד | |
| Effect / Cause | תולדה / סיבה | |
| Intuitive understanding | הבנה אינטואיטיבית | |
| Intellectual love of God | אהבה שכלית לאלוהים | |

### 1.4 Forbidden archaic lexicon

These terms MUST NOT appear in Hebrew application copy, reference labels, trail copy, empty states, or messages. They may appear only in this file's „Avoid” column and in tests that check their absence.

| Archaic or misleading term | Why it is avoided | Use instead |
| --- | --- | --- |
| גדר | Archaic translation of *definitio* | הגדרה |
| משפט (for proposition) | Means sentence or theorem in modern Hebrew and is ambiguous | טענה |
| באור | Archaic translation of *explicatio* / scholium | הסבר or סקוליום |
| עיון | Archaic label for a scholium | סקוליום or הערה |
| הפעליות, הפעלות | Archaic translation of *affectus* | רגשות |
| משיג | Archaic translation of *attributum* | תואר |
| מקרה (for mode) | Means accident or chance in modern Hebrew | אופן |

Other archaic forms from the 1885 Rubin and 1924 Klatzkin translations (for example תולדה as a label for a corollary, למוד for proposition, מופת for proof) MUST NOT be used as interface labels. תולדה may appear only in its modern sense „effect” inside a Hebrew study prompt.

## 2. Reference notation

Hebrew references use Hebrew Part letters with geresh, Arabic numerals, and the modern type name. Canonical data IDs and URL `node` values stay unchanged (`I-P11`, `II-A6`, `III-E12`).

| Item | Hebrew reference |
| --- | --- |
| Part I, Proposition 11 | `א׳ · טענה 11` |
| Part I, Definition 3 | `א׳ · הגדרה 3` |
| Part I, Axiom 4 | `א׳ · אקסיומה 4` |
| Part II, Postulate 1 | `ב׳ · פוסטולט 1` |
| Part II, Lemma 1 | `ב׳ · למה 1` |
| Part III, Emotion definition 12 | `ג׳ · הגדרת רגש 12` |
| Part III, General Definition | `ג׳ · הגדרה כללית` |

Repeated printed labels are disambiguated with the localized group name. For example, Part II's `II-A6` (printed „Axiom I”, group „motion and rest”) displays as `ב׳ · אקסיומה 1 (תנועה ומנוחה)`, and `II-A8` displays as `ב׳ · אקסיומה 1 (אופנים של גוף אחד)`.

Part filter buttons show `א׳`, `ב׳`, `ג׳`, `ד׳`, `ה׳` with accessible names `חלק א׳` through `חלק ה׳`.

## 3. Interface copy deck

### 3.1 Document and header

| Key | Hebrew |
| --- | --- |
| `brand.title` | אתיקה |
| `brand.kicker` | שפינוזה · 1677 |
| `brand.subtitle` | האתיקה של שפינוזה, מחוברת |
| `document.title` | אתיקה — האתיקה של שפינוזה, מחוברת |
| `document.description` | אתיקה היא קורא מודרך ומחובר לאתיקה של שפינוזה: מעקב אחר כל הפניה בהוכחות בכל חמשת החלקים. |
| `language.group` | שפה |
| `language.english` | English |
| `language.hebrew` | עברית |

The two language buttons always show their own language's name (`English`, `עברית`) with the matching `lang` attribute.

### 3.2 Shell, tabs, and loading

| Key | Hebrew |
| --- | --- |
| `tabs.list` | חלוניות התצוגה |
| `tabs.graph` | גרף |
| `tabs.text` | טקסט |
| `skip.ready` | דלג לחלונית הקריאה |
| `skip.loading` | דלג להודעת טעינת הנוסח |
| `load.loading` | טוען את נוסח האתיקה… |
| `load.error` | לא ניתן היה לטעון את נוסח האתיקה. |
| `load.retry` | נסה שוב |

### 3.3 Graph and navigation

| Key | Hebrew |
| --- | --- |
| `filters.label` | הצג חלקים |
| `filters.part` | חלק {part} |
| `filters.all` | הצג את כל החלקים |
| `graph.aria` | גרף ההוכחות |
| `graph.controls.depth` | עומק |
| `graph.depth` | עומק {n} |
| `graph.zoomIn` | זום פנימה |
| `graph.zoomOut` | זום החוצה |
| `graph.fit` | התאם גרף |
| `graph.reset` | אפס תצוגה |
| `graph.legend` | מקרא קשתות |
| `graph.legend.proof` | הוכחה |
| `graph.legend.sequence` | רצף |
| `graph.hint` | גרור את הרקע להזזה. רחף מעל כרטיס כדי לעקוב אחר הקישורים שלו. צבוט, גלגל או השתמש בפקדים לזום. |
| `graph.inFocus` | במוקד |
| `graph.previous` | הקודם |
| `graph.empty.up` | אין פריטים מוקדמים |
| `graph.empty.down` | אין עדיין פריטים שתלויים בזה |
| `graph.node.aria` | חלק {part} {label} ({id}), {role} |
| `graph.role.up` | פריט מוקדם |
| `graph.role.focus` | הפריט במוקד |
| `graph.role.down` | פריט שתלוי בו |
| `graph.role.previous` | הפריט הקודם |
| `nav.group` | ניווט בין פריטים |
| `nav.back` | חזרה |
| `nav.back.aria` | חזרה בהיסטוריית הניווט |
| `nav.forward` | קדימה |
| `nav.forward.aria` | קדימה בהיסטוריית הניווט |
| `nav.levelUp` | עלה רמה |
| `nav.levelUp.empty` | אין פריטים מוקדמים ישירים |
| `nav.levelUp.single` | עלה אל {ref} |
| `nav.levelUp.many` | בחר פריט מוקדם |
| `nav.levelUp.close` | סגור את רשימת הפריטים המוקדמים |
| `nav.levelUp.menu` | בחר פריט מוקדם |
| `nav.levelUp.menuTitle` | עלה לפריט מוקדם |
| `nav.kind.proof` | הוכחה |
| `nav.kind.sequence` | רצף |
| `path.label` | הנתיב האחרון |
| `path.via.start` | התחלה |
| `path.via.proof` | דרך הוכחה |
| `path.via.sequence` | דרך רצף |
| `path.via.note` | דרך הערה |
| `path.via.step` | דרך שלב במסלול |
| `path.via.jump` | דרך דילוג |
| `path.chip.aria` | {ref}: {title}, {via} |
| `notice.unknown` | ההפניה „{ref}” לא נמצאה. מוצג {fallback} במקום. |
| `notice.unknownEmpty` | ההפניה שצוינה ריקה. מוצג {fallback} במקום. |
| `notice.hidden.one` | חיבור אחד מוסתר בגלל סינון החלקים. |
| `notice.hidden.many` | {n} חיבורים מוסתרים בגלל סינון החלקים. |

### 3.4 Search

| Key | Hebrew |
| --- | --- |
| `search.label` | חיפוש באתיקה |
| `search.placeholder` | חפש באתיקה |
| `search.results` | תוצאות החיפוש |
| `search.prompt` | חפש לפי הפניה, חלק, סוג או טקסט. |
| `search.noResults` | לא נמצאו פריטים מתאימים. |

Hebrew search MUST accept `חלק א טענה 11`, `א׳ טענה 11`, `א טענה 11`, `טענה 11`, and type words `טענה`, `הגדרה`, `אקסיומה`, `פוסטולט`, `למה`, `הגדרת רגש`, as well as the English forms `I P11`, `1p11`, `IP11`, `Part I Proposition 11`.

### 3.5 Guided trails

| Key | Hebrew |
| --- | --- |
| `trail.section` | מסלולים מודרכים |
| `trail.progress` | שלב {n} מתוך {total} |
| `trail.complete` | המסלול הושלם. |
| `trail.previous` | הקודם |
| `trail.next` | הבא |
| `trail.explore` | חקור בחופשיות |

#### The Geometrical Method — השיטה הגאומטרית

Purpose: עקבו אחר הגדרה דרך שרשרת הוכחות על עצם ועל קיום הכרחי.

| Stop | Prompt |
| --- | --- |
| `I-D3` | מה ההבדל בין להיות קיים בפני עצמו לבין להיות מושג מתוך עצמו? |
| `I-P2` | מצאו היכן ההוכחה נעזרת בהגדרת העצם כדי לשלול את האפשרות להשיג עצם אחד מתוך עצם אחר. |
| `I-P6` | איך חוסר המשותף מונע מעצם אחד להוליד עצם אחר? קראו את המסקנה כדי לראות עד כמה שפינוזה מרחיק את הטענה. |
| `I-P7` | איך שלילת סיבה חיצונית מובילה את שפינוזה לקבוע שהקיום שייך לטבעו של העצם? |
| `I-P11` | בהוכחה הראשונה, איזו סתירה נובעת אם מקבלים את טענה 7 אך שוללים את קיומו של אלוהים? |

#### Mind and Body — נפש וגוף

Purpose: עקבו אחר הסדר המשותף של אידיאות ושל דברים, ואיך הוא מסביר מה שנפש מגולמת תופסת.

| Stop | Prompt |
| --- | --- |
| `I-A4` | מה ידיעת התולדה דורשת לדעת על הסיבה שלה? שמרו על הקשר הזה לקראת ההוכחה הבאה. |
| `II-P7` | בהערה: מה הופך את המעגל ואת האידיאה של המעגל לדבר אחד ולא לשניים? |
| `II-P9` | למה שפינוזה מסביר אידיאה מסוימת באמצעות אידיאה מסוימת אחרת, ולא באמצעות אלוהים כשהוא נתפס כאינסופי? |
| `II-P12` | מה הנפש חייבת לתפוס אם משהו קורה למושא של האידיאה שמרכיבה אותה? |
| `II-P13` | מה היה חסר בחוויה שלנו אם הגוף שלנו לא היה המושא של האידיאה שמרכיבה את הנפש שלנו? |

#### The Life of the Emotions — חיי הרגשות

Purpose: עקבו אחר השאיפה להתמיד אל תוך תשוקה, אהבה ושנאה, ואל תוך הקשרים שמעצבים אותן.

| Stop | Prompt |
| --- | --- |
| `III-P6` | למה ההוכחה נעזרת בסיבות חיצוניות כשמסבירים את השאיפה של דבר להתמיד בקיומו? |
| `III-P7` | מה משתנה אם השאיפה של דבר היא המהות שלו עצמו, ולא כוח שנוסף לו? |
| `III-P9` | בהערה: מה הופך תיאבון לתשוקה? לפי שפינוזה, אנחנו שופטים שמשהו טוב לפני שאנחנו משתוקקים לו או אחרי? |
| `III-P12` | למה דמיון של משהו שעוזר לגוף מחזק גם את כוח החשיבה של הנפש? |
| `III-P13` | בהערה: מה האידיאה של סיבה חיצונית מוסיפה לעונג או לכאב, והופכת אותם לאהבה או לשנאה? |
| `III-P15` | חשבו על ריח או צליל ניטרלי. איך שילוב קודם יכול להפוך אותו עכשיו לנעים או כואב? |

#### Freedom and Blessedness — חירות ואושר

Purpose: עקבו אחר הקשר בין הבנה אינטואיטיבית, אהבה שכלית וחירות מאחיזת הרגשות.

| Stop | Prompt |
| --- | --- |
| `V-P27` | למה הבנה באמצעות ידיעה מהסוג השלישי מפיקה את שביעות הרצון הגבוהה ביותר של הנפש? |
| `V-P32` | איך המסקנה מבדילה בין אהבה שכלית לאלוהים לבין אהבה שמבוססת על דמיון של אלוהים כנוכח? |
| `V-P36` | איך האהבה של הנפש לאלוהים יכולה להיות חלק מהאהבה של אלוהים לעצמו? שימו לב לאופן שבו ההוכחה מתארת את הפעילות של הנפש. |
| `V-P37` | למה שלילת האהבה השכלית שקולה, לפי ההוכחה של שפינוזה, להפיכת אמת לשקר? |
| `V-P38` | איך הבנה מרובה יותר באמצעות התבונה והאינטואיציה הופכת את הנפש לפחות נתונה לרגשות מזיקים ופחות מפחדת מהמוות? |
| `V-P42` | שפינוזה אומר שהאושר הוא המידה הטובה עצמה, לא השכר עליה. לאיזה כיוון ההוכחה טוענת שהקשר בין שמחה לשליטה עצמית פועל? |

### 3.6 Reading panel, source notice, and connection lists

| Key | Hebrew |
| --- | --- |
| `reading.aria` | חלונית הקריאה |
| `reading.source.aria` | נוסח המקור |
| `reading.source.notice` | נוסח המקור מוצג באנגלית (תרגום אלווס, 1883). |
| `section.statement` | ניסוח |
| `section.proof` | הוכחה |
| `section.anotherProof` | הוכחה נוספת |
| `section.corollary` | מסקנה |
| `section.scholium` | סקוליום |
| `section.note` | הערה |
| `section.explanation` | הסבר |
| `section.footnotes` | הערות שוליים |
| `connections.dependsOn` | נשענת על |
| `connections.leadsTo` | מובילה אל |
| `connections.mentioned` | מוזכרת בהערות |
| `connections.dependsOn.empty` | אין תלויות הוכחה. |
| `connections.leadsTo.empty` | אין עדיין פריטים שתלויים בזה. |
| `connections.mentioned.empty` | אין אזכורים בהערות. |
| `connection.kind.proof` | הפניה בהוכחה |
| `connection.kind.sequence` | הפניה ברצף |
| `connection.kind.mention` | אזכור בהערה |
| `connection.filtered` | מסונן |
| `connection.mention.incoming` | מפנה לפריט הזה |
| `connection.mention.outgoing` | הפריט הזה מפנה אליו |
| `evidence.proof` | הוכחה |
| `evidence.sequence` | רצף |
| `evidence.note` | הערה |
| `evidence.explanation` | הסבר |
| `evidence.scholium` | סקוליום |
| `evidence.footnote` | הערת שוליים |
| `evidence.statement` | ניסוח |
| `evidence.anotherProof` | הוכחה נוספת |
| `evidence.corollary` | מסקנה |

Connection entry headings use localized item labels (for example `טענה 7`), not the English `printedLabel`. Empty lists keep their counts at zero.

### 3.7 Type labels and legends

| Key | English | Hebrew |
| --- | --- | --- |
| `type.proposition` | Proposition | טענה |
| `type.definition` | Definition | הגדרה |
| `type.axiom` | Axiom | אקסיומה |
| `type.postulate` | Postulate | פוסטולט |
| `type.lemma` | Lemma | למה |
| `type.emotion` | Emotion definition | הגדרת רגש |
| `graph.legend.types` | Item types | סוגי פריטים |
| `graph.legend.edges` | Link types | סוגי קישורים |

The legend lists all six type labels with their colored dots: steel blue Proposition, forest green Definition, violet Axiom, burnt orange Postulate, ochre-brown Lemma, and mulberry Emotion definition.

### 3.8 Orientation: Start here and How to move

| Key | English | Hebrew |
| --- | --- | --- |
| `start.kicker` | Start here | מתחילים כאן |
| `start.cta` | Start the trail | התחל במסלול |
| `start.cta.aria` | Start {title} | התחל את {title} |
| `start.other` | Other trails | מסלולים אחרים |
| `start.other.hide` | Hide other trails | הסתר מסלולים אחרים |
| `start.hint` | Pick a trail to begin, or click any card in the graph. | בחרו מסלול כדי להתחיל, או לחצו על כרטיס בגרף. |
| `guide.trigger` | How to move | איך זזים כאן? |
| `guide.region` | How to move | איך זזים כאן? |
| `guide.step1` | Start here: pick a guided trail, or search for a proposition or definition. | מתחילים כאן: בחרו מסלול מודרך, או חפשו טענה או הגדרה בחיפוש. |
| `guide.step2` | Click a card in the graph to move there. The graph recenters and the reading panel opens the text. | לחצו על כרטיס בגרף כדי לעבור אליו. הגרף מתמקד בו וחלונית הקריאה מציגה את הטקסט. |
| `guide.step3` | Hover a card to trace its links. A solid line is a proof; a dashed line is a sequence. | רחפו מעל כרטיס כדי לעקוב אחר הקישורים שלו. קו מלא הוא הוכחה, קו מקווקו הוא רצף. |
| `guide.step4` | Move with Back, Level up, and Forward. Level up goes to a prerequisite the current item rests on, and Recent path shows where you have been. | ניווטו עם חזרה, עלה רמה וקדימה. עלה רמה עולה לפריט מוקדם שהפריט הנוכחי נשען עליו, והנתיב האחרון מציג את המסלול שעברתם. |
| `guide.step5` | On a phone, choosing an item opens the Text tab automatically; choose Graph to return to the graph. | בטלפון, בחירת פריט פותחת אוטומטית את לשונית הטקסט; בחרו גרף כדי לחזור אל הגרף. |

The Start here card features The Geometrical Method by default. Opening Other trails reveals Mind and Body, The Life of the Emotions, and Freedom and Blessedness. The featured and other trail titles, purposes, and prompts are the four translations in section 3.5.

## 4. Style notes

- Use gender-neutral plural imperatives where practical (`מצאו`, `קראו`, `חשבו`, `שמרו`, `שימו לב`). Short action buttons use the standard modern singular imperative (`הצג`, `חפש`, `נסה שוב`, `חקור בחופשיות`, `עלה רמה`).
- Use Hebrew geresh for Part letters (`א׳`–`ה׳`), Arabic numerals for item numbers, and the maqaf (`־`) only where it is idiomatic. Do not add niqqud to interface copy.
- Use `אלוהים` (not `אלהים`) and `רגשות` (not `הפעליות`) consistently.
- English source text, English statements in path/menu snippets, and the native names `English` and `עברית` are the only English content allowed in Hebrew mode.
- The Hebrew translation is original interface copy written for this project. It does not reproduce Yirmiyahu Yovel's 2003 Hebrew translation or any other copyrighted translation.
