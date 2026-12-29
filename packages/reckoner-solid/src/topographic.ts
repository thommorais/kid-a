import { topographic, type TopographicSettings } from '@journ/reckoner-core/arts/topographic'
import { createArtComponent, type ArtProps } from './create-art-component.jsx'

type TopographicProps = ArtProps<TopographicSettings>

const Topographic = createArtComponent(topographic)

export { Topographic }

export type { TopographicProps }
