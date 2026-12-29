# Lotus Solid design system

`@journ/lotus-solid` applies Lotus's visual language to SolidJS 2 primitives. It owns styles and decorative content. `@journ/nude-solid` owns state, browser behavior, keyboard navigation, and ARIA.

## Appearance

Use flat, saturated color blocks on a near-black canvas, large rounded shapes, condensed uppercase display type, and monospace micro labels. Display type uses Barlow Condensed through `font-journ-display`. Body text uses the host application font. Load the typeface in the application or override `--font-journ-display`.

Use `journ-*` tokens for color. Shared light and dark pairings live in `src/lib/theme.ts`. Tone maps live in `src/lib/tones.ts`. Components must not repeat dark variants or introduce raw colors.

Neutral buttons invert with the theme. Colored buttons, cards, and dialogs use a solid fill with `journ-ink` text. Cards have no border. A faint ring separates them from the canvas in light mode. Secondary text uses opacity.

Cards, dialogs, and tiles use `rounded-journ`. The `--radius-journ` token controls that radius. Pressable and label-like parts are full pills: buttons, inputs, selects, tabs, the nav bar, and the composer.

## Composition

- Wrap the corresponding `nude-solid` part. Keep state and event handling in the primitive.
- Keep provider and root contracts intact. Re-export each compound's `useX` function for custom parts.
- Use independent parts and children. Avoid layout flags that insert or remove optional sections.
- Read reactive props where they are used. Do not destructure props in a component body.
- Use functional components and immutable data. New source files contain no code comments.
- Structural parts preserve typed `as` composition. Native control refs point to the input or select.
- Merge Solid's `class` values through the shared `cn` helper. Keep consumer overrides last.
- Remove variant props before forwarding props to the DOM.

## Controls and feedback

Use native inputs inside the Checkbox, Radio, and Switch label structures. Decorative marks must remain hidden from assistive technology. Keep inputs focusable and preserve their native form behavior.

Pressable controls use keyboard focus outlines. Touch layouts provide at least 44px hit areas. Text inputs use 16px on mobile and 14px on larger screens.

Native dialogs enter the browser's modal top layer. Closed dialogs must retain their native hidden state. Apply flex layout only under the `open` selector. The primitive manages focus and dismissal.

Use transforms and opacity for motion. Pressable parts scale to 96% while pressed. Dialog and popover entry scales from 85% over 200ms. Content reveal lasts 120ms. Overlays and disclosures animate in and out with the presets in `@journ/nude-solid/motion`, which play nothing under reduced motion. Gate CSS animations behind `motion-safe` and remove transition motion under reduced motion.

## CSS delivery

`styles.css` includes precompiled Tailwind utilities and tokens. Consumers can use it without Tailwind.

`tokens.css` provides theme tokens, theme selection, motion utilities, and the scrollbar utility for applications that run Tailwind themselves. The visual values match React Lotus, but the Solid library has no dependency on that package.

## Scope

The catalog covers the 40 components currently available in `nude-solid`. Spinner and TouchTarget are additional presentational helpers. Add new behavioral components to `nude-solid` before introducing their Lotus style layer.

Run the package lint target to check token colors, shared theme pairings, typography, focus outlines, scrollbar styling, and spacing.

The Midday compositions follow the React Lotus reference styles. Chart rendering uses Solid SVG parts. Native popovers own combobox dismissal and focus behavior. Scenario and billing roots render no DOM, with a separate Frame for layout and keyboard navigation.
