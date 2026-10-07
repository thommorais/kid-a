import { part } from './part'
import type { Styled } from '../styled'

/** Shared by Dialog, AlertDialog, Sheet and Drawer. */
const Body: Styled<'div'> = part('div', 'modal-body')
const Actions: Styled<'div'> = part('div', 'modal-actions')

export { Actions, Body }
