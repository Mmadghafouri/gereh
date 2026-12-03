# Parity checklist

Everything the demo in `legacy/` does. The rebuild matches it item by item, unless a task says otherwise.

Tick an item only after comparing old and new side by side: at 375px and 1280px wide, in all four dyes where color is involved, and with reduced motion on where motion is involved. Run the old site with the `legacy` entry in `.claude/launch.json`.

Copy text exactly from `legacy/build.mjs` and `legacy/home-original.html`, including punctuation. Measurements below come from the old CSS. When this list and the old site disagree, the old site wins: fix the list.

## Every page

- [x] Colors: stone `#e7e3de` background, ink `#141a3c` text, soft `#4b4f68`, line `#c6c0b9`, warp `#d8cdbc` for loom and map backgrounds.
- [x] Marcellus for headings and brand, weight 400. Figtree 400/500/700 for body. Base size 1.125rem, line height 1.55.
- [x] Type scale: s2 1.3rem, s3 `clamp(1.9rem, 1.3rem + 2.2vw, 3rem)`, s4 `clamp(2.7rem, 1.5rem + 4vw, 5rem)`. Headings have balanced wrapping.
- [x] Content width 1200px, side padding 24px (more where the device has safe-area insets).
- [x] Links in navs grow a 1px underline on hover. The `link` style always shows it.
- [x] Focus ring: 2px solid current color, 4px offset.
- [x] Square corners on buttons, fields and panels. Only the dye chips, the slider thumb and the magnifier are round. (F02 checked all but the magnifier, which F04 builds.) Buttons are at least 48px tall, swatches 44px.
- [x] Smooth scrolling to anchors.
- [x] Reduced motion: no smooth scroll, no transitions.
- [ ] No sideways scrolling at any width.
- [ ] Page titles: `Gereh Carpets` for home, `Gereh Collection`, `Gereh Craft`, `Gereh Towns`, `Gereh Care`, `Gereh Visit`, and `Gereh {name}` for a carpet. (F02 set home and the five inner pages; F04 ticks this with the carpet pages.)

## Dyes

| id | name shown | chip color | text on it |
|---|---|---|---|
| madder | madder | `#9c1c2a` | `#f7ecd6` |
| indigo | indigo | `#1f2f66` | `#f7ecd6` |
| turquoise | turquoise | `#2a7274` | `#f7ecd6` |
| weld | weld gold | `#c8933b` | `#1b1420` |

- [x] The swatch row: round 24px chips in 44px buttons with `aria-pressed`, each labeled with its name. The chosen one gets a stone ring inside an ink ring.
- [x] "Dyed in {name}" above the row changes with the choice.
- [x] Choosing a dye changes `--dye` and `--on-dye`. Colored bands fade to the new color over 0.8s.

## Carpet drawing

- [ ] Every carpet is drawn in code, knot by knot: four designs (toranj, mahi, heriz, boteh), any of four dyes, with uneven color bands (abrash), pile texture and a fringe at each end.
- [ ] The output is identical to the old code for the same design, dye and size.
- [ ] Many carpets on one page are drawn one at a time, so the page stays responsive while they appear.
- [ ] Each canvas keeps the carpet's shape before it is drawn, so nothing jumps.

## Inner page header and footer

- [x] Header: brand "Gereh" linking home, then Collection, Craft, Towns, Care, Visit. The current page's link is underlined and marked current. Carpet pages mark Collection. Deliberate change: the demo used `aria-current="page"` there too; the rebuild uses `aria-current="true"` for Collection on carpet pages, so screen readers don't say the visitor is on Collection.
- [x] Below 800px the nav gaps shrink to 1.3rem, and below 560px to 1rem with smaller text.
- [x] Footer: brand, "Viewings by appointment" and the email on two lines, a two-column list (Home plus the five pages), and "Design demo. The carpets and their details are examples."

## Home

### Hero

- [ ] Full-width 3D scene behind the text. Height `clamp(600px, 92vh, 860px)`, and 880px below 800px.
- [ ] A pale veil keeps the text readable: from the left on wide screens, from the top on narrow ones.
- [ ] Header: brand "Gereh" (to the top), Carpets and Visit (to their sections). Wide screens add Collection, Craft, Towns, Care. Below 800px those four are replaced by More, which jumps to the page list at the bottom.
- [ ] "Woven since the age of kings", then "Persian carpets, knotted by hand.", then the swatch row.
- [ ] View buttons: The yard, The room, The carpet, The weave. The chosen one is ink and underlined, the others soft.

### 3D scenes

- [ ] Yard: porch with colored-glass windows and wooden columns, side walls, wind tower, cypresses, garden beds, pomegranate trees, geraniums, a turquoise pool with fish and a fountain, two carpets hanging from the porch beam, a grandmother drinking tea on a wooden takht, three children, and the chosen carpet.
- [ ] Room: built the first time it is opened. Brick floor with glazed insets, pointed arches, colored-glass windows with colored light on the floor, mirror mosaic, star-and-cross tiles, niches, painted cornice, carved columns, cushions in carpet weave, lit brass lanterns, a samovar with tea glasses, pomegranates in a copper bowl, and the chosen carpet.
- [ ] "The carpet" looks down on the carpet. "The weave" moves in close. Both work in either scene.
- [ ] The camera glides to each new view instead of jumping.
- [ ] Drag to look around (left and right a little, up and down a little), or use the left and right arrow keys when the scene has focus. With no input, the view sways slowly, except in "The carpet".
- [ ] Wide (over 800px) and narrow framing differ: the scene shifts right on wide screens and down on narrow ones.
- [ ] A new carpet or dye unrolls along the floor over about 3 seconds. On first load the unroll starts part way.
- [ ] Living details: children run round the pool, the third child shifts its legs, the grandmother turns her head, a watermelon bobs in the pool, fish swim, the fountain sprays, the water ripples, hanging carpets sway.
- [ ] Each scene has the old text alternative, including the arrow-key hint.
- [ ] Animation stops while the scene is off screen or the tab is hidden, and resumes after.
- [ ] Reduced motion: the carpet appears already unrolled, nothing moves, and the camera jumps.
- [ ] Without WebGL: a drawn carpet with a soft shadow sits where the scene was, and the view buttons are hidden.
- [ ] Screens under 860px wide draw the carpet with fewer knots.

### Loom section

- [ ] A tall section (210vh) whose content stays fixed while you scroll through it.
- [ ] Warp threads fill the background. The Toranj, in the chosen dye, rises from the bottom as you scroll, with a pale line at the top of the woven part.
- [ ] Text, centered, on a soft glow: "Empires rose and fell around the loom." and "The knot stayed the same." on separate lines, then the paragraph.
- [ ] The carpet is drawn only when the section comes near the screen.
- [ ] Reduced motion: normal height, nothing fixed, carpet fully woven.

### Four carpets

- [ ] Heading "Four carpets". The four carpets drawn to scale with each other, in their default dyes, in one row (two columns below 800px).
- [ ] Each shows its name, then "{town}, {length} × {width} m".
- [ ] Hover lifts the carpet 6px.
- [ ] Choosing one puts it in the scene in its default dye, returns to the current scene's own view (The yard or The room, even from The carpet or The weave), and scrolls back to the top.
- [ ] Caption "Shown to scale. Choose one to lay it down."

### Visit section and page list

- [ ] "Come and walk on one", then "See the carpets in person. Viewings are by appointment.", the Plan a visit button (dye colored, ink on hover) linking to the visit page, and the email.
- [ ] The design demo note.
- [ ] Page list footer: Collection, Craft, Towns, Care, Plan a visit.

## Collection

- [ ] "Four designs, four dyes" and its lede.
- [ ] One row per carpet: name, "{town}, {size}", a "See {name}" link, and the carpet in all four dyes. Each one links to that carpet in that dye, and lifts on hover.
- [ ] Four across, two across below 560px. Rows stack below 800px.
- [ ] Dye band: "A carpet is best judged underfoot.", "Viewings are by appointment.", link to the visit page.

## Carpet page (four of them)

- [ ] The large carpet. Moving over it, or tapping it, shows a round 190px magnifier with the knots, which hides when the pointer leaves.
- [ ] Name, lede, swatches. The dye comes from the address and changes the whole page's dye color. Choosing a dye updates the address without adding history.
- [ ] Facts: Design (town), Size, Knots drawn ("{across} across, {down} down, {total} in all", with thousands separators).
- [ ] "Move over the carpet, or tap it, to look at the knots." and an "Arrange a visit" link.
- [ ] The text column stays in view while scrolling on wide screens.
- [ ] Up close: border, field and center crops of the carpet, with their captions. They follow the dye.
- [ ] "In a room of 4 by 5 meters": the carpet to scale on a plank floor inside a room outline, labeled 4 m and 5 m.
- [ ] Links to the previous carpet, the collection and the next carpet, in a loop.

## Craft

- [ ] "One knot, then the next" and its lede.
- [ ] The loom: frame, warp threads, the Toranj woven up to the slider's row, yarn bobbins hanging above, and the row being worked. The slider starts at 42%.
- [ ] "Row {n} of {total}, {knots} knots tied" updates with the slider.
- [ ] The slider: 3px ink track, dye-colored thumb with stone and ink rings, 44px touch height.
- [ ] Two knot drawings (symmetric, asymmetric) with captions and the note beneath.
- [ ] Four dye panels in their own colors. Two across below 800px.
- [ ] "From fleece to floor": six steps in three columns, two below 800px, one below 560px.
- [ ] Dye band linking to the collection.

## Towns

- [ ] "Four towns" and its lede.
- [ ] Map: latitude lines 34° to 38° N and longitude lines 46° to 53° E. Every line is labeled except 46° E. Each town placed by its real coordinates with a small drawing of its carpet and its name. Tehran as a dot. A dashed line joins Tabriz, Heriz, Qom and Kashan.
- [ ] Under the map: the straight-line distance from Tabriz to Kashan, worked out from the coordinates.
- [ ] One section per town: name, text, link to its carpet, and a close crop of the carpet. The crop alternates sides on wide screens.
- [ ] Dye band linking to the craft page.

## Care

- [ ] "Made to outlive the house" and its lede.
- [ ] Six tips in two columns, one below 800px.
- [ ] Dye band: "Test first, on the back." with its text.
- [ ] "When something spills": a six-row table. Below 560px each row becomes a stacked block and the column headings hide.
- [ ] The closing note about steam cleaners.

## Visit

- [ ] "Come and walk on one", "Viewings by appointment.", the email.
- [ ] Form: name, carpet (Not sure yet, or one of four), a good day and time, room size, anything else.
- [ ] The message is written live from the fields into a text box the visitor can also edit.
- [ ] "Copy message" copies it and confirms. If copying fails, the text is selected for manual copying.
- [ ] The note that the page does not send email.
- [ ] Dye band: "Measure the floor first." with its text.

F11 replaces the copy step with real sending. Until then, match the old form.
