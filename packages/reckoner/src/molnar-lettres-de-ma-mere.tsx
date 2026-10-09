import type { ReactElement } from 'react'
import type { ArtProps } from './domain/art'
import { molnarLettresDeMaMere, type MolnarLettresDeMaMereSettings } from './domain/arts/molnar-lettres-de-ma-mere'
import { createArtComponent } from './react/create-art-component'

type MolnarLettresDeMaMereProps = ArtProps<MolnarLettresDeMaMereSettings>

const MolnarLettresDeMaMere: (props: MolnarLettresDeMaMereProps) => ReactElement =
	createArtComponent(molnarLettresDeMaMere)

export { MolnarLettresDeMaMere }

export type { MolnarLettresDeMaMereProps }
