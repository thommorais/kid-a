import { defineConfig } from 'tsdown'

export default defineConfig({
	entry: {
		tailwind: 'src/tailwind.ts',
		'toast-store': 'src/toast-store.ts',
		'toast-timer': 'src/toast-timer.ts',
		'toast-layout': 'src/toast-layout.ts',
		'drawer-drag': 'src/drawer-drag.ts',
		'slider-math': 'src/slider-math.ts',
		roving: 'src/roving.ts',
		floating: 'src/floating.ts',
		clamp: 'src/clamp.ts',
		debounce: 'src/debounce.ts',
		month: 'src/month.ts',
		number: 'src/number.ts',
		'parse-date': 'src/parse-date.ts',
		'safe-return': 'src/safe-return.ts',
		time: 'src/time.ts',
		'try-catch': 'src/try-catch.ts',
	},
	format: 'esm',
	platform: 'neutral',
	tsconfig: 'tsconfig.lib.json',
	dts: true,
	fixedExtension: false,
})
