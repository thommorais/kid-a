import { OtpInput } from '@journ/lotus/otp-input'
import { useState } from 'react'
import { Column } from './frame'

export const Default = ({ length }: { length: number }) => {
	const [code, setCode] = useState('')
	const [sent, setSent] = useState<string | null>(null)
	return (
		<Column>
			<OtpInput.Root validationType='numeric' autoSubmit onValueChange={setCode} onAutoSubmit={setSent}>
				{Array.from({ length }, (_, index) => (
					<OtpInput.Slot key={index} aria-label={`Digit ${index + 1}`} className='size-11 flex-1' />
				))}
				<OtpInput.Hidden />
			</OtpInput.Root>
			<p className='text-sm/5 opacity-70'>{sent ? `Verified ${sent}` : `Code so far: ${code || 'none'}`}</p>
		</Column>
	)
}
Default.args = { length: 6 }

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Lotus / components / Otp Input' }
