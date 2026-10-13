import type { ReactElement } from 'react'
import type { ArtProps } from './domain/art'
import {
	molnarSquaresInTwoPositions,
	type MolnarSquaresInTwoPositionsSettings,
} from './domain/arts/molnar-squares-in-two-positions'
import { createArtComponent } from './react/create-art-component'

type MolnarSquaresInTwoPositionsProps = ArtProps<MolnarSquaresInTwoPositionsSettings>

const MolnarSquaresInTwoPositions: (props: MolnarSquaresInTwoPositionsProps) => ReactElement =
	createArtComponent(molnarSquaresInTwoPositions)

export { MolnarSquaresInTwoPositions }

export type { MolnarSquaresInTwoPositionsProps }
