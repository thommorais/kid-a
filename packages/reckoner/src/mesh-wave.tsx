import type { ReactElement } from 'react'
import { meshWave, type MeshWaveSettings } from '@journ/reckoner-core/arts/mesh-wave'
import { createArtComponent, type ArtProps } from './react/create-art-component'

type MeshWaveProps = ArtProps<MeshWaveSettings>

const MeshWave: (props: MeshWaveProps) => ReactElement = createArtComponent(meshWave)

export { MeshWave }

export type { MeshWaveProps }
