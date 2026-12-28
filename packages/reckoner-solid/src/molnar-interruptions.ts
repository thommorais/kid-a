import { molnarInterruptions, type MolnarInterruptionsSettings } from '@journ/reckoner-core/arts/molnar-interruptions'
import { createArtComponent, type ArtProps } from './create-art-component.jsx'

type MolnarInterruptionsProps = ArtProps<MolnarInterruptionsSettings>

const MolnarInterruptions = createArtComponent(molnarInterruptions)

export { MolnarInterruptions }

export type { MolnarInterruptionsProps }
