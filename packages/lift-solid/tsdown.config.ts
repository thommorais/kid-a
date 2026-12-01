import { defineConfig } from 'tsdown'

export default defineConfig({
	entry: {
		'prefers-reduced-motion': 'src/prefers-reduced-motion.ts',
		'required-context': 'src/required-context.ts',
		'create-callback-ref': 'src/create-callback-ref.ts',
		'create-controllable-state': 'src/create-controllable-state.ts',
		'create-debounced-state': 'src/create-debounced-state.ts',
		'create-debounced-callback': 'src/create-debounced-callback.ts',
		'create-debounced-value': 'src/create-debounced-value.ts',
		'create-did-update': 'src/create-did-update.ts',
		'create-disclosure': 'src/create-disclosure.ts',
		'create-draft': 'src/create-draft.ts',
		'create-map': 'src/create-map.ts',
		'create-pagination': 'src/create-pagination.ts',
		'create-uncontrolled': 'src/create-uncontrolled.ts',
		'create-validated-state': 'src/create-validated-state.ts',
	},
	format: 'esm',
	platform: 'neutral',
	tsconfig: 'tsconfig.lib.json',
	dts: true,
	fixedExtension: false,
})
