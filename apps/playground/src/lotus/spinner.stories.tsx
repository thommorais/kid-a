import { Spinner } from '@journ/lotus/spinner'
import { Frame } from './frame'

export const Default = () => (
	<Frame>
		<Spinner aria-label='Loading' />
		<Spinner aria-label='Loading' className='size-8' />
	</Frame>
)

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Lotus / components / Spinner' }
