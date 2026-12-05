/** Text of the collection and carpet pages, copied exactly from legacy/build.mjs. */

export const collectionPage = {
  heading: 'Four designs, four dyes',
  lede: 'Every carpet here can be knotted in madder, indigo, turquoise or weld gold. Choose one to see it up close.',
  band: {
    heading: 'A carpet is best judged underfoot.',
    text: 'Viewings are by appointment.',
    link: { href: '/visit', label: 'Arrange a visit' },
  },
  seeCarpet: (name: string) => `See ${name}`,
} as const;

export const carpetPage = {
  title: (name: string) => `Gereh ${name}`,
  carpetLabel: (name: string, town: string) => `${name} carpet, ${town}`,
  hint: 'Move over the carpet, or tap it, to look at the knots.',
  visitLink: { href: '/visit', label: 'Arrange a visit' },
  facts: { design: 'Design', size: 'Size', knots: 'Knots drawn' },
  upClose: 'Up close',
  /** The three close crops. Field and center take their text from the carpet. */
  crops: {
    border: {
      title: 'Border',
      label: 'The corner of the border',
      text: 'A wide main band between two narrow guards, with rosettes and palmettes taking turns.',
    },
    field: { title: 'Field', label: 'Part of the field' },
    centre: { title: 'Center', label: 'The center of the carpet' },
  },
  room: {
    heading: 'In a room of 4 by 5 meters',
    lede: 'Drawn to scale from above, with the carpet in the middle of the floor.',
    label: (name: string) => `${name} to scale in a room 4 by 5 meters`,
    width: '4 m',
    length: '5 m',
  },
  collectionLink: 'The collection',
} as const;

const count = (n: number) => n.toLocaleString('en-US');

export const craftPage = {
  heading: 'One knot, then the next',
  lede: 'A pile carpet grows from the bottom of the loom upward, one row of knots at a time. Move the slider to weave this one.',
  weaveLabel: 'Weave the carpet',
  loomLabel: 'A carpet on the loom, partly woven, with warp threads above it',
  /** The slider's label, worked out as the demo does, with thousands separators. */
  rowCount: (row: number, rows: number, knots: number) =>
    `Row ${count(row)} of ${count(rows)}, ${count(knots)} knots tied`,
  knotsHeading: 'Two ways to tie it',
  knots: {
    symmetric: {
      title: 'Symmetric',
      label: 'Symmetric knot, seen from the end of the warps',
      text: 'The yarn crosses over both warps and its two ends come up together between them. Also called the Turkish knot. It is usual in Tabriz and Heriz.',
    },
    asymmetric: {
      title: 'Asymmetric',
      label: 'Asymmetric knot, seen from the end of the warps',
      text: 'The yarn goes right around one warp and only behind its neighbor. Also called the Persian knot. It is usual in Kashan and Qom.',
    },
  },
  knotsNote:
    'Both drawings look along the warps, which show as pale circles. The pile is at the top.',
  dyesLabel: 'Dyes',
  stepsHeading: 'From fleece to floor',
  band: {
    heading: 'Wool, root, leaf and patience.',
    text: 'See what they become.',
    link: { href: '/collection', label: 'The collection' },
  },
} as const;

export const townsPage = {
  heading: 'Four towns',
  lede: 'Persian designs carry the names of the places that made them known.',
  mapLabel: 'Tabriz and Heriz lie in the northwest of Iran. Qom and Kashan lie south of Tehran.',
  /** The note under the map, with the distance rounded to tens of kilometers. */
  mapNote: (km: number) =>
    `Placed by latitude and longitude. Tabriz to Kashan is about ${km} km in a straight line.`,
  seeCarpet: (name: string) => `See ${name}`,
  cropLabel: (name: string) => `Detail of the ${name} carpet`,
  band: {
    heading: 'The knot stayed the same.',
    text: 'How a carpet is made, row by row.',
    link: { href: '/craft', label: 'The craft' },
  },
} as const;

export const carePage = {
  heading: 'Made to outlive the house',
  lede: 'A hand-knotted carpet asks for little, as long as it gets it regularly.',
  band: {
    heading: 'Test first, on the back.',
    text: 'Press a damp white cloth on a hidden corner. If any color comes off, stop and take the carpet to a washer.',
  },
  spillsHeading: 'When something spills',
  columns: { spill: 'Spill', todo: 'What to do' },
  note: 'Avoid steam cleaners, bleach and strong detergents. For a full wash, use someone who washes hand-knotted wool carpets.',
} as const;

export const visitPage = {
  heading: 'Come and walk on one',
  lede: 'Viewings by appointment.',
  formHeading: 'Write to us',
  fields: {
    name: 'Your name',
    carpet: 'Carpet',
    when: 'A good day and time',
    room: 'Room size',
    note: 'Anything else',
    message: 'Your message',
    // Added in F12, with the dye field and real sending.
    email: 'Email',
    dye: 'Dye',
  },
  placeholders: { when: 'Thursday afternoon', room: '4 by 5 meters' },
  notSure: 'Not sure yet',
  carpetOption: (name: string, town: string) => `${name}, ${town}`,
  copy: 'Copy message',
  send: 'Send request',
  demoNote: 'This is a design demo: no one will write back. Requests are deleted after 30 days.',
  errors: {
    name: 'Please write your name.',
    email: 'Please write a valid email address.',
    tooLong: (max: number) => `Please keep this under ${max} characters.`,
  },
  sendFailed: 'Your request could not be sent. Copy the message and send it to the address above.',
  thanks: (name: string) => `Thank you, ${name}. Your request is saved.`,
  sendAnother: 'Send another',
  copied: 'Copied. Paste it into an email to the address on this page.',
  copyFailed: 'Select the text above and copy it.',
  band: {
    heading: 'Measure the floor first.',
    text: 'Note the length and width of the room, and where doors swing. Bring a photo in daylight, so the color can be matched to the light you live in.',
  },
} as const;

/** Where the home page camera looks. The first two are also the two scenes. */
export const viewIds = ['yard', 'room', 'carpet', 'weave'] as const;
export type ViewId = (typeof viewIds)[number];

export const homePage = {
  /** The hero's own header links. Wide screens add the four pages; phones show More instead. */
  nav: {
    carpets: { href: '#carpets', label: 'Carpets' },
    visit: { href: '#visit', label: 'Visit' },
    more: { href: '#pages', label: 'More' },
  },
  heading: 'Woven since the age of kings',
  text: 'Persian carpets, knotted by hand.',
  viewsLabel: 'View',
  views: { yard: 'The yard', room: 'The room', carpet: 'The carpet', weave: 'The weave' },
  /** The text alternatives of the two scenes, and of the drawn carpet shown without WebGL. */
  scenes: {
    yard: 'A 3D Persian courtyard with a turquoise pool. A grandmother drinks tea on a wooden takht, children play around the water, and a carpet unrolls in front of them. Use the left and right arrow keys to look around.',
    room: 'A 3D room in a Persian house, with carved wooden columns, colored glass windows, tiled walls, mirror-work niches, brass lanterns and a samovar, where a carpet unrolls across the floor. Use the left and right arrow keys to look around.',
    flat: 'A Persian carpet',
  },
  loom: {
    lines: ['Empires rose and fell around the loom.', 'The knot stayed the same.'],
    text: 'Wool, root, leaf and patience. Each carpet takes a weaver many months, and is made to outlive the house it enters.',
  },
  carpets: {
    heading: 'Four carpets',
    caption: 'Shown to scale. Choose one to lay it down.',
  },
  visit: {
    heading: 'Come and walk on one',
    text: 'See the carpets in person. Viewings are by appointment.',
    link: { href: '/visit', label: 'Plan a visit' },
  },
  pagesLabel: 'All pages',
  /** The page list at the bottom: the visit page is "Plan a visit" here. */
  visitPageLabel: 'Plan a visit',
} as const satisfies { views: Record<ViewId, string> } & Record<string, unknown>;

/** The page for an address with no page. Added in F14. */
export const notFoundPage = {
  title: 'Gereh Not found',
  heading: 'Not found',
  lede: 'There is no page at this address.',
  links: [
    { href: '/collection', label: 'See the collection' },
    { href: '/', label: 'Back to the home page' },
  ],
} as const;
