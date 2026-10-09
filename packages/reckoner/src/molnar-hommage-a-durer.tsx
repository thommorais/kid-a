import type { ReactElement } from 'react'
import type { ArtProps } from './domain/art'
import { molnarHommageADurer, type MolnarHommageADurerSettings } from './domain/arts/molnar-hommage-a-durer'
import { createArtComponent } from './react/create-art-component'

type MolnarHommageADurerProps = ArtProps<MolnarHommageADurerSettings>

const MolnarHommageADurer: (props: MolnarHommageADurerProps) => ReactElement = createArtComponent(molnarHommageADurer)

export { MolnarHommageADurer }

export type { MolnarHommageADurerProps }
