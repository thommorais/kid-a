import { CharacterCount } from '@journ/lotus/character-count'
import { Textarea } from '@journ/lotus/textarea'
import { Column } from './frame'

const label = 'font-mono text-[0.625rem]/[0.875rem] tracking-wider uppercase opacity-60'

export const Default = () => (
	<Column>
		<CharacterCount.Root defaultValue='She looked at the moon and said it was hers.' max={140}>
			<CharacterCount.Frame>
				<div className='flex items-center justify-between'>
					<span className={label}>Phrase</span>
					<span>
						<CharacterCount.Count />
						<CharacterCount.Max />
					</span>
				</div>
				<CharacterCount.Control>
					<Textarea aria-label='Phrase' />
				</CharacterCount.Control>
			</CharacterCount.Frame>
		</CharacterCount.Root>
	</Column>
)

export const Over = () => (
	<Column>
		<CharacterCount.Root defaultValue='She looked at the moon and said it was hers.' max={20}>
			<CharacterCount.Frame>
				<div className='flex items-center justify-between'>
					<span className={label}>Phrase</span>
					<span>
						<CharacterCount.Count />
						<CharacterCount.Max />
					</span>
				</div>
				<CharacterCount.Control>
					<Textarea aria-label='Phrase' />
				</CharacterCount.Control>
			</CharacterCount.Frame>
		</CharacterCount.Root>
	</Column>
)

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Lotus / components / CharacterCount' }
