import type { ComponentProps, ReactElement } from 'react'

type HiddenInputProps = Omit<ComponentProps<'input'>, 'type'>

const HiddenInput = (props: HiddenInputProps): ReactElement => <input {...props} type='hidden' />

export { HiddenInput }
export type { HiddenInputProps }
