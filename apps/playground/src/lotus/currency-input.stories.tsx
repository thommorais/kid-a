import { CurrencyInput } from '@journ/lotus/currency-input'
import { useState } from 'react'
import { Column } from './frame'

type Args = { locale: 'en' | 'pt' }

export const Default = ({ locale }: Args) => {
	const [amount, setAmount] = useState<number | null>(1234.5)
	return (
		<Column>
			<CurrencyInput.Root
				locale={locale}
				currency={locale === 'pt' ? 'BRL' : 'USD'}
				value={amount}
				onValueChange={setAmount}
				min={0}
			>
				<CurrencyInput.Field aria-label='Amount' />
			</CurrencyInput.Root>
			<p className='text-sm/5 opacity-70'>{amount === null ? 'Empty' : `Stored as ${amount}`}</p>
		</Column>
	)
}
Default.args = { locale: 'en' } satisfies Args
Default.argTypes = { locale: { options: ['en', 'pt'], control: { type: 'select' } } }

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Lotus / components / Currency Input' }
