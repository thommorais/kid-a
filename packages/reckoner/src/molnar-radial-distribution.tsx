import type { ReactElement } from 'react'
import type { ArtProps } from './domain/art'
import {
	molnarRadialDistribution,
	type MolnarRadialDistributionSettings,
} from './domain/arts/molnar-radial-distribution'
import { createArtComponent } from './react/create-art-component'

type MolnarRadialDistributionProps = ArtProps<MolnarRadialDistributionSettings>

const MolnarRadialDistribution: (props: MolnarRadialDistributionProps) => ReactElement =
	createArtComponent(molnarRadialDistribution)

export { MolnarRadialDistribution }

export type { MolnarRadialDistributionProps }
