import type { ReactElement } from 'react'
import type { ArtProps } from './domain/art'
import { molnarSquarePuzzle, type MolnarSquarePuzzleSettings } from './domain/arts/molnar-square-puzzle'
import { createArtComponent } from './react/create-art-component'

type MolnarSquarePuzzleProps = ArtProps<MolnarSquarePuzzleSettings>

const MolnarSquarePuzzle: (props: MolnarSquarePuzzleProps) => ReactElement = createArtComponent(molnarSquarePuzzle)

export { MolnarSquarePuzzle }

export type { MolnarSquarePuzzleProps }
