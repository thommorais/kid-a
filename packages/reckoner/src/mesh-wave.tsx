import type { ReactElement } from 'react'
import type { ArtProps } from './domain/art'
import { meshWave, type MeshWaveSettings } from './domain/arts/mesh-wave'
import { createArtComponent } from './react/create-art-component'

type MeshWaveProps = ArtProps<MeshWaveSettings>

const MeshWave: (props: MeshWaveProps) => ReactElement = createArtComponent(meshWave)

export { MeshWave }

export type { MeshWaveProps }
