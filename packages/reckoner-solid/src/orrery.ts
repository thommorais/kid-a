import { orrery, type OrrerySettings } from '@journ/reckoner-core/arts/orrery'
import { createArtComponent, type ArtProps } from './create-art-component.jsx'

type OrreryProps = ArtProps<OrrerySettings>

const Orrery = createArtComponent(orrery)

export { Orrery }

export type { OrreryProps }
