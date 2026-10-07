import type { ComponentPropsWithRef } from 'react'
import { part } from './lib/part'
import type { Styled } from './styled'

type IconButtonProps = ComponentPropsWithRef<'button'>

const IconButton: Styled<'button'> = part('button', 'icon-button', { type: 'button' })

export { IconButton }
export type { IconButtonProps }
