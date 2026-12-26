# Third-Party Notices

Equation Tree uses the third-party libraries listed below. Each library is distributed under its own license.

## Browser Build

The table lists libraries included in the Vite production build. It also covers the generated Vite module-preload helper. License texts from the installed packages or corresponding upstream revisions are in [licenses/](licenses/).

| Component | Version | License | Notice |
| --- | --- | --- | --- |
| React | 18.3.1 | MIT | [Text](licenses/react-18.3.1.txt) |
| React DOM | 18.3.1 | MIT | [Text](licenses/react-dom-18.3.1.txt) |
| Three.js | 0.169.0 | MIT | [Text](licenses/three-0.169.0.txt) |
| React Three Fiber | 8.18.0 | MIT | [Text](licenses/react-three-fiber-8.18.0.txt) |
| React Reconciler | 0.27.0 | MIT | [Text](licenses/react-reconciler-0.27.0.txt) |
| Scheduler | 0.21.0 / 0.23.2 | MIT | [0.21.0](licenses/scheduler-0.21.0.txt), [0.23.2](licenses/scheduler-0.23.2.txt) |
| its-fine | 1.2.5 | MIT | [Text](licenses/its-fine-1.2.5.txt) |
| react-use-measure | 2.1.7 | MIT | [Text](licenses/react-use-measure-2.1.7.txt) |
| suspend-react | 0.1.3 | MIT | [Text](licenses/suspend-react-0.1.3.txt) |
| Zustand | 3.7.2 | MIT | [Text](licenses/zustand-3.7.2.txt) |
| Vite | 6.4.6 | MIT (core) | [Full Vite notices](licenses/vite-6.4.6.txt) |

The @react-three/fiber npm tarball does not contain a separate LICENSE file. Its MIT license is taken from [the exact upstream commit identified by the package's registry gitHead](https://github.com/pmndrs/react-three-fiber/blob/f81bfe8cb29373d2687433c6130e0ce1daf7222c/LICENSE).

## Equation Texture and Build Tools

- **MathJax 3.2.2**, Apache-2.0: the generated equation atlas uses the SVG TeX output (includes glyph data from the MathJax Consortium). The SVG TeX font modules in the installed source identify the MathJax Consortium copyright and Apache-2.0 license. [License text](licenses/mathjax-full-3.2.2.txt). The PNG contains rasterized equations. No font file is embedded in the viewer.
- **Sharp 0.35.6**, Apache-2.0: used to produce the PNG during atlas generation. [License text](licenses/sharp-0.35.6.txt).
- **vite-plugin-singlefile 2.3.0**, MIT: inlines the browser build into HTML. [License text](licenses/vite-plugin-singlefile-2.3.0.txt).
- Sharp may install platform-specific libvips binaries under LGPL-3.0-or-later, plus other components with separate terms. These binaries and installed development dependencies are **not** shipped in the source package or browser HTML. Consult the installed package notices and [upstream libvips packaging repository](https://github.com/lovell/sharp-libvips) if separately redistributing binaries.

The npm lockfile lists additional build-time, optional and transitive dependencies under their respective licenses. The source package excludes installed `node_modules`. Review the notices again whenever versions or bundling change.

GitHub, Instagram, TikTok, YouTube and Facebook identifiers in the footer identify the respective external platforms. No sponsorship or endorsement is implied. Platform marks are not licensed as part of the project code.

The standalone HTML includes this inventory and the collected license texts in its source.
