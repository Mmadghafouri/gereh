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
