import { defineConfig, type UserConfig } from 'tsdown'

const shared: UserConfig = {
	format: 'esm',
	tsconfig: 'tsconfig.lib.json',
	fixedExtension: false,
}

const config: UserConfig[] = defineConfig([
	{ ...shared, entry: { index: 'src/index.ts' }, platform: 'neutral', dts: true },
	{ ...shared, entry: { cli: 'src/cli/main.ts' }, platform: 'node', dts: false },
])

export { config as default }
