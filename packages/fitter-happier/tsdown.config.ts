import { defineConfig } from 'tsdown'

export default defineConfig({
	entry: {
		index: 'src/index.ts',
		clamp: 'src/clamp.ts',
		debounce: 'src/debounce.ts',
		month: 'src/month.ts',
		number: 'src/number.ts',
		'parse-date': 'src/parse-date.ts',
		time: 'src/time.ts',
	},
	format: 'esm',
	platform: 'neutral',
	tsconfig: 'tsconfig.lib.json',
	dts: true,
	fixedExtension: false,
})
