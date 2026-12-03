# Logo files for the app

The app is already set up for these files (`app.json`). Export each one
as a PNG with the exact name below and replace the file of that name in
`assets/images/`. A new native build picks them up (an EAS Update
does not).

## Files

| File | Size (px) | Background | Logo |
|---|---|---|---|
| `icon.png` | 1024 x 1024 | Opaque, fills the square | Full colour |
| `android-icon-foreground.png` | 1080 x 1080 | Transparent | Full colour, inside the 660 safe circle |
| `android-icon-background.png` | 1080 x 1080 | Opaque | None (see below) |
| `android-icon-monochrome.png` | 1080 x 1080 | Transparent | Solid white, inside the 660 safe circle |
| `splash-icon.png` | 1024 x 1024 | Transparent | White, inside the circle that touches the edges |
| `notification-icon.png` | 96 x 96 | Transparent | Solid white, 8 px padding |

`icon.png` must be exactly square, with no rounded corners and no
transparent pixels. Android adds its own mask.

If the icon background is a plain colour, skip `android-icon-background.png`
and send the hex code instead. It goes in `android.adaptiveIcon.backgroundColor`,
and the `backgroundImage` line comes out of `app.json`.

## Templates

Open these in Figma, Illustrator or Inkscape and put the logo on a layer
above them. Hide the `GUIDES` and `PREVIEW` groups before exporting.

- `adaptive-icon-1080.svg` for the three `android-icon-*` files. The outer
  180 px gets cropped, and launchers cut the icon into a circle, squircle
  or rounded square. Only the green 660 circle is visible under every shape.
- `splash-1024.svg` for `splash-icon.png`. The splash shows the logo on
  navy at 192dp wide, and Android 12+ cuts it to a 192dp circle.
- `notification-96.svg` for `notification-icon.png`. Android uses only the
  shape (the alpha channel) and tints it navy.

## Colours

| Colour | Hex | RGB |
|---|---|---|
| Navy (primary, splash background) | `#004987` | 0, 73, 135 |
| Orange (accent) | `#F47B20` | 244, 123, 32 |
| Secondary blue | `#095495` | 9, 84, 149 |
| Deep navy | `#0B2A4A` | 11, 42, 74 |
| Light orange | `#F89C48` | 248, 156, 72 |

The source of truth is `src/theme/index.ts`.

## Design rules

- It has to read at about 1 cm on a phone. Use bold shapes and no thin
  lines, and leave out small text.
- The monochrome, splash and notification files use only the logo's
  shape. A detail made only by colour (no shape of its own) disappears
  there.
- Keep the vector master in this folder too, so later sizes can be
  exported from it.
