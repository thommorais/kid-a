import { Avatar } from '@journ/lotus/avatar'
import { Frame } from './frame'

const image =
	"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'><rect width='40' height='40' fill='%23f2705a'/><circle cx='20' cy='16' r='7' fill='%23fff3d6'/><rect x='8' y='26' width='24' height='14' rx='7' fill='%23fff3d6'/></svg>"

export const Default = () => (
	<Frame>
		<Avatar.Root>
			<Avatar.Image src={image} alt='Hanna' />
			<Avatar.Fallback>H</Avatar.Fallback>
		</Avatar.Root>
	</Frame>
)

export const Fallback = () => (
	<Frame>
		<Avatar.Root>
			<Avatar.Image src='/missing.png' alt='Missing' />
			<Avatar.Fallback>MS</Avatar.Fallback>
		</Avatar.Root>
	</Frame>
)

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Lotus / components / Avatar' }
