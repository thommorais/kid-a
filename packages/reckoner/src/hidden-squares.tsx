import type { ReactElement } from 'react'
import type { ArtProps } from './domain/art'
import { hiddenSquares, type HiddenSquaresSettings } from './domain/arts/hidden-squares'
import { createArtComponent } from './react/create-art-component'

type HiddenSquaresProps = ArtProps<HiddenSquaresSettings>

const HiddenSquares: (props: HiddenSquaresProps) => ReactElement = createArtComponent(hiddenSquares)

export { HiddenSquares }

export type { HiddenSquaresProps }
