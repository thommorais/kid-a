import { Sticks } from '@journ/reckoner/sticks'
import type { ReactElement, ReactNode } from 'react'

const fill = { display: 'block', width: '100%', height: '100%' } as const

const Stage = ({ dark = false, children }: { dark?: boolean; children: ReactNode }): ReactElement => (
	<div style={{ position: 'relative', height: '100dvh', overflow: 'hidden', background: dark ? '#0b0b0f' : '#ffffff' }}>
		{children}
	</div>
)

export const Light = () => (
	<Stage>
		<Sticks style={fill} />
	</Stage>
)

export const Dark = () => (
	<Stage dark>
		<Sticks appearance='dark' style={fill} />
	</Stage>
)

export const WidePull = () => (
	<Stage dark>
		<Sticks appearance='dark' radius={12} seed={7} style={fill} />
	</Stage>
)

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Reckoner / Sticks' }
