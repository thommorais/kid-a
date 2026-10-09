import type { ReactElement } from 'react'
import type { ArtProps } from './domain/art'
import { triangles, type TrianglesSettings } from './domain/arts/triangles'
import { createArtComponent } from './react/create-art-component'

type TrianglesProps = ArtProps<TrianglesSettings>

const Triangles: (props: TrianglesProps) => ReactElement = createArtComponent(triangles)

export { Triangles }

export type { TrianglesProps }
