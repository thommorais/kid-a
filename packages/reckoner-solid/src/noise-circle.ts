import { noiseCircle, type NoiseCircleSettings } from '@journ/reckoner-core/arts/noise-circle'
import { createArtComponent, type ArtProps } from './create-art-component.jsx'

type NoiseCircleProps = ArtProps<NoiseCircleSettings>

const NoiseCircle = createArtComponent(noiseCircle)

export { NoiseCircle }

export type { NoiseCircleProps }
