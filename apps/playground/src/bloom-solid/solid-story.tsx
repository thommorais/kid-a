import { useLayoutEffect, useRef, type ReactElement } from 'react'
import { mountDemo } from 'virtual:bloom-solid-demos'
import type { DemoArgs, DemoName } from './types'
import './stories.css'

type SolidStory = ((args: DemoArgs) => ReactElement) & {
	args?: DemoArgs
	argTypes?: Record<string, { options: readonly (string | number)[]; control: { type: 'select' | 'radio' } }>
}

const createSolidStory = (name: DemoName): SolidStory => {
	const SolidStory = (args: DemoArgs) => {
		const host = useRef<HTMLDivElement>(null)
		useLayoutEffect(() => {
			if (host.current) return mountDemo(name, host.current, args)
		}, [args])
		return <div ref={host} className='bloom-solid-story' data-solid-demo={name} data-solid-library='bloom-solid' />
	}
	return SolidStory
}

export { createSolidStory }
