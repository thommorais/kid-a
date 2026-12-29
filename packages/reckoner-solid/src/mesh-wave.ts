import { meshWave, type MeshWaveSettings } from '@journ/reckoner-core/arts/mesh-wave'
import { createArtComponent, type ArtProps } from './create-art-component.jsx'

type MeshWaveProps = ArtProps<MeshWaveSettings>

const MeshWave = createArtComponent(meshWave)

export { MeshWave }

export type { MeshWaveProps }
