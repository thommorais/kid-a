import type { ComponentPropsWithRef, ComponentType } from 'react'
import { button, buttonContent, type ButtonProps } from '../button'
import { cn } from './cn'

type TriggerProps = ComponentPropsWithRef<'button'> & { tone?: ButtonProps['tone'] }

/** Styles a nude picker's trigger as a field button and its value as truncating text. */
const stylePicker = <V extends { className?: string }>(parts: {
	Trigger: ComponentType<ComponentPropsWithRef<'button'>>
	Value: ComponentType<V>
}) => {
	const Trigger = ({ tone = 'field', className, children, ...props }: TriggerProps) => (
		<parts.Trigger {...props} className={button({ tone, class: cn('justify-start', className) })}>
			{buttonContent(children)}
		</parts.Trigger>
	)

	const Value = ({ className, ...props }: V) => (
		<parts.Value {...(props as V)} className={cn('truncate data-[placeholder=true]:opacity-70', className)} />
	)

	return { Trigger, Value }
}

export { stylePicker }
