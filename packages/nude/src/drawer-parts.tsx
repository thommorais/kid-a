'use client'

import { Drawer as Vaul } from 'vaul'
import { createModalContent } from './lib/modal-content'
import { Actions, Body } from './lib/modal-parts'
import { part } from './lib/part'

const Root = Vaul.Root
const Trigger = Vaul.Trigger
const Close = Vaul.Close

const Content = createModalContent(Vaul, 'drawer')
const Title = part(Vaul.Title, 'drawer-title')
const Description = part(Vaul.Description, 'drawer-description')

export { Root, Trigger, Close, Content, Title, Description, Body, Actions }
