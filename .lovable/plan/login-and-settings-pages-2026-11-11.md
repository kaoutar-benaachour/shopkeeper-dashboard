# Login and Settings Pages

## User-facing changes
- Add a responsive demo login page with email/password validation, remember-me, password visibility, forgot-password feedback, a loading state, and dashboard redirect.
- Add responsive Settings tabs for Profile, Shop, and Security, including a local photo preview and a success message after each valid save.
- Keep the new pages consistent with the shop's blue light/dark visual style and existing navigation.

## Technical approach
- Keep the sign-in flow entirely client-side; do not add authentication or a backend.
- Put Zod form schemas in a separate module and use the installed React Hook Form integrations.
- Reuse existing shadcn inputs, tabs, buttons, avatar, and toast; mount the toast host once at the root.
- Add the Settings page to desktop/mobile navigation and the profile menu, with page-specific metadata for both new routes.
- Add focused schema tests and verify sign-in, tab saving, photo preview, responsive layout, and current build diagnostics.
