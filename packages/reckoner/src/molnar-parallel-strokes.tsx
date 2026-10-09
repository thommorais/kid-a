import type { ReactElement } from 'react'
import type { ArtProps } from './domain/art'
import { molnarParallelStrokes, type MolnarParallelStrokesSettings } from './domain/arts/molnar-parallel-strokes'
import { createArtComponent } from './react/create-art-component'

type MolnarParallelStrokesProps = ArtProps<MolnarParallelStrokesSettings>

const MolnarParallelStrokes: (props: MolnarParallelStrokesProps) => ReactElement =
	createArtComponent(molnarParallelStrokes)

export { MolnarParallelStrokes }

export type { MolnarParallelStrokesProps }
