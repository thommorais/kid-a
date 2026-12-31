## 0.2.0 (2026-12-31)

### Features

- **reckoner-solid:** export createArtComponent ([#69](https://github.com/thommorais/kid-a/pull/69))

### Updated Dependencies

- Updated @journ/reckoner-core to 0.2.0
- Updated @journ/lift-solid to 0.2.0

### Thank You

- Thom Morais @thommorais

## 0.1.1 (2026-12-29)

### Features

- **reckoner:** port eight animations to SolidJS 2 with WebGPU and WebGL2 fallback ([#54](https://github.com/thommorais/kid-a/pull/54))

### Breaking Changes

- **reckoner:** port eight animations to SolidJS 2 with WebGPU and WebGL2 fallback  ([#54](https://github.com/thommorais/kid-a/pull/54))
  remove the remaining animation entries and their previews. Replace ChaoticCirclesWgsl with ChaoticCircles, which selects the renderer automatically."
  M	README.md
  M	apps/playground/package.json
  M	apps/playground/solid-plugin.ts
  A	apps/playground/src/reckoner-solid/art.stories.tsx
  A	apps/playground/src/reckoner-solid/solid/demos.tsx
  A	apps/playground/src/reckoner-solid/types.ts
  A	apps/playground/src/reckoner-solid/virtual.d.ts
  D	apps/playground/src/reckoner/chaotic-circles-wgsl.stories.tsx
  D	apps/playground/src/reckoner/hidden-squares.stories.tsx
  D	apps/playground/src/reckoner/hologram-glitch.stories.tsx
  D	apps/playground/src/reckoner/molnar-disorder-grid.stories.tsx
  D	apps/playground/src/reckoner/molnar-displaced-squares.stories.tsx
  D	apps/playground/src/reckoner/molnar-grids-of-circles.stories.tsx
  D	apps/playground/src/reckoner/molnar-hommage-a-durer.stories.tsx
  D	apps/playground/src/reckoner/molnar-lettres-de-ma-mere.stories.tsx
  D	apps/playground/src/reckoner/molnar-quadrilaterals.stories.tsx
  D	apps/playground/src/reckoner/molnar-radial-distribution.stories.tsx
  D	apps/playground/src/reckoner/molnar-sixteen-elements.stories.tsx
  D	apps/playground/src/reckoner/molnar-square-puzzle.stories.tsx
  D	apps/playground/src/reckoner/molnar-squares-in-two-positions.stories.tsx
  D	apps/playground/src/reckoner/painted-strata.stories.tsx
  D	apps/playground/src/reckoner/strands.stories.tsx
  M	apps/playground/tsconfig.json
  M	apps/playground/tsconfig.solid.json
  M	apps/playground/vite.config.ts
  A	packages/reckoner-core/README.md
  A	packages/reckoner-core/package.json
  R066	packages/reckoner/src/adapters/dom/environment.ts	packages/reckoner-core/src/adapters/dom/environment.ts
  R100	packages/reckoner/src/adapters/dom/frames.ts	packages/reckoner-core/src/adapters/dom/frames.ts
  A	packages/reckoner-core/src/adapters/dom/pointer-source.ts
  R100	packages/reckoner/src/adapters/dom/watch-canvas.ts	packages/reckoner-core/src/adapters/dom/watch-canvas.ts
  R100	packages/reckoner/src/adapters/webgl/program.test.ts	packages/reckoner-core/src/adapters/webgl/program.test.ts
  R100	packages/reckoner/src/adapters/webgl/program.ts	packages/reckoner-core/src/adapters/webgl/program.ts
  R100	packages/reckoner/src/adapters/webgl/renderer.ts	packages/reckoner-core/src/adapters/webgl/renderer.ts
  R076	packages/reckoner/src/adapters/webgpu/renderer.test.ts	packages/reckoner-core/src/adapters/webgpu/renderer.test.ts
  R062	packages/reckoner/src/adapters/webgpu/renderer.ts	packages/reckoner-core/src/adapters/webgpu/renderer.ts
  R084	packages/reckoner/src/application/art-scene.ts	packages/reckoner-core/src/application/art-scene.ts
  A	packages/reckoner-core/src/application/mount-art.test.ts
  A	packages/reckoner-core/src/application/mount-art.ts
  R100	packages/reckoner/src/application/run-art.ts	packages/reckoner-core/src/application/run-art.ts
  R093	packages/reckoner/src/application/run-shader.test.ts	packages/reckoner-core/src/application/run-shader.test.ts
  R092	packages/reckoner/src/application/run-shader.ts	packages/reckoner-core/src/application/run-shader.ts
  R093	packages/reckoner/src/application/scene-transition.test.ts	packages/reckoner-core/src/application/scene-transition.test.ts
  R100	packages/reckoner/src/application/scene-transition.ts	packages/reckoner-core/src/application/scene-transition.ts
  R063	packages/reckoner/src/domain/art.ts	packages/reckoner-core/src/domain/art.ts
  A	packages/reckoner-core/src/domain/arts/arts.test.ts
  R093	packages/reckoner/src/domain/arts/chaotic-circles.ts	packages/reckoner-core/src/domain/arts/chaotic-circles.ts
  R098	packages/reckoner/src/domain/arts/mesh-wave.ts	packages/reckoner-core/src/domain/arts/mesh-wave.ts
  R095	packages/reckoner/src/domain/arts/molnar-interruptions.ts	packages/reckoner-core/src/domain/arts/molnar-interruptions.ts
  R095	packages/reckoner/src/domain/arts/noise-circle.ts	packages/reckoner-core/src/domain/arts/noise-circle.ts
  R094	packages/reckoner/src/domain/arts/orrery.ts	packages/reckoner-core/src/domain/arts/orrery.ts
  R095	packages/reckoner/src/domain/arts/sticks.ts	packages/reckoner-core/src/domain/arts/sticks.ts
  R094	packages/reckoner/src/domain/arts/topographic.ts	packages/reckoner-core/src/domain/arts/topographic.ts
  R095	packages/reckoner/src/domain/arts/triangles.ts	packages/reckoner-core/src/domain/arts/triangles.ts
  R100	packages/reckoner/src/domain/frame-policy.test.ts	packages/reckoner-core/src/domain/frame-policy.test.ts
  R100	packages/reckoner/src/domain/frame-policy.ts	packages/reckoner-core/src/domain/frame-policy.ts
  R100	packages/reckoner/src/domain/glsl/clip.ts	packages/reckoner-core/src/domain/glsl/clip.ts
  R052	packages/reckoner/src/domain/glsl/color.ts	packages/reckoner-core/src/domain/glsl/color.ts
  R100	packages/reckoner/src/domain/glsl/fullscreen.ts	packages/reckoner-core/src/domain/glsl/fullscreen.ts
  R100	packages/reckoner/src/domain/glsl/grid.ts	packages/reckoner-core/src/domain/glsl/grid.ts
  R100	packages/reckoner/src/domain/glsl/hash.ts	packages/reckoner-core/src/domain/glsl/hash.ts
  R100	packages/reckoner/src/domain/glsl/math.ts	packages/reckoner-core/src/domain/glsl/math.ts
  R100	packages/reckoner/src/domain/glsl/simplex-noise.ts	packages/reckoner-core/src/domain/glsl/simplex-noise.ts
  R100	packages/reckoner/src/domain/pointer.test.ts	packages/reckoner-core/src/domain/pointer.test.ts
  R100	packages/reckoner/src/domain/pointer.ts	packages/reckoner-core/src/domain/pointer.ts
  R100	packages/reckoner/src/domain/segments.ts	packages/reckoner-core/src/domain/segments.ts
  R100	packages/reckoner/src/domain/settings.test.ts	packages/reckoner-core/src/domain/settings.test.ts
  R100	packages/reckoner/src/domain/settings.ts	packages/reckoner-core/src/domain/settings.ts
  R087	packages/reckoner/src/domain/shader.ts	packages/reckoner-core/src/domain/shader.ts
  R056	packages/reckoner/src/domain/uniform-layout.test.ts	packages/reckoner-core/src/domain/uniform-layout.test.ts
  A	packages/reckoner-core/src/domain/uniform-layout.ts
  R062	packages/reckoner/src/domain/arts/chaotic-circles-wgsl.ts	packages/reckoner-core/src/domain/wgsl/chaotic-circles.ts
  A	packages/reckoner-core/src/domain/wgsl/common.ts
  A	packages/reckoner-core/src/domain/wgsl/mesh-wave.ts
  A	packages/reckoner-core/src/domain/wgsl/molnar-interruptions.ts
  A	packages/reckoner-core/src/domain/wgsl/noise-circle.ts
  A	packages/reckoner-core/src/domain/wgsl/orrery.ts
  A	packages/reckoner-core/src/domain/wgsl/simplex-noise.ts
  A	packages/reckoner-core/src/domain/wgsl/sticks.ts
  A	packages/reckoner-core/src/domain/wgsl/topographic.ts
  A	packages/reckoner-core/src/domain/wgsl/triangles.ts
  A	packages/reckoner-core/src/index.ts
  R089	packages/reckoner/src/ports.ts	packages/reckoner-core/src/ports.ts
  A	packages/reckoner-core/tsconfig.json
  A	packages/reckoner-core/tsconfig.lib.json
  A	packages/reckoner-core/tsconfig.spec.json
  A	packages/reckoner-core/tsdown.config.ts
  A	packages/reckoner-core/vitest.config.ts
  A	packages/reckoner-solid/README.md
  A	packages/reckoner-solid/package.json
  A	packages/reckoner-solid/src/chaotic-circles.ts
  A	packages/reckoner-solid/src/create-art-component.test.tsx
  A	packages/reckoner-solid/src/create-art-component.tsx
  A	packages/reckoner-solid/src/index.ts
  A	packages/reckoner-solid/src/mesh-wave.ts
  A	packages/reckoner-solid/src/molnar-interruptions.ts
  A	packages/reckoner-solid/src/noise-circle.ts
  A	packages/reckoner-solid/src/orrery.ts
  A	packages/reckoner-solid/src/sticks.ts
  A	packages/reckoner-solid/src/topographic.ts
  A	packages/reckoner-solid/src/triangles.ts
  A	packages/reckoner-solid/tsconfig.build.json
  A	packages/reckoner-solid/tsconfig.json
  A	packages/reckoner-solid/tsconfig.lib.json
  A	packages/reckoner-solid/tsconfig.spec.json
  A	packages/reckoner-solid/vitest.config.ts
  M	packages/reckoner/README.md
  M	packages/reckoner/package.json
  D	packages/reckoner/src/adapters/dom/pointer-source.ts
  D	packages/reckoner/src/chaotic-circles-wgsl.tsx
  M	packages/reckoner/src/chaotic-circles.test.tsx
  M	packages/reckoner/src/chaotic-circles.tsx
  D	packages/reckoner/src/domain/arts/arts.test.ts
  D	packages/reckoner/src/domain/arts/chaotic-circles-wgsl.test.ts
  D	packages/reckoner/src/domain/arts/hidden-squares.ts
  D	packages/reckoner/src/domain/arts/hologram-glitch.ts
  D	packages/reckoner/src/domain/arts/molnar-disorder-grid.ts
  D	packages/reckoner/src/domain/arts/molnar-displaced-squares.ts
  D	packages/reckoner/src/domain/arts/molnar-grids-of-circles.ts
  D	packages/reckoner/src/domain/arts/molnar-hommage-a-durer.ts
  D	packages/reckoner/src/domain/arts/molnar-lettres-de-ma-mere.ts
  D	packages/reckoner/src/domain/arts/molnar-quadrilaterals.ts
  D	packages/reckoner/src/domain/arts/molnar-radial-distribution.ts
  D	packages/reckoner/src/domain/arts/molnar-sixteen-elements.ts
  D	packages/reckoner/src/domain/arts/molnar-square-puzzle.ts
  D	packages/reckoner/src/domain/arts/molnar-squares-in-two-positions.ts
  D	packages/reckoner/src/domain/arts/painted-strata.ts
  D	packages/reckoner/src/domain/arts/strands.ts
  D	packages/reckoner/src/domain/glsl/edge.ts
  D	packages/reckoner/src/domain/glsl/value-noise.ts
  D	packages/reckoner/src/domain/uniform-layout.ts
  D	packages/reckoner/src/hidden-squares.tsx
  D	packages/reckoner/src/hologram-glitch.tsx
  M	packages/reckoner/src/mesh-wave.tsx
  D	packages/reckoner/src/molnar-disorder-grid.tsx
  D	packages/reckoner/src/molnar-displaced-squares.tsx
  D	packages/reckoner/src/molnar-grids-of-circles.tsx
  D	packages/reckoner/src/molnar-hommage-a-durer.tsx
  M	packages/reckoner/src/molnar-interruptions.tsx
  D	packages/reckoner/src/molnar-lettres-de-ma-mere.tsx
  D	packages/reckoner/src/molnar-quadrilaterals.tsx
  D	packages/reckoner/src/molnar-radial-distribution.tsx
  D	packages/reckoner/src/molnar-sixteen-elements.tsx
  D	packages/reckoner/src/molnar-square-puzzle.tsx
  D	packages/reckoner/src/molnar-squares-in-two-positions.tsx
  M	packages/reckoner/src/noise-circle.tsx
  M	packages/reckoner/src/orrery.tsx
  D	packages/reckoner/src/painted-strata.tsx
  M	packages/reckoner/src/react/create-art-component.test.tsx
  M	packages/reckoner/src/react/create-art-component.tsx
  D	packages/reckoner/src/react/use-gpu-canvas.test.tsx
  D	packages/reckoner/src/react/use-gpu-canvas.ts
  M	packages/reckoner/src/react/use-shader-canvas.ts
  M	packages/reckoner/src/sticks.tsx
  D	packages/reckoner/src/strands.tsx
  M	packages/reckoner/src/topographic.tsx
  M	packages/reckoner/src/triangles.tsx
  M	packages/reckoner/tsconfig.lib.json
  M	packages/reckoner/tsconfig.spec.json
  M	pnpm-lock.yaml

### Updated Dependencies

- Updated @journ/reckoner-core to 0.1.1
- Updated @journ/lift-solid to 0.1.5

### Thank You

- Thom Morais @thommorais