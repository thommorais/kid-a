type Animation =
	| 'ChaoticCircles'
	| 'MeshWave'
	| 'MolnarInterruptions'
	| 'NoiseCircle'
	| 'Orrery'
	| 'Sticks'
	| 'Topographic'
	| 'Triangles'
type Settings = { appearance?: 'light' | 'dark' } & Record<string, string | number>
type MountDemo = (
	host: HTMLElement,
	animation: Animation,
	settings: Settings,
) => {
	update: (settings: Settings) => void
	dispose: () => void
}
export type { Animation, MountDemo, Settings }
