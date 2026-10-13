import type { ReactElement } from 'react'
import type { ArtProps } from './domain/art'
import { molnarGridsOfCircles, type MolnarGridsOfCirclesSettings } from './domain/arts/molnar-grids-of-circles'
import { createArtComponent } from './react/create-art-component'

type MolnarGridsOfCirclesProps = ArtProps<MolnarGridsOfCirclesSettings>

const MolnarGridsOfCircles: (props: MolnarGridsOfCirclesProps) => ReactElement =
	createArtComponent(molnarGridsOfCircles)

export { MolnarGridsOfCircles }

export type { MolnarGridsOfCirclesProps }
