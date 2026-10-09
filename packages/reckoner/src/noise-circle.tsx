import type { ReactElement } from 'react'
import type { ArtProps } from './domain/art'
import { noiseCircle, type NoiseCircleSettings } from './domain/arts/noise-circle'
import { createArtComponent } from './react/create-art-component'

type NoiseCircleProps = ArtProps<NoiseCircleSettings>

const NoiseCircle: (props: NoiseCircleProps) => ReactElement = createArtComponent(noiseCircle)

export { NoiseCircle }

export type { NoiseCircleProps }
