import type { ReactElement } from 'react'
import { sticks, type SticksSettings } from '@journ/reckoner-core/arts/sticks'
import { createArtComponent, type ArtProps } from './react/create-art-component'

type SticksProps = ArtProps<SticksSettings>

const Sticks: (props: SticksProps) => ReactElement = createArtComponent(sticks)

export { Sticks }

export type { SticksProps }
