import type { ReactElement } from 'react'
import type { ArtProps } from './domain/art'
import { molnarSquaresGradient, type MolnarSquaresGradientSettings } from './domain/arts/molnar-squares-gradient'
import { createArtComponent } from './react/create-art-component'

type MolnarSquaresGradientProps = ArtProps<MolnarSquaresGradientSettings>

const MolnarSquaresGradient: (props: MolnarSquaresGradientProps) => ReactElement =
	createArtComponent(molnarSquaresGradient)

export { MolnarSquaresGradient }

export type { MolnarSquaresGradientProps }
