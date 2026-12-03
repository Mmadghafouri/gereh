# Gereh

A fictional Persian carpet shop's website, with an AI advisor that picks a carpet and dye for a visitor's room.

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

### The home page

**Scene**:
One of the two 3D places on the home page: the yard or the room.

**View**:
Where the home page camera looks: The yard, The room, The carpet or The weave. The last two work in either scene.

### The advisor

**Advisor**:
The AI on the home page that reads a visitor's description of a room and answers with a suggestion.
_Avoid_: Assistant, chatbot, recommender

**Suggestion**:
One answer from the advisor: one carpet, one dye, and a reason of one to three sentences.
_Avoid_: Advice (as a countable thing), recommendation, result

**Feedback**:
A visitor's thumbs up or down on one suggestion. A suggestion has at most one.
_Avoid_: Rating, vote

### Visits

**Visit request**:
What a visitor sends from the visit page to ask for a viewing: their details and, optionally, a carpet, a dye and the suggestion that led there.
_Avoid_: Visit (in code or numbers, where it reads as page traffic), booking, appointment

**Visit form**:
The form on the visit page that becomes a visit request when sent.

**Viewing**:
The appointment itself, in person at the shop. Used only in the site's own text.
