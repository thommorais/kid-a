import type { ReactElement } from 'react'
import type { ArtProps } from './domain/art'
import { molnarDisorderGrid, type MolnarDisorderGridSettings } from './domain/arts/molnar-disorder-grid'
import { createArtComponent } from './react/create-art-component'

type MolnarDisorderGridProps = ArtProps<MolnarDisorderGridSettings>

const MolnarDisorderGrid: (props: MolnarDisorderGridProps) => ReactElement = createArtComponent(molnarDisorderGrid)

export { MolnarDisorderGrid }

export type { MolnarDisorderGridProps }
