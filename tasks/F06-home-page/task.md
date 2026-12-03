# F06 Home page

**Depends on:** F03

## Goal

The whole home page except the 3D scene: hero text and controls, the loom section, the carpet rail, the visit section and the page list.

## Read first

The "Home" section of `docs/parity.md`, except "3D scenes". `legacy/site/index.html`, its CSS and its `relay`, rail and loom code. `client/CLAUDE.md`, The home scene.

## Build

- `CarpetChoice` context: carpet, dye and view, with the demo's starting values (Toranj, madder, yard). It sets the page dye.
- The hero: header with its own links and the More link on phones, heading, text, swatches and view buttons. Leave a placeholder where the scene goes, with the veil over it.
- The loom section: sticky, scroll-driven canvas that draws only when near the screen, redraws on scroll and resize through `requestAnimationFrame`, and redraws in the new dye.
- The rail: the four carpets to scale, which set carpet and default dye and scroll to the top.
- The visit section and the page list footer.

## Done when

- [ ] The page matches the legacy home page side by side at 375px and 1280px, apart from the scene.
- [ ] Scrolling through the loom section weaves the carpet as the demo does, in every dye.
- [ ] With reduced motion on, the loom section is not sticky and the carpet is fully woven.
- [ ] Choosing a carpet in the rail updates the swatches and scrolls up.
- [ ] Scrolling stays smooth with the performance panel open: no long tasks while scrolling the loom.
- [ ] The home parity items outside "3D scenes" are ticked.
