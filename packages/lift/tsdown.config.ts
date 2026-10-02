import { defineConfig } from 'tsdown'

export default defineConfig({
	entry: {
		index: 'src/index.ts',
		'prefers-reduced-motion': 'src/prefers-reduced-motion.ts',
		'required-context': 'src/required-context.ts',
		'use-controllable-state': 'src/use-controllable-state.ts',
		'use-debounced-value': 'src/use-debounced-value.ts',
		'use-draft': 'src/use-draft.ts',
	},
	format: 'esm',
	platform: 'neutral',
	tsconfig: 'tsconfig.lib.json',
	dts: true,
	fixedExtension: false,
})
