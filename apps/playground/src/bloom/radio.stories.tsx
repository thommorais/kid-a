import { Avatar } from '@journ/bloom/avatar'
import { Radio } from '@journ/bloom/radio'
import { Check, FlaskConical, Footprints, MessageCircle, Smile, Stethoscope, Syringe } from 'lucide-react'
import { Column } from './frame'

export const Default = () => (
	<Column>
		<Radio.Group defaultValue='week' aria-label='Period'>
			<label className='flex items-center gap-3 text-sm'>
				<Radio.Item value='week' />
				This week
			</label>
			<label className='flex items-center gap-3 text-sm'>
				<Radio.Item value='month' />
				This month
			</label>
			<label className='flex items-center gap-3 text-sm opacity-60'>
				<Radio.Item value='year' disabled />
				This year (disabled)
			</label>
		</Radio.Group>
	</Column>
)

export const Cards = () => (
	<Column>
		<Radio.Group defaultValue='step' aria-label='First time'>
			<Radio.Card value='step'>
				<Footprints className='size-5' />
				First step
				<Radio.CardIndicator>
					<Check />
				</Radio.CardIndicator>
			</Radio.Card>
			<Radio.Card value='word'>
				<MessageCircle className='size-5' />
				First word
				<Radio.CardIndicator>
					<Check />
				</Radio.CardIndicator>
			</Radio.Card>
			<Radio.Card value='tooth' disabled>
				<Smile className='size-5' />
				First tooth (disabled)
				<Radio.CardIndicator>
					<Check />
				</Radio.CardIndicator>
			</Radio.Card>
		</Radio.Group>
	</Column>
)

export const Tiles = () => (
	<Column>
		<Radio.Group defaultValue='vaccine' aria-label='Event type' className='grid grid-cols-3 gap-2'>
			<Radio.Card shape='tile' value='vaccine'>
				<Syringe />
				Vaccine
			</Radio.Card>
			<Radio.Card shape='tile' value='visit'>
				<Stethoscope />
				Visit
			</Radio.Card>
			<Radio.Card shape='tile' value='exam'>
				<FlaskConical />
				Exam
			</Radio.Card>
		</Radio.Group>
	</Column>
)

export const People = () => (
	<Column>
		<Radio.Group defaultValue='helena' aria-label='Child'>
			<Radio.Card value='helena'>
				<Avatar.Root>
					<Avatar.Fallback>H</Avatar.Fallback>
				</Avatar.Root>
				<span className='flex flex-col'>
					<span>Helena</span>
					<span className='font-mono text-xs uppercase opacity-60'>2y 4m</span>
				</span>
				<Radio.CardIndicator>
					<Check />
				</Radio.CardIndicator>
			</Radio.Card>
			<Radio.Card value='tom'>
				<Avatar.Root>
					<Avatar.Fallback>T</Avatar.Fallback>
				</Avatar.Root>
				<span className='flex flex-col'>
					<span>Tom</span>
					<span className='font-mono text-xs uppercase opacity-60'>5y 2m</span>
				</span>
				<Radio.CardIndicator>
					<Check />
				</Radio.CardIndicator>
			</Radio.Card>
		</Radio.Group>
	</Column>
)

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Bloom / components / Radio' }
