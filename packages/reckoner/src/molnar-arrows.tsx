import type { ReactElement } from 'react'
import type { ArtProps } from './domain/art'
import { molnarArrows, type MolnarArrowsSettings } from './domain/arts/molnar-arrows'
import { createArtComponent } from './react/create-art-component'

type MolnarArrowsProps = ArtProps<MolnarArrowsSettings>

const MolnarArrows: (props: MolnarArrowsProps) => ReactElement = createArtComponent(molnarArrows)

export { MolnarArrows }

export type { MolnarArrowsProps }
