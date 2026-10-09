import { Triangles } from '@journ/reckoner/triangles'
import type { ReactElement, ReactNode } from 'react'

const fill = { display: 'block', width: '100%', height: '100%' } as const

const Stage = ({ dark = false, children }: { dark?: boolean; children: ReactNode }): ReactElement => (
	<div style={{ position: 'relative', height: '100dvh', overflow: 'hidden', background: dark ? '#0b0b0f' : '#ffffff' }}>
		{children}
	</div>
)

export const Light = () => (
	<Stage>
		<Triangles style={fill} />
	</Stage>
)

export const Dark = () => (
	<Stage dark>
		<Triangles appearance='dark' style={fill} />
	</Stage>
)

export const Coarse = () => (
	<Stage dark>
		<Triangles appearance='dark' columns={40} rows={25} chaos={0.9} style={fill} />
	</Stage>
)

export const Ordered = () => (
	<Stage dark>
		<Triangles appearance='dark' chaos={0.15} seed={7} style={fill} />
	</Stage>
)

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Reckoner / Triangles' }
