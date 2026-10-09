import { defineConfig } from 'tsdown'

export default defineConfig({
	entry: {
		'use-battery': 'src/use-battery.ts',
		'use-browser': 'src/use-browser.ts',
		'use-haptic': 'src/use-haptic.ts',
		'use-headroom': 'src/use-headroom.ts',
		'use-idle-queue': 'src/use-idle-queue.ts',
		'use-intersection-observer': 'src/use-intersection-observer.ts',
		'use-isomorphic-effect': 'src/use-isomorphic-effect.ts',
		'use-keybindings': 'src/use-keybindings.ts',
		'use-local-storage': 'src/use-local-storage.ts',
		'use-measure': 'src/use-measure.ts',
		'use-media-query': 'src/use-media-query.ts',
		'use-mouse': 'src/use-mouse.ts',
		'use-network': 'src/use-network.ts',
		'use-page-leave': 'src/use-page-leave.ts',
		'use-reduced-motion': 'src/use-reduced-motion.ts',
		'use-scroll-direction': 'src/use-scroll-direction.ts',
		'use-window-event': 'src/use-window-event.ts',
		'use-window-scroll': 'src/use-window-scroll.ts',
	},
	format: 'esm',
	platform: 'neutral',
	tsconfig: 'tsconfig.lib.json',
	dts: true,
	fixedExtension: false,
})
