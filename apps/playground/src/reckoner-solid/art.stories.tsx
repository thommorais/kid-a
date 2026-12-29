import { useEffect, useRef } from 'react'
import { mountDemo } from 'virtual:reckoner-solid-demos'
import { Playground as circles } from '../reckoner/chaotic-circles.stories'
import { Playground as wave } from '../reckoner/mesh-wave.stories'
import { Playground as interruptions } from '../reckoner/molnar-interruptions.stories'
import { Playground as noise } from '../reckoner/noise-circle.stories'
import { Playground as orrery } from '../reckoner/orrery.stories'
import { Playground as sticks } from '../reckoner/sticks.stories'
import { Playground as topographic } from '../reckoner/topographic.stories'
import { Playground as triangles } from '../reckoner/triangles.stories'
import type { Animation, Settings } from './types'

const story = (animation: Animation, controls: { args: object; argTypes: object }) => {
	const Story = (settings: Settings) => {
		const host = useRef<HTMLDivElement>(null)
		const demo = useRef<ReturnType<typeof mountDemo> | null>(null)
		const initial = useRef(settings)
		useEffect(() => {
			if (!host.current) return
			const instance = mountDemo(host.current, animation, initial.current)
			demo.current = instance
			return instance.dispose
		}, [])
		useEffect(() => {
			demo.current?.update(settings)
		}, [settings])
		return (
			<div
				ref={host}
				style={{
					height: '100dvh',
					overflow: 'hidden',
					background: settings.appearance === 'dark' ? '#0b0b0f' : '#fff',
				}}
			/>
		)
	}
	Story.args = controls.args
	Story.argTypes = controls.argTypes
	return Story
}

export const ChaoticCircles = story('ChaoticCircles', circles)
export const MeshWave = story('MeshWave', wave)
export const MolnarInterruptions = story('MolnarInterruptions', interruptions)
export const NoiseCircle = story('NoiseCircle', noise)
export const Orrery = story('Orrery', orrery)
export const Sticks = story('Sticks', sticks)
export const Topographic = story('Topographic', topographic)
export const Triangles = story('Triangles', triangles)

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Reckoner Solid' }
