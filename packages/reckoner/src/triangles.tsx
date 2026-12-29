import type { ReactElement } from 'react'
import { triangles, type TrianglesSettings } from '@journ/reckoner-core/arts/triangles'
import { createArtComponent, type ArtProps } from './react/create-art-component'

type TrianglesProps = ArtProps<TrianglesSettings>

const Triangles: (props: TrianglesProps) => ReactElement = createArtComponent(triangles)

export { Triangles }

export type { TrianglesProps }
