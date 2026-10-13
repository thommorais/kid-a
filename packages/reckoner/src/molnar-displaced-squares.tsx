import type { ReactElement } from 'react'
import type { ArtProps } from './domain/art'
import { molnarDisplacedSquares, type MolnarDisplacedSquaresSettings } from './domain/arts/molnar-displaced-squares'
import { createArtComponent } from './react/create-art-component'

type MolnarDisplacedSquaresProps = ArtProps<MolnarDisplacedSquaresSettings>

const MolnarDisplacedSquares: (props: MolnarDisplacedSquaresProps) => ReactElement =
	createArtComponent(molnarDisplacedSquares)

export { MolnarDisplacedSquares }

export type { MolnarDisplacedSquaresProps }
