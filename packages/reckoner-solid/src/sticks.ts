import { sticks, type SticksSettings } from '@journ/reckoner-core/arts/sticks'
import { createArtComponent, type ArtProps } from './create-art-component.jsx'

type SticksProps = ArtProps<SticksSettings>

const Sticks = createArtComponent(sticks)

export { Sticks }

export type { SticksProps }
