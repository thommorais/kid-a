import * as Separator from '@radix-ui/react-separator'
import type { ComponentPropsWithRef, JSX } from 'react'
import { part } from './lib/part'
import type { Styled } from './styled'

type TitleProps = ComponentPropsWithRef<'h2'> & { level?: 1 | 2 | 3 | 4 | 5 | 6 }

const Root: Styled<'div'> = part('div', 'section-heading')

const Title = ({ level = 2, ...props }: TitleProps): JSX.Element => {
	const Element = `h${level}` as const

	return <Element data-slot='section-heading-title' {...props} />
}

const Rule: Styled<typeof Separator.Root> = part(Separator.Root, 'section-heading-rule', {
	orientation: 'horizontal',
	decorative: true,
})

const Action: Styled<'div'> = part('div', 'section-heading-action')

const SectionHeading: {
	Root: typeof Root
	Title: typeof Title
	Rule: typeof Rule
	Action: typeof Action
} = { Root, Title, Rule, Action }

export { SectionHeading }
export type { TitleProps as SectionHeadingTitleProps }
