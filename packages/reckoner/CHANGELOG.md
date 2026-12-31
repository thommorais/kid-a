## 0.4.0 (2026-12-31)

### Updated Dependencies

- Updated @journ/reckoner-core to 0.2.0
- Updated @journ/lift to 0.4.0

## 0.3.0 (2026-12-29)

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
- Updated @journ/lift to 0.3.10

### Thank You

- Thom Morais @thommorais

## 0.2.13 (2026-12-22)

### Updated Dependencies

- Updated @journ/fitter-happier to 0.3.9
- Updated @journ/lift to 0.3.9

## 0.2.12 (2026-12-22)

### Updated Dependencies

- Updated @journ/fitter-happier to 0.3.8
- Updated @journ/lift to 0.3.8

## 0.2.11 (2026-12-04)

### Updated Dependencies

- Updated @journ/fitter-happier to 0.3.7
- Updated @journ/lift to 0.3.7

## 0.2.10 (2026-12-04)

### Updated Dependencies

- Updated @journ/fitter-happier to 0.3.6
- Updated @journ/lift to 0.3.6

## 0.2.9 (2026-11-30)

### Updated Dependencies

- Updated @journ/fitter-happier to 0.3.5
- Updated @journ/lift to 0.3.5

## 0.2.8 (2026-11-29)

### Updated Dependencies

- Updated @journ/fitter-happier to 0.3.4
- Updated @journ/lift to 0.3.4

## 0.2.7 (2026-11-28)

### Updated Dependencies

- Updated @journ/fitter-happier to 0.3.3
- Updated @journ/lift to 0.3.3

## 0.2.6 (2026-11-21)

### Features

- **reckoner:** rework mesh-wave camera, waves and pointer lift ([ce1c59e](https://github.com/thommorais/kid-a/commit/ce1c59e))
- **reckoner:** refine mesh-wave depth and add bokeh particles ([98dfad8](https://github.com/thommorais/kid-a/commit/98dfad8))
- **reckoner:** add mesh-wave shader ([3459eb5](https://github.com/thommorais/kid-a/commit/3459eb5))

### Performance

- **reckoner:** hoist per-frame math out of mesh-wave nodes ([16ebe46](https://github.com/thommorais/kid-a/commit/16ebe46))

### Thank You

- Thom Morais @thommorais

## 0.2.5 (2026-10-29)

### Updated Dependencies

- Updated @journ/fitter-happier to 0.3.2
- Updated @journ/lift to 0.3.2

## 0.2.4 (2026-10-16)

### Fixes

- **reckoner:** smooth chaotic circles settings transitions ([feee49a](https://github.com/thommorais/kid-a/commit/feee49a))

### Thank You

- Thom Morais @thommorais

## 0.2.3 (2026-10-16)

### Features

- **reckoner:** add store-driven shader updates without rerenders ([127e884](https://github.com/thommorais/kid-a/commit/127e884))

### Thank You

- Thom Morais @thommorais

## 0.2.2 (2026-10-13)

### Features

- **reckoner:** rework Molnar pieces from references, add four, drop five ([cc0a962](https://github.com/thommorais/kid-a/commit/cc0a962))
- **reckoner:** add Molnar squares gradient line art ([9419b9b](https://github.com/thommorais/kid-a/commit/9419b9b))
- **reckoner:** add Molnar arrows line art ([ec8fc13](https://github.com/thommorais/kid-a/commit/ec8fc13))
- **reckoner:** add Molnar radial distribution line art ([b069d45](https://github.com/thommorais/kid-a/commit/b069d45))
- **reckoner:** add Molnar concentric spiral line art ([4de39ae](https://github.com/thommorais/kid-a/commit/4de39ae))
- **reckoner:** add Molnar disorder grid line art ([b0bd71e](https://github.com/thommorais/kid-a/commit/b0bd71e))
- **reckoner:** add Molnar triangle pairs line art ([2c78980](https://github.com/thommorais/kid-a/commit/2c78980))
- **reckoner:** add Molnar displaced squares line art ([ddfe39a](https://github.com/thommorais/kid-a/commit/ddfe39a))
- **reckoner:** add Molnar squares in two positions line art ([e9465ba](https://github.com/thommorais/kid-a/commit/e9465ba))
- **reckoner:** add Molnar parallel strokes line art ([caa8c36](https://github.com/thommorais/kid-a/commit/caa8c36))
- **reckoner:** add Molnar hommage a durer scribble grid ([8ea3707](https://github.com/thommorais/kid-a/commit/8ea3707))
- **reckoner:** add Molnar quadrilaterals line art ([6fa07d6](https://github.com/thommorais/kid-a/commit/6fa07d6))
- **reckoner:** add Molnar interruptions line art ([bb969e1](https://github.com/thommorais/kid-a/commit/bb969e1))

### Thank You

- Thom Morais @thommorais

## 0.2.1 (2026-10-09)

### Features

- **reckoner:** give the orrery volume with smaller particles ([ad62922](https://github.com/thommorais/kid-a/commit/ad62922))
- **reckoner:** add orrery particle art ([8670431](https://github.com/thommorais/kid-a/commit/8670431))
- **reckoner:** add a WebGPU chaotic circles drawn with WGSL ([9bbc7a5](https://github.com/thommorais/kid-a/commit/9bbc7a5))
- **reckoner:** add hologram glitch shader art ([bdeda3f](https://github.com/thommorais/kid-a/commit/bdeda3f))
- **reckoner:** add painted strata shader art ([df1512f](https://github.com/thommorais/kid-a/commit/df1512f))
- **reckoner:** add topographic shader art ([46b634f](https://github.com/thommorais/kid-a/commit/46b634f))
- **reckoner:** drive hidden squares with noise regions, add largest and wave motion ([dbf482a](https://github.com/thommorais/kid-a/commit/dbf482a))
- **reckoner:** add wave motion to hidden squares ([d0ef007](https://github.com/thommorais/kid-a/commit/d0ef007))
- **reckoner:** add noise circle shader art ([0a2ac1a](https://github.com/thommorais/kid-a/commit/0a2ac1a))
- **reckoner:** add hidden squares shader art ([4286d50](https://github.com/thommorais/kid-a/commit/4286d50))
- **reckoner:** keep the sticks pulled where the pointer left ([5a3da66](https://github.com/thommorais/kid-a/commit/5a3da66))
- **reckoner:** add sticks shader art ([a916614](https://github.com/thommorais/kid-a/commit/a916614))
- **reckoner:** fade strands dots toward the bottom ([8c68815](https://github.com/thommorais/kid-a/commit/8c68815))
- **reckoner:** add strands shader art ([bc4feab](https://github.com/thommorais/kid-a/commit/bc4feab))
- **reckoner:** add triangles shader art ([00b8ddc](https://github.com/thommorais/kid-a/commit/00b8ddc))

### Fixes

- **reckoner:** reset modules so the hook mock applies without test isolation ([1e81091](https://github.com/thommorais/kid-a/commit/1e81091))

### Updated Dependencies

- Updated @journ/fitter-happier to 0.3.1
- Updated @journ/lift to 0.3.1

### Thank You

- Thom Morais @thommorais

## 0.2.0 (2026-10-09)

### Updated Dependencies

- Updated @journ/lift to 0.3.0

## 0.1.2 (2026-10-09)

### Updated Dependencies

- Updated @journ/lift to 0.2.1

## 0.1.1 (2026-10-09)

### Features

- **reckoner:** add shader art package with chaotic circles ([4ff1b9e](https://github.com/thommorais/kid-a/commit/4ff1b9e))

### Thank You

- Thom Morais @thommorais