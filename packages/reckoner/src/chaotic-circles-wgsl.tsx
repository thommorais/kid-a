import type { ReactElement } from 'react'
import type { ArtProps } from './domain/art'
import type { ChaoticCirclesSettings } from './domain/arts/chaotic-circles'
import { chaoticCirclesWgsl } from './domain/arts/chaotic-circles-wgsl'
import { createGpuArtComponent } from './react/create-art-component'

type ChaoticCirclesWgslProps = ArtProps<ChaoticCirclesSettings>

const ChaoticCirclesWgsl: (props: ChaoticCirclesWgslProps) => ReactElement = createGpuArtComponent(chaoticCirclesWgsl)

export { ChaoticCirclesWgsl }

export type { ChaoticCirclesWgslProps }
