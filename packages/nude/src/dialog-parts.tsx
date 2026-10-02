'use client'

import * as RadixDialog from '@radix-ui/react-dialog'
import { createModalContent } from './lib/modal-content'
import { Actions, Body } from './lib/modal-parts'
import { part } from './lib/part'

const Root = RadixDialog.Root
const Trigger = RadixDialog.Trigger
const Close = RadixDialog.Close

const Content = createModalContent(RadixDialog, 'dialog')
const Title = part(RadixDialog.Title, 'dialog-title')
const Description = part(RadixDialog.Description, 'dialog-description')

export { Root, Trigger, Close, Content, Title, Description, Body, Actions }
