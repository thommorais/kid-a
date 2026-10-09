import { defineConfig } from 'tsdown'

export default defineConfig({
	entry: {
		clamp: 'src/clamp.ts',
		debounce: 'src/debounce.ts',
		'idle-queue': 'src/idle-queue/index.ts',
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
