import type { ReactElement } from 'react'
import { chaoticCircles, type ChaoticCirclesSettings } from '@journ/reckoner-core/arts/chaotic-circles'
import { createArtComponent, type ArtProps } from './react/create-art-component'

type ChaoticCirclesProps = ArtProps<ChaoticCirclesSettings>

const ChaoticCircles: (props: ChaoticCirclesProps) => ReactElement = createArtComponent(chaoticCircles)

export { ChaoticCircles }

export type { ChaoticCirclesProps }
