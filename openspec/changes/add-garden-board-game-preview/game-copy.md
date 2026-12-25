# Garden board game copy deck

This is the normative English and Hebrew copy deck for the `garden-game.html` preview. Hebrew follows the modern glossary and forbidden-lexicon policy in `add-hebrew-localization/hebrew-copy.md`: use טענה, הגדרה, אקסיומה, פוסטולט, למה, הגדרת רגש, and never the archaic forms גדר, משפט, באור, עיון, הפעליות, הפעלות, משיג, למוד, מופת, or מקרה. The Elwes source text stays English inside `lang="en" dir="ltr"` blocks.

## Header, turn bar, and resources

| Key | English | Hebrew |
| --- | --- | --- |
| `doc.title` | Garden of Reasons — A game of Spinoza's Ethics | גן הסיבות — משחק על האתיקה של שפינוזה |
| `brand.title` | Garden of Reasons | גן הסיבות |
| `brand.kicker` | A game of Spinoza's Ethics | משחק על האתיקה של שפינוזה |
| `header.newGame` | New game | משחק חדש |
| `header.readerLink` | Reader preview ↗ | תצוגת קורא ↗ |
| `language.group` | Language | שפה |
| `language.english` | English | English |
| `language.hebrew` | עברית | עברית |
| `round.label` | Round {n} | סבב {n} |
| `turn.active` | {name}'s turn | התור של {name} |
| `ap.label` | Actions {n} | פעולות {n} |
| `resources.aria` | Resources | משאבים |
| `resource.insight` | Insight | תובנה |
| `resource.clarity` | Clarity | צלילות |
| `resource.joy` | Joy | שמחה |
| `score.label` | Blessedness | אושר |

## Players, activity log, and rules

| Key | English | Hebrew |
| --- | --- | --- |
| `players.title` | Players | שחקנים |
| `players.inquirer` | Inquirer | החוקר |
| `players.friend` | Friend | חבר |
| `players.active` | Active | בתור |
| `players.waiting` | Waiting | ממתין |
| `players.order` | Turn order | סדר התורות |
| `players.score` | {n} blessedness | {n} אושר |
| `players.aria` | Players and turn order | שחקנים וסדר התורות |
| `log.title` | Activity log | יומן המהלך |
| `log.empty` | Roll the dice to begin. | הטילו את הקוביות כדי להתחיל. |
| `log.roll` | {name} rolled {a} and {b} — {ap} actions. | {name} הטיל {a} ו־{b} — {ap} פעולות. |
| `log.move` | {name} moved to {ref} (−1 action). | {name} עבר אל {ref} (פעולה אחת פחות). |
| `log.claim` | {name} claimed {ref}: +1 insight, +1 blessedness. | {name} כבש את {ref}: תובנה אחת ואושר אחד נוספים. |
| `log.trace` | {name} traced {ref}: +3 blessedness, +1 clarity, +1 joy, and a card. | {name} סימן את {ref}: 3 אושר, צלילות אחת, שמחה אחת וכרטיס נוספו. |
| `log.cardPlayed` | {name} played {card}. | {name} שיחק את הכרטיס {card}. |
| `log.cardGainAP` | +2 actions. | קבלתם 2 פעולות. |
| `log.cardDraw` | Drew a card. | שלפתם כרטיס. |
| `log.cardGainInsight` | +2 insight. | קבלתם 2 תובנות. |
| `log.cardGainBlessedness` | +2 blessedness. | הוספתם 2 לאושר. |
| `log.cardGainJoy` | +1 joy. | הוספתם 1 לשמחה. |
| `log.cardNoInsight` | Not enough insight for that card. | אין מספיק תובנה לכרטיס הזה. |
| `log.exchangeStudy` | {name} studied: traded 2 insight for a card. | {name} למד: החליף 2 תובנות בכרטיס. |
| `log.exchangeMeditate` | {name} meditated: traded 2 clarity for 2 actions. | {name} התבונן: החליף 2 צלילויות ב־2 פעולות. |
| `log.exchangeReflect` | {name} reflected: traded 2 joy for 1 blessedness. | {name} הרהר: החליף 2 שמחות באושר אחד. |
| `log.exchangeBlocked` | Not enough resources for that exchange. | אין מספיק משאבים להחלפה הזאת. |
| `log.endTurn` | {name} ended the turn. | {name} סיים את התור. |
| `log.turn` | {name}'s turn. | התור של {name}. |
| `log.trailComplete` | {name} completed the trail! | {name} השלים את המסלול! |
| `log.newGame` | A new climb begins on {trail}. | טיפוס חדש מתחיל במסלול {trail}. |
| `log.handFull` | Hand is full. | היד מלאה. |
| `log.noActions` | No actions left this turn. | אין פעולות נוספות בתור. |
| `log.rollFirst` | Roll the dice first. | הטילו קודם את הקוביות. |
| `log.claimBlocked` | Nothing to claim here. Trace the trail target instead. | אין כאן מה לכבוש. סמנו את יעד המסלול במקום. |
| `log.traceBlocked` | Stand on the next proof with at least 2 actions, then trace it. | צריך לעמוד על ההוכחה הבאה עם לפחות 2 פעולות כדי לסמן אותה. |
| `rules.trigger` | How to play | איך משחקים |
| `rules.title` | How to play | איך משחקים |
| `rules.step1` | Roll two dice to gain actions for the turn. | הטילו שתי קוביות כדי לקבל פעולות לתור. |
| `rules.step2` | Spend 1 action to move your token to a linked hex. Click a linked hex to move. | הוציאו פעולה אחת כדי להעביר את האסימון למשושה מחובר. לחצו על משושה מחובר כדי לזוז. |
| `rules.step3` | Stand on the next proof with 2 actions and choose Trace proof to earn blessedness and advance the trail. | עמדו על ההוכחה הבאה עם 2 פעולות ובחרו סימון הוכחה כדי לקבל אושר ולקדם את המסלול. |
| `rules.step4` | Claim other hexes for insight, play reason cards, exchange resources, then end your turn. When the trail is complete, the player with the most blessedness wins. | כבשו משושים אחרים לתובנה, שחקו כרטיסי תבונה, החליפו משאבים וסיימו את התור. כשהמסלול הושלם, השחקן עם הכי הרבה אושר מנצח. |
| `rules.close` | Got it | הבנתי |

## Board, terrain, inspection, and source drawer

| Key | English | Hebrew |
| --- | --- | --- |
| `board.aria` | Hex board of the Garden of Reasons | לוח המשושים של גן הסיבות |
| `board.title` | Proof map | מפת ההוכחות |
| `trail.label` | Trail | מסלול |
| `trail.next` | Next proof | ההוכחה הבאה |
| `trail.progress` | Stop {n} of {total} | תחנה {n} מתוך {total} |
| `trail.target` | Trail target | יעד המסלול |
| `trail.reward` | Reward: +3 blessedness, +1 clarity, +1 joy, 1 card | פרס: 3 אושר, צלילות אחת, שמחה אחת וכרטיס |
| `trail.complete` | Trail complete | המסלול הושלם |
| `trail.choose` | Choose trail | בחירת מסלול |
| `terrain.summit` | Snow peak | פסגת שלג |
| `terrain.river` | River valley | עמק נהר |
| `terrain.meadow` | Flowering meadow | אחו פורח |
| `terrain.forest` | Pine forest | יער אורנים |
| `terrain.observatory` | Star observatory | מצפה כוכבים |
| `hex.start` | Trailhead | ראש השביל |
| `hex.target` | Next proof | ההוכחה הבאה |
| `hex.claimedBy` | Claimed by {name} | נכבש על ידי {name} |
| `hex.tracedBy` | Traced by {name} | סומן על ידי {name} |
| `hex.stop` | Trail stop {n} | תחנה {n} במסלול |
| `inspect.default` | Choose a hex to inspect it. Roll the dice, then click a linked hex to move your token. | בחרו משושה כדי לבדוק אותו. הטילו את הקוביות ואז לחצו על משושה מחובר כדי להזיז את האסימון. |
| `read.open` | Open source | פתח נוסח |
| `read.close` | Back to game | חזרה למשחק |
| `type.proposition` | Proposition | טענה |
| `type.definition` | Definition | הגדרה |
| `type.axiom` | Axiom | אקסיומה |
| `type.postulate` | Postulate | פוסטולט |
| `type.lemma` | Lemma | למה |
| `type.emotion` | Emotion definition | הגדרת רגש |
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

## Dice, exchange, and objective

| Key | English | Hebrew |
| --- | --- | --- |
| `dice.title` | Dice tray | מגש הקוביות |
| `dice.prompt` | Roll to gain actions | הטילו כדי לקבל פעולות |
| `dice.rolled` | {ap} actions this turn | {ap} פעולות בתור |
| `dice.die.aria` | Die {n}: {value} | קובייה {n}: {value} |
| `dice.die.unknown` | Die {n}: not rolled | קובייה {n}: טרם הוטלה |
| `exchange.title` | Study & exchange | לימוד והחלפה |
| `exchange.aria` | Exchange resources | החלפת משאבים |
| `exchange.study` | Study | לימוד |
| `exchange.study.cost` | 2 insight | 2 תובנות |
| `exchange.study.gain` | Draw a card | שליפת כרטיס |
| `exchange.meditate` | Meditate | התבוננות |
| `exchange.meditate.cost` | 2 clarity | 2 צלילויות |
| `exchange.meditate.gain` | +2 actions | 2 פעולות נוספות |
| `exchange.reflect` | Reflect | הרהור |
| `exchange.reflect.cost` | 2 joy | 2 שמחות |
| `exchange.reflect.gain` | +1 blessedness | אושר נוסף |
| `objective.title` | Objective | משימה |
| `objective.trail` | Trail | מסלול |
| `objective.next` | Next proof | ההוכחה הבאה |
| `objective.deck` | Trail objective deck | חפיסת יעדי המסלול |

## Actions, hand, cards, and results

| Key | English | Hebrew |
| --- | --- | --- |
| `actions.aria` | Turn actions | פעולות התור |
| `action.roll` | Roll dice | הטל קוביות |
| `action.claim` | Claim | כיבוש |
| `action.trace` | Trace proof | סימון הוכחה |
| `action.end` | End turn | סיום התור |
| `action.roll.title` | Roll two dice to gain actions for this turn. | הטילו שתי קוביות כדי לקבל פעולות לתור. |
| `action.claim.title` | Spend 1 action: gain 1 insight and 1 blessedness. | הוציאו פעולה אחת: קבלו תובנה ואושר. |
| `action.trace.title` | Stand on the next proof with 2 actions: gain 3 blessedness, 1 clarity, 1 joy, and 1 card. | עמדו על ההוכחה הבאה עם 2 פעולות: קבלו 3 אושר, צלילות, שמחה וכרטיס. |
| `action.end.title` | Pass the turn to the other player. Unused actions are lost. | העבירו את התור לשחקן האחר. פעולות שלא נוצלו הולכות לאיבוד. |
| `hand.title` | Reason cards | כרטיסי תבונה |
| `hand.aria` | Hand of reason cards | כרטיסי התבונה ביד |
| `hand.empty` | No cards in hand. | אין כרטיסים ביד. |
| `hand.play` | Play | שחק |
| `hand.play.aria` | Play {card} | שחק את {card} |
| `hand.cost` | Cost: {n} insight | עלות: {n} תובנה |
| `hand.free` | Free | חינם |
| `hand.costAria` | Costs {n} insight | עולה {n} תובנה |
| `hand.type.axiom` | Axiom | אקסיומה |
| `hand.type.definition` | Definition | הגדרה |
| `hand.type.proposition` | Proposition | טענה |
| `hand.type.emotion` | Joy | שמחה |
| `card.sufficient-reason.name` | Sufficient Reason | סיבה מספקת |
| `card.sufficient-reason.desc` | Gain 2 actions. | קבלו 2 פעולות. |
| `card.clear-distinction.name` | Clear Distinction | הבחנה בהירה |
| `card.clear-distinction.desc` | Draw 1 card. | שלפו כרטיס אחד. |
| `card.common-notion.name` | Common Notion | מושג משותף |
| `card.common-notion.desc` | Gain 2 insight. | קבלו 2 תובנות. |
| `card.intuitive-glance.name` | Intuitive Glance | מבט אינטואיטיבי |
| `card.intuitive-glance.desc` | Gain 2 blessedness. | הוסיפו 2 לאושר. |
| `card.joyful-step.name` | Joyful Step | צעד משמח |
| `card.joyful-step.desc` | Gain 1 joy. | הוסיפו 1 לשמחה. |
| `end.title` | Trail complete! | המסלול הושלם! |
| `end.subtitle` | The proof has been traced from the first stone to the last. | ההוכחה סומנה מהאבן הראשונה ועד האחרונה. |
| `end.winner` | {name} wins with {score} blessedness. | {name} מנצח עם {score} אושר. |
| `end.tie` | A shared victory with {score} blessedness each. | ניצחון משותף: {score} אושר לכל אחד. |
| `end.again` | Play again | שחקו שוב |
| `end.scores` | Blessedness | אושר |
| `end.resources` | Resources | משאבים |
