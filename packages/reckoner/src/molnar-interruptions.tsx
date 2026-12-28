import type { ReactElement } from 'react'
import { molnarInterruptions, type MolnarInterruptionsSettings } from '@journ/reckoner-core/arts/molnar-interruptions'
import { createArtComponent, type ArtProps } from './react/create-art-component'

type MolnarInterruptionsProps = ArtProps<MolnarInterruptionsSettings>

const MolnarInterruptions: (props: MolnarInterruptionsProps) => ReactElement = createArtComponent(molnarInterruptions)

export { MolnarInterruptions }

export type { MolnarInterruptionsProps }
