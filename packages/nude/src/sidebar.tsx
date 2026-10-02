import { part } from './lib/part'

const Layout = part('div', 'sidebar-layout')
const Content = part('main', 'sidebar-content')
const Root = part('aside', 'sidebar')
const Header = part('div', 'sidebar-header')
const Body = part('nav', 'sidebar-body')
const Section = part('div', 'sidebar-section')
const Heading = part('h3', 'sidebar-heading')
const Item = part('a', 'sidebar-item')
const Footer = part('div', 'sidebar-footer')

const Sidebar = { Layout, Root, Header, Body, Section, Heading, Item, Footer, Content }

export { Sidebar }
