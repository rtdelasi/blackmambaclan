# Design System Rules

- **Tokens only:** Use design tokens (CSS variables defined in `app/globals.css` and mapped in Tailwind) and shared components in `components/ui/`.
- **No hard-coded colors:** Never hard-code hex/rgb color values inside page or feature components outside `app/globals.css`.
- **Respect reduced motion:** Every animation and transition must honor `prefers-reduced-motion` (using `useReducedMotion` / Motion config) and never block readability.
- **Mobile first:** Design and verify layouts starting at `360px` mobile width up to desktop (`1536px`) with zero horizontal overflow.
