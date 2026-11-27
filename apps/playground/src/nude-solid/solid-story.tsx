import { useEffect, useRef, type ReactElement } from 'react'
import { mountDemo } from 'virtual:nude-solid-demos'
import type { DemoArgs, DemoName } from './types'
import './stories.css'

type SolidStory = ((args: DemoArgs) => ReactElement) & {
	args?: DemoArgs
	argTypes?: Record<string, { options: string[]; control: { type: 'select' } }>
}

const createSolidStory = (name: DemoName): SolidStory => {
	const SolidStory = (args: DemoArgs) => {
		const host = useRef<HTMLDivElement>(null)
		useEffect(() => {
			if (host.current) return mountDemo(name, host.current, args)
		}, [args])
		return <div ref={host} className='nude-solid-story' data-solid-demo={name} />
	}
	return SolidStory
}

export { createSolidStory }
