'use client'

import * as RadixAlertDialog from '@radix-ui/react-alert-dialog'
import { createModalContent } from './lib/modal-content'
import { Actions } from './lib/modal-parts'
import { part } from './lib/part'

const Root = RadixAlertDialog.Root
const Trigger = RadixAlertDialog.Trigger
const Cancel = RadixAlertDialog.Cancel
const Action = RadixAlertDialog.Action

const Content = createModalContent(RadixAlertDialog, 'alert-dialog')
const Title = part(RadixAlertDialog.Title, 'alert-dialog-title')
const Description = part(RadixAlertDialog.Description, 'alert-dialog-description')

export { Root, Trigger, Content, Title, Description, Actions, Cancel, Action }
