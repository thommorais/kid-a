import { chaoticCircles, type ChaoticCirclesSettings } from '@journ/reckoner-core/arts/chaotic-circles'
import { createArtComponent, type ArtProps } from './create-art-component.jsx'

type ChaoticCirclesProps = ArtProps<ChaoticCirclesSettings>

const ChaoticCircles = createArtComponent(chaoticCircles)

export { ChaoticCircles }

export type { ChaoticCirclesProps }
