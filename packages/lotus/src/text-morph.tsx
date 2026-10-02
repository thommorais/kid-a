import { TextMorph as NudeTextMorph, type TextMorphProps as NudeProps } from '@journ/nude/text-morph'
import { cn } from './lib/cn'

/**
 * Plays text one character at a time. When the text changes, only the characters
 * that differ drop in again. Screen readers get the whole string once.
 */
type TextMorphProps = Omit<NudeProps, 'classNames'>

const TextMorph = ({ className, ...props }: TextMorphProps) => (
	<NudeTextMorph
		{...props}
		className={cn('whitespace-pre', className)}
		classNames={{ label: 'sr-only', char: 'inline-block whitespace-pre' }}
	/>
)

export { TextMorph }
export type { TextMorphProps }
