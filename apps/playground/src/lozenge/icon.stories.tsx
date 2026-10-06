import { Icon, IconSprites, type IconName } from '@journ/lozenge'
import { Frame } from '../lotus/frame'

type Args = { name: IconName; size: number }

const libraries = {
	Lucide: ['lucide:bell', 'lucide:calendar', 'lucide:search', 'lucide:settings', 'lucide:star', 'lucide:trash'],
	Phosphor: ['ph:bell', 'ph:calendar-blank', 'ph:magnifying-glass', 'ph:gear', 'ph:star', 'ph:trash'],
	Material: [
		'material:notifications',
		'material:calendar-today',
		'material:search',
		'material:settings',
		'material:star',
		'material:delete',
	],
	Radix: ['radix:bell', 'radix:calendar', 'radix:magnifying-glass', 'radix:gear', 'radix:star', 'radix:trash'],
	Heroicons: ['hero:bell', 'hero:calendar', 'hero:magnifying-glass', 'hero:cog-6-tooth', 'hero:star', 'hero:trash'],
	Tabler: ['tabler:bell', 'tabler:calendar', 'tabler:search', 'tabler:settings', 'tabler:star', 'tabler:trash'],
	'Simple Icons': ['si:github', 'si:npm', 'si:pnpm', 'si:react', 'si:typescript', 'si:vite'],
	Local: ['local:lozenge'],
} satisfies Record<string, IconName[]>

const variants = {
	'Phosphor weights': [
		'ph:trash-thin',
		'ph:trash-light',
		'ph:trash',
		'ph:trash-bold',
		'ph:trash-fill',
		'ph:trash-duotone',
	],
	'Material styles': [
		'material:delete',
		'material:delete-outlined',
		'material:delete-round',
		'material:delete-sharp',
		'material:delete-two-tone',
	],
	'Heroicons variants': ['hero:trash', 'hero:trash-solid', 'hero:trash-mini', 'hero:trash-micro'],
	'Tabler variants': ['tabler:trash', 'tabler:trash-filled'],
} satisfies Record<string, IconName[]>

const names = Object.values(libraries).flat()
const sizes = [12, 16, 24, 32, 48]

const Sprite = () => <IconSprites src='/icons/sprite.svg' />

const Rows = ({ rows }: { rows: Record<string, IconName[]> }) => (
	<Frame>
		<Sprite />
		<div className='flex w-full flex-col gap-4'>
			{Object.entries(rows).map(([label, icons]) => (
				<div key={label} className='flex items-center gap-3'>
					<span className='w-36 text-sm'>{label}</span>
					{icons.map(name => (
						<Icon key={name} name={name} size={24} />
					))}
				</div>
			))}
		</div>
	</Frame>
)

export const Default = ({ name, size }: Args) => (
	<Frame>
		<Sprite />
		<Icon name={name} size={size} />
	</Frame>
)
Default.args = { name: 'lucide:star', size: 24 } satisfies Args
Default.argTypes = {
	name: { options: names, control: { type: 'select' } },
	size: { control: { type: 'range', min: 12, max: 96, step: 4 } },
}

export const Libraries = () => <Rows rows={libraries} />

export const Variants = () => <Rows rows={variants} />

export const Sizes = () => (
	<Frame>
		<Sprite />
		{sizes.map(size => (
			<Icon key={size} name='lucide:star' size={size} />
		))}
	</Frame>
)

export const Colors = () => (
	<Frame>
		<Sprite />
		<Icon name='lucide:bell' size={24} className='text-red-500' />
		<Icon name='ph:bell' size={24} className='text-emerald-500' />
		<Icon name='material:notifications' size={24} className='text-sky-500' />
		<Icon name='radix:bell' size={24} className='text-amber-500' />
		<Icon name='hero:bell' size={24} className='text-violet-500' />
		<Icon name='tabler:bell' size={24} className='text-pink-500' />
		<Icon name='si:github' size={24} className='text-lime-500' />
		<Icon name='local:lozenge' size={24} className='text-orange-500' />
	</Frame>
)

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Lozenge / Icon' }
