import type { ReactElement } from 'react'
import type { ArtProps } from './domain/art'
import { molnarSixteenElements, type MolnarSixteenElementsSettings } from './domain/arts/molnar-sixteen-elements'
import { createArtComponent } from './react/create-art-component'

type MolnarSixteenElementsProps = ArtProps<MolnarSixteenElementsSettings>

const MolnarSixteenElements: (props: MolnarSixteenElementsProps) => ReactElement =
	createArtComponent(molnarSixteenElements)

export { MolnarSixteenElements }

export type { MolnarSixteenElementsProps }
