import type { ReactElement } from 'react'
import { noiseCircle, type NoiseCircleSettings } from '@journ/reckoner-core/arts/noise-circle'
import { createArtComponent, type ArtProps } from './react/create-art-component'

type NoiseCircleProps = ArtProps<NoiseCircleSettings>

const NoiseCircle: (props: NoiseCircleProps) => ReactElement = createArtComponent(noiseCircle)

export { NoiseCircle }

export type { NoiseCircleProps }
