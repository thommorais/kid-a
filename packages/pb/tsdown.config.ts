import { defineConfig } from 'tsdown'

export default defineConfig({
	entry: {
		client: 'src/client.ts',
		connection: 'src/connection.ts',
		'create-client': 'src/create-client.ts',
		'filter-builder': 'src/filter-builder.ts',
		live: 'src/live.ts',
		'live-list': 'src/live-list.ts',
		'live-presence': 'src/live-presence.ts',
		'live-record': 'src/live-record.ts',
		where: 'src/where.ts',
	},
	format: 'esm',
	platform: 'neutral',
	tsconfig: 'tsconfig.lib.json',
	dts: true,
	fixedExtension: false,
})
