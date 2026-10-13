import type { ReactElement } from 'react'
import type { ArtProps } from './domain/art'
import { molnarInterruptions, type MolnarInterruptionsSettings } from './domain/arts/molnar-interruptions'
import { createArtComponent } from './react/create-art-component'

type MolnarInterruptionsProps = ArtProps<MolnarInterruptionsSettings>

const MolnarInterruptions: (props: MolnarInterruptionsProps) => ReactElement = createArtComponent(molnarInterruptions)

export { MolnarInterruptions }

export type { MolnarInterruptionsProps }
