import type { ReactElement } from 'react'
import type { ArtProps } from './domain/art'
import { chaoticCircles, type ChaoticCirclesSettings } from './domain/arts/chaotic-circles'
import { createArtComponent } from './react/create-art-component'

type ChaoticCirclesProps = ArtProps<ChaoticCirclesSettings>

const ChaoticCircles: (props: ChaoticCirclesProps) => ReactElement = createArtComponent(chaoticCircles)

export { ChaoticCircles }

export type { ChaoticCirclesProps }
