import { defineConfig } from 'tsdown'

export default defineConfig({
	entry: {
		status: 'src/status.ts',
		'create-connection-status': 'src/create-connection-status.ts',
		'create-live-list': 'src/create-live-list.ts',
		'create-live-record': 'src/create-live-record.ts',
		'create-presence': 'src/create-presence.ts',
		'page-visibility': 'src/page-visibility.ts',
	},
	format: 'esm',
	platform: 'neutral',
	tsconfig: 'tsconfig.lib.json',
	dts: true,
	fixedExtension: false,
})
