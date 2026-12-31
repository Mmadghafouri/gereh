# Gereh

A fictional Persian carpet shop's website.

## Language

### The collection

**Carpet**:
One of the four designs in the collection: Toranj, Mahi, Setareh or Boteh. Any carpet can be knotted in any dye.
_Avoid_: Piece, rug, design (when the whole carpet is meant)

**Carpet id**:
The fixed lowercase key of a carpet (`toranj`, `mahi`, `heriz`, `boteh`), used in code, addresses, the API and the database.
_Avoid_: Piece id, slug

**Carpet name**:
The name a visitor reads. It equals the id capitalized, except for `heriz`, which is named Setareh.

**Town**:
The place a carpet's design comes from: Kashan, Tabriz, Heriz or Qom.

**Default dye**:
The dye a carpet is shown in when nothing else chooses one.

### Dyes

**Dye**:
One of four colorings a carpet can be knotted in: madder, indigo, turquoise and weld.
_Avoid_: Color, palette, variant

**Dye name**:
The name a visitor reads, lowercase in running text: "madder", "indigo", "turquoise", "weld gold".

**Chip color**:
The single color that stands for a dye: on its swatch, and on every dye-colored part of a page.

**Swatch row**:
The four round dye buttons under the label "Dyed in {dye name}", which choose the dye.
_Avoid_: Color picker, dye picker

**Dye band**:
A full-width section in the chosen dye's chip color, with a heading, a line of text and a link.
_Avoid_: Banner, words section

### Languages

**Language**:
English or Persian. English pages keep the site's addresses; Persian ones are the same addresses under `/fa`, read right to left. A page's language sets its text, its direction and its font.
_Avoid_: Locale (outside Next.js's own terms), translation (for a page)

**Language switch**:
"EN | فا" at the header's end: the page's own language underlined, and the other a link to the same page in that language.

### The home page

**Scene**:
One of the two 3D places on the home page: the yard or the room.

**View**:
Where the home page camera looks: The yard, The room, The carpet or The weave. The last two work in either scene.

### Visits

**Visit request**:
What a visitor sends from the visit page to ask for a viewing: their details and, optionally, a carpet and a dye.
_Avoid_: Visit (in code or numbers, where it reads as page traffic), booking, appointment

**Visit form**:
The form on the visit page that becomes a visit request when sent.

**Viewing**:
The appointment itself, in person at the shop. Used only in the site's own text.
