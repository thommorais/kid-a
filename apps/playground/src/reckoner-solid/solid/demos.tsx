import * as animations from '@journ/reckoner-solid'
import { render } from '@solidjs/web'
import { createSignal } from 'solid-js'
import type { MountDemo } from '../types'

export const mountDemo: MountDemo = (host, animation, initial) => {
	const Art = animations[animation]
	const [settings, update] = createSignal(initial)
	const dispose = render(
		() => <Art {...settings()} style={{ display: 'block', width: '100%', height: '100%' }} />,
		host,
	)
	return { dispose, update }
}
