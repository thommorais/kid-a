import type { ReactElement } from 'react'
import type { ArtProps } from './domain/art'
import { molnarTrianglePairs, type MolnarTrianglePairsSettings } from './domain/arts/molnar-triangle-pairs'
import { createArtComponent } from './react/create-art-component'

type MolnarTrianglePairsProps = ArtProps<MolnarTrianglePairsSettings>

const MolnarTrianglePairs: (props: MolnarTrianglePairsProps) => ReactElement = createArtComponent(molnarTrianglePairs)

export { MolnarTrianglePairs }

export type { MolnarTrianglePairsProps }
