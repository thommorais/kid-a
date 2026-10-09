import { HiddenSquares } from '@journ/reckoner/hidden-squares'
import type { ReactElement, ReactNode } from 'react'

const fill = { display: 'block', width: '100%', height: '100%' } as const

const Stage = ({ dark = false, children }: { dark?: boolean; children: ReactNode }): ReactElement => (
	<div style={{ position: 'relative', height: '100dvh', overflow: 'hidden', background: dark ? '#0b0b0f' : '#ffffff' }}>
		{children}
	</div>
)

export const Light = () => (
	<Stage>
		<HiddenSquares style={fill} />
	</Stage>
)

export const Dark = () => (
	<Stage dark>
		<HiddenSquares appearance='dark' style={fill} />
	</Stage>
)

export const Dense = () => (
	<Stage dark>
		<HiddenSquares appearance='dark' columns={40} rows={40} smallest={0.1} seed={7} style={fill} />
	</Stage>
)

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Reckoner / Hidden squares' }
