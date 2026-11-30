# Dev-only assets

Used only by dev screens (the dev-build Home hero, `app/_dev/gallery.tsx`, and the `/_dev/demo` product demo). Never shown to real users: production Home shows a designed empty state instead.

## gym-wall.jpg

- **Source:** [Boulderwand im DAV Kletterzentrum Bad Tölz 2026-02-14.jpg](https://commons.wikimedia.org/wiki/File:Boulderwand_im_DAV_Kletterzentrum_Bad_T%C3%B6lz_2026-02-14.jpg), Wikimedia Commons
- **Author:** [Strubbl](https://commons.wikimedia.org/wiki/User:Strubbl)
- **License:** [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
- **Changes:** downscaled to 1440×960 and re-encoded (JPEG q80) with all metadata stripped. This file is shared under the same CC BY-SA 4.0 license.
- **Why this photo:** a real indoor bouldering wall, which is what climbers will actually photograph: color-coded problems (yellow, purple, green, black, red, blue), volumes, and the matted floor line. No people (privacy rule). The warm plywood suits the cream brand, while the dark volumes and grey lower panel still give a mixed light/dark backdrop for glass contrast checks.
- **Demo data:** hold boxes, the yellow sample problem's beta and the stick-figure pose in `src/dev/demo/data.ts` and `app/index.tsx` were placed by hand on this exact photo. Replacing the photo means re-measuring them.
