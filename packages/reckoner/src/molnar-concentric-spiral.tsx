import type { ReactElement } from 'react'
import type { ArtProps } from './domain/art'
import { molnarConcentricSpiral, type MolnarConcentricSpiralSettings } from './domain/arts/molnar-concentric-spiral'
import { createArtComponent } from './react/create-art-component'

type MolnarConcentricSpiralProps = ArtProps<MolnarConcentricSpiralSettings>

const MolnarConcentricSpiral: (props: MolnarConcentricSpiralProps) => ReactElement =
	createArtComponent(molnarConcentricSpiral)

export { MolnarConcentricSpiral }

export type { MolnarConcentricSpiralProps }
