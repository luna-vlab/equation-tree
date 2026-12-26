# Geometry Guide

Each visible part of the tree is formed from engineering equations positioned along mathematical paths in three dimensions. These paths are guides for placing the text. All distances are measured in scene units.

## Parametric Paths

A spatial curve can be expressed as a position vector:

```text
p(t) = (x(t), y(t), z(t)), 0 <= t <= 1
```

Each equation is positioned along a curve using its measured width and the local direction of the path. Longer formulas occupy more space without changing their proportions.

A seeded pseudorandom sequence selects equations and introduces variations in geometry, orientation and color. The same catalog, geometry and seeds give the same layout.

### Measuring Curve Length

Equal steps in t can produce uneven spacing between equations. The placement function samples the curve at regular parameter intervals and adds up the lengths of successive chords to build a cumulative distance table. Binary search finds the two samples surrounding a desired distance. Linear interpolation between their parameter values estimates the corresponding position on the curve.

For example, consider a straight path defined by `x(t) = 3t^2`. The midpoint by distance is x = 1.5 at approximately t = 0.707. At t = 0.5, x is only 0.75.

The placement function selects equations from a width-sorted pool according to the remaining distance and the local width limit. Each equation occupies its measured width plus 12% spacing. A short chord near its center determines its orientation.

| Path | Sampling Segments |
| --- | ---: |
| Straight star edge | 1 |
| Branch or stem | 24 |
| Ornament ring | 96 |
| Garland strand | 2,048 |

The table approximates curved lengths. Spacing is evaluated along each path, so equations on separate paths can overlap when viewed from the camera.

## Trunk and Branches

The vertical axis is y. The interior stem follows tapered cylindrical paths:

```text
r(t) = 0.198(1 - t)
x(t) = r(t) sin(a + t)
y(t) = -5.65 + 10.62t
z(t) = r(t) cos(a + t)
```

The lower trunk contains a pile of 168 equations distributed within a tapered cylindrical envelope. Candidate positions are checked against nearby equations to find openings. Each equation has a fixed tilt in the finished tree.

The foliage has 16 branch levels. Their radial reach decreases with height, and the branch angles vary around the trunk. Polynomial and sinusoidal curves give the branches their shape, with smaller twigs and shoots adding depth and filling out the silhouette.

See [foliage.js](../src/geometry/foliage.js) and [trunk.js](../src/geometry/trunk.js).

## Garland, Ornaments and Star

The garland consists of three closely spaced spiral strands. Ignoring the small offsets between strands, the path is defined by:

```text
a(t) = 2 * pi * (4.12t + 0.016)
r(t) = 0.36 + 2.92t
x(t) = r(t) sin(a(t))
y(t) = 4.63 - 9.18t - 0.22 cos(4a(t))
z(t) = r(t) cos(a(t))
```

The radius increases toward the base of the tree. The cosine term adds the dips along the garland.

There are 32 ornaments spaced along the garland. Each is made from tilted latitude rings arranged in a sphere. The colors cycle through red, blue and purple. The renderer uses the outward surface normals to help control visibility in close-up views.

The star consists of layered five-point contours offset on both sides to give it thickness.

See [decorations.js](../src/geometry/decorations.js).

## Equation Texture and Rendering

MathJax generates SVG paths for each LaTeX expression. Sharp packs the rendered expressions into a 4096 x 4096 transparent texture atlas. The metadata stores each equation's normalized texture coordinates and dimensions.

Each instance has its own position, local tangent, texture coordinates, color, layer and placement properties. An instanced quad samples the corresponding equation from the atlas. The vertex shader projects and tilts the text in the view plane while preserving its proportions.

Three rendering passes draw the reflection, depth-writing text and additive glow. The close-up depth setting adjusts the visibility and brightness of rear-facing text. All equations remain in the geometry.

## Density Settings

The High setting generates the master layout. Lower densities use a fixed portion of the foliage while retaining all decorations. All 350 expressions are represented at each density.

| Setting | Instances |
| --- | ---: |
| Low | 10,000 |
| Medium | 25,000 |
| Studio | 35,000 |
| High | 50,000 |

High density gives the tree a fuller appearance at a distance. Lower densities leave more room to read individual equations up close.
