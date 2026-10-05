import { TagInput } from '@journ/bloom/tag-input'
import { Column } from './frame'

const isEmail = (tag: string) => /^\S+@\S+\.\S+$/.test(tag)

export const Default = () => (
	<Column>
		<TagInput.Root defaultValue={['hanna@thedailygrind.com']} validate={isEmail}>
			<TagInput.Tags />
			<TagInput.Field aria-label='Recipients' placeholder='Add an email' />
		</TagInput.Root>
		<p className='text-sm/5 opacity-70'>Enter or comma adds. Backspace removes the last. Paste a list.</p>
	</Column>
)

export const Free = () => (
	<Column>
		<TagInput.Root defaultValue={['Kitchen', 'Bar']}>
			<TagInput.Tags />
			<TagInput.Field aria-label='Areas' placeholder='Add an area' />
		</TagInput.Root>
	</Column>
)

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Bloom / components / Tag Input' }
