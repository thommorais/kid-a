import { defineConfig } from 'tsdown'

export default defineConfig([
	{
		entry: { index: 'src/index.ts' },
		format: 'esm',
		platform: 'neutral',
		tsconfig: 'tsconfig.lib.json',
		dts: true,
		fixedExtension: false,
	},
	{
		entry: { cli: 'src/cli/main.ts' },
		format: 'esm',
		platform: 'node',
		tsconfig: 'tsconfig.lib.json',
		dts: false,
		fixedExtension: false,
	},
])
