'use client'

import * as RadixAlertDialog from '@radix-ui/react-alert-dialog'
import { createModalContent, type ModalContentPart } from './lib/modal-content'
import { Actions } from './lib/modal-parts'
import { part } from './lib/part'
import type { Styled } from './styled'

const Root: typeof RadixAlertDialog.Root = RadixAlertDialog.Root
const Trigger: typeof RadixAlertDialog.Trigger = RadixAlertDialog.Trigger
const Cancel: typeof RadixAlertDialog.Cancel = RadixAlertDialog.Cancel
const Action: typeof RadixAlertDialog.Action = RadixAlertDialog.Action

const Content: ModalContentPart<typeof RadixAlertDialog> = createModalContent(RadixAlertDialog, 'alert-dialog')
const Title: Styled<typeof RadixAlertDialog.Title> = part(RadixAlertDialog.Title, 'alert-dialog-title')
const Description: Styled<typeof RadixAlertDialog.Description> = part(
	RadixAlertDialog.Description,
	'alert-dialog-description',
)

export { Root, Trigger, Content, Title, Description, Actions, Cancel, Action }
