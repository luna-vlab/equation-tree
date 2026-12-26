# Equation Tree - Luna v Lab

**How many equations can you recognize?**

[Open the Interactive Viewer](https://luna-vlab.github.io/equation-tree/)

An interactive 3D Christmas tree made entirely of engineering and mathematical equations. The default view contains 35,000 equations selected from a library of 350 expressions covering mechanics, thermodynamics, heat transfer, circuits, fluid mechanics, controls and other engineering subjects.

Zoom in to read the formulas, adjust the density or hide individual parts of the tree to see how they are constructed.

## Run Locally

Install Node.js 24 and run the following commands from the project directory.

```sh
npm ci
npm run dev
```

Open the local address printed in the terminal.

Build a standalone HTML viewer with:

```sh
npm run build
```

Open `dist/index.html` in a browser that supports WebGL 2 with hardware acceleration. The viewer works offline. Social links require an internet connection. For static hosting, serve the contents of `dist/`.

## Explore the Tree

| Control | Function |
| --- | --- |
| Full / Branch / Detail | Switch between the full tree and two close-up views |
| Orbit / Pan | Rotate the view or move the camera |
| Zoom | Scroll, pinch or use the + and - controls |
| Density | Low (10,000), Medium (25,000), Studio (35,000), High (50,000) |
| Close-up Depth | Adjust the visibility of rear-facing equations in close-ups |
| Auto-rotate | Rotate continuously |
| Layers | Show or hide branches, trunk, star, garland, ornaments and reflection |
| Reset / Restore Defaults | Reset the camera or all viewer settings |

With the canvas focused, use the arrow keys to orbit, Shift + arrows to pan, + and - to zoom, and R to reset. H toggles the panel when focus is outside an interactive control. Escape shows it again. If the viewer runs slowly, try Low or Medium density.

## How It Works

1. MathJax typesets LaTeX expressions into a shared texture, preserving the proportions of each equation.
2. Spatial curves form the branches, cylindrical geometry defines the trunk, latitude rings form the ornaments and a spiral wraps around the tree as the garland.
3. Equations are placed along these paths according to their width and the available space. A fixed random seed makes the layout reproducible.
4. Three.js renders the equations using instanced geometry, with separate passes for the text, glow and reflection. An orthographic camera allows the tree to be viewed from different angles.

For more details, see the [Geometry Guide](docs/GEOMETRY.md) and [Customization Guide](docs/CUSTOMIZATION.md).

## Code Structure

| Path | Contents |
| --- | --- |
| `data/equations.json` | Equation names, LaTeX, context and dimensions |
| `src/assets/` | Generated equation texture and dimensions |
| `src/geometry/` | Curves, foliage, trunk, decorations and equation placement |
| `src/rendering/` | Instanced buffers, materials and GLSL shaders |
| `src/controls/` | Camera, keyboard and pointer controls |
| `src/Scene.jsx` | Scene setup, rendering and layer visibility |
| `src/main.jsx`, `src/Footer.jsx`, `src/style.css` | Viewer interface and styling |
| `src/config.js`, `src/links.js` | Viewer settings and links |
| `tools/` | Texture generation and inclusion of license notices in the HTML build |
| `tests/` | Tests for the equation catalog, geometry and viewer controls |

Run `npm test` to check the catalog, placement, density counts, camera controls and render settings. The equations are provided for educational and artistic purposes. Consult a validated engineering reference before using them for design calculations.

## Luna v Lab

Follow Luna v Lab on [Instagram](https://www.instagram.com/luna_vlab/), [TikTok](https://www.tiktok.com/@luna_vlab), [YouTube](https://www.youtube.com/@luna_vlab) and [Facebook](https://www.facebook.com/lunavlab).

## License

The original project code is available under the [MIT License](LICENSE). See [Third-Party Notices](THIRD_PARTY_NOTICES.md) for the licenses of the included libraries and the [Changelog](CHANGELOG.md) for previous changes.
