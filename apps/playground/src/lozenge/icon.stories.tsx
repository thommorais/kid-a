import { Icon, IconSprites, type IconName } from '@journ/lozenge'
import { Frame } from '../lotus/frame'

type Args = { name: IconName; size: number }

const names = [
	'bell',
	'calendar',
	'check',
	'power',
	'search',
	'settings',
	'share',
	'star',
	'trash',
	'x',
] as const satisfies IconName[]

const sizes = [12, 16, 24, 32, 48]

const Sprite = () => <IconSprites src='/icons/sprite.svg' />

export const Default = ({ name, size }: Args) => (
	<Frame>
		<Sprite />
		<Icon name={name} size={size} />
	</Frame>
)
Default.args = { name: 'star', size: 24 } satisfies Args
Default.argTypes = {
	name: { options: names, control: { type: 'select' } },
	size: { control: { type: 'range', min: 12, max: 96, step: 4 } },
}

export const All = () => (
	<Frame>
		<Sprite />
		{names.map(name => (
			<Icon key={name} name={name} size={24} />
		))}
	</Frame>
)

export const Sizes = () => (
	<Frame>
		<Sprite />
		{sizes.map(size => (
			<Icon key={size} name='star' size={size} />
		))}
	</Frame>
)

export const Colors = () => (
	<Frame>
		<Sprite />
		<Icon name='bell' size={24} className='text-red-500' />
		<Icon name='bell' size={24} className='text-emerald-500' />
		<Icon name='bell' size={24} className='text-sky-500' />
	</Frame>
)

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Lozenge / Icon' }
