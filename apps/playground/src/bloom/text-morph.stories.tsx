import { Button } from '@journ/bloom/button'
import { TextMorph } from '@journ/bloom/text-morph'
import { useState } from 'react'
import { Column } from './frame'

const lines = ['Syncing your POS', 'Reading payroll', 'Matching invoices', 'All caught up']

export const Default = () => {
	const [index, setIndex] = useState(0)
	return (
		<Column>
			<TextMorph className='text-xl/7 font-medium'>{lines[index] ?? ''}</TextMorph>
			<Button tone='outline' className='self-start' onClick={() => setIndex(current => (current + 1) % lines.length)}>
				Next status
			</Button>
		</Column>
	)
}

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Bloom / components / Text Morph' }
