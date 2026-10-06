import type { ReactElement, SVGProps } from 'react'
import type { IconName } from './register'

type IconProps = Omit<SVGProps<SVGSVGElement>, 'name'> & {
	name: IconName
	size?: number | string
}

/** Draws one symbol of the sprite that IconSprites put on the page. */
const Icon = ({ name, size = 16, ...props }: IconProps): ReactElement => (
	<svg height={size} width={size} {...props} aria-hidden data-slot='icon'>
		<use href={`#${name}`} />
	</svg>
)

export { Icon }
export type { IconProps }
