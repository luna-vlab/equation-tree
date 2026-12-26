# Customization Guide

## Change Equations

Edit [data/equations.json](../data/equations.json). Each record contains the following fields.

| Field | Meaning |
| --- | --- |
| `id` | Unique equation ID |
| `discipline`, `name`, `note` | Subject, name and context |
| `tex` | LaTeX source (escape backslashes in JSON strings) |
| `widthEm`, `heightEm` | Measured MathJax SVG dimensions in em units |
| `emWidth`, `emHeight` | Padded dimensions used for placement and the texture atlas |
| `size`, `ornamentCandidate` | Width class and eligibility for compact decorations |

When adding or editing an expression, render it using the MathJax SVG configuration in `tools/build-atlas.mjs`. The SVG viewBox contains the width (w) and height (h) in MathJax's scale of 1,000 units per em. Both dimensions must be positive, and the expression must render without errors.

Calculate the catalog dimensions as follows:

```text
s = min(950/w, 430/h, 0.22)
widthEm  = w/1000
heightEm = h/1000
emWidth  = (ceil(w*s) + 24)/(s*1000)
emHeight = (ceil(h*s) + 24)/(s*1000)
```

Round the padded dimensions to five decimal places.

| Size | Padded Width (em) |
| --- | --- |
| Short | 4.2 or less |
| Medium | Above 4.2, up to 8 |
| Long | Above 8 |

An ornament candidate must be Short with an `emHeight` of 1.85 or less. The builder uses the dimensions and size classes in the catalog.

Keep IDs unique. Changes to the number, order or dimensions of equations can change the seeded layout. Longer expressions fit better on the lower branches, while shorter expressions work well on ornaments.

Regenerate the atlas, run the tests and build the viewer:

```sh
npm run atlas
npm test
npm run build
```

The atlas tool reports an error if the catalog no longer fits. The tests check the original catalog size, density totals and decoration counts. If you deliberately change the catalog or geometry, update the affected tests to reflect the intended result.

## Geometry and Appearance

| To Change | Edit |
| --- | --- |
| Branch height, reach, tiers and colors | `src/geometry/foliage.js` |
| Trunk radius, packing and stem | `src/geometry/trunk.js` |
| Star shape, garland and ornament sizes and colors | `src/geometry/decorations.js` |
| Equation font scale and width limits | `src/geometry/paths.js` |
| Background, initial density, depth and layers | `src/config.js` |
| Close-up contrast, halo and reflection | `src/rendering/shaders.js` and `src/rendering/materials.js` |
| Camera positions and zoom limits | `src/controls/interaction.js` |
| Panel and brand styling | `src/style.css` and `src/main.jsx` |

The density presets in `config.js` determine how much of the master geometry `Scene.jsx` displays. If you change these presets, make sure the master geometry contains enough instances. Higher densities may increase GPU rendering time.

## Build and Test

Use `npm run dev` during development and `npm run build` to generate a standalone HTML file.

Check the full tree and close-up views after making changes. Test the density settings, layers, orbit and pan controls on both wide and narrow screens. Compare previous and new builds at the same camera positions when changing the shape or appearance.

## Hosting

The contents of `dist/` can be served by a static hosting service such as GitHub Pages. No backend is required. Update the repository link in `src/links.js` if you host your own copy.
