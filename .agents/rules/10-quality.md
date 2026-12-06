# Code Quality Rules

- **No fake UI:** Never ship fake buttons, dead links, non-functional controls, or placeholder-only interactive elements.
- **Real validated forms:** Every form must validate both client-side and server-side using shared Zod schemas (`lib/validation/`) and submit to a real handler.
- **Complete UI states:** Handle loading, empty, and error states gracefully on every page, table, and interactive view.
- **Small, modular files:** Keep components, hooks, queries, and actions focused, single-purpose, and concise.
- **Strict TypeScript:** TypeScript `strict` mode is mandatory. Never use `any`; use explicit types, inferred Zod types, and narrow guards.
