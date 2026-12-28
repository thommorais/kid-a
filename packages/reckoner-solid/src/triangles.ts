import { triangles, type TrianglesSettings } from '@journ/reckoner-core/arts/triangles'
import { createArtComponent, type ArtProps } from './create-art-component.jsx'

type TrianglesProps = ArtProps<TrianglesSettings>

const Triangles = createArtComponent(triangles)

export { Triangles }

export type { TrianglesProps }
