import type { ReactElement } from 'react'
import type { ArtProps } from './domain/art'
import { molnarQuadrilaterals, type MolnarQuadrilateralsSettings } from './domain/arts/molnar-quadrilaterals'
import { createArtComponent } from './react/create-art-component'

type MolnarQuadrilateralsProps = ArtProps<MolnarQuadrilateralsSettings>

const MolnarQuadrilaterals: (props: MolnarQuadrilateralsProps) => ReactElement =
	createArtComponent(molnarQuadrilaterals)

export { MolnarQuadrilaterals }

export type { MolnarQuadrilateralsProps }
