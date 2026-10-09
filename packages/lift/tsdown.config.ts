import { defineConfig } from 'tsdown'

export default defineConfig({
	entry: {
		'prefers-reduced-motion': 'src/prefers-reduced-motion.ts',
		logger: 'src/lib/logger.ts',
		'required-context': 'src/required-context.ts',
		'use-callback-ref': 'src/use-callback-ref.ts',
		'use-controllable-state': 'src/use-controllable-state.ts',
		'use-debounce-state': 'src/use-debounce-state.ts',
		'use-debounced-callback': 'src/use-debounced-callback.ts',
		'use-debounced-value': 'src/use-debounced-value.ts',
		'use-did-update': 'src/use-did-update.ts',
		'use-disclosure': 'src/use-disclosure.ts',
		'use-draft': 'src/use-draft.ts',
		'use-logger': 'src/use-logger.ts',
		'use-long-press': 'src/use-long-press.ts',
		'use-map': 'src/use-map.ts',
		'use-pagination': 'src/use-pagination.ts',
		'use-uncontrolled': 'src/use-uncontrolled.ts',
		'use-validated-state': 'src/use-validated-state.ts',
	},
	format: 'esm',
	platform: 'neutral',
	tsconfig: 'tsconfig.lib.json',
	dts: true,
	fixedExtension: false,
})
