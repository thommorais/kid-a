import { useLayoutEffect, useRef, type ReactElement } from 'react'
import { mountDemo } from 'virtual:lotus-solid-demos'
import type { DemoArgs, DemoName } from './types'
import './stories.css'

type SolidStory = ((args: DemoArgs) => ReactElement) & {
	args?: DemoArgs
	argTypes?: Record<string, { options: string[]; control: { type: 'select' } }>
}

const createSolidStory = (name: DemoName): SolidStory => {
	const SolidStory = (args: DemoArgs) => {
		const host = useRef<HTMLDivElement>(null)
		useLayoutEffect(() => {
			if (host.current) return mountDemo(name, host.current, args)
		}, [args])
		return <div ref={host} className='lotus-solid-story' data-solid-demo={name} data-solid-library='lotus-solid' />
	}
	return SolidStory
}

export { createSolidStory }
