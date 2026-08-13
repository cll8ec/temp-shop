# Project Context & Rules: Miral Store

## Tech Stack & Architecture
- **Backend**: Node.js 22, Express, EJS Server-Side Rendering, Express Session (`express-session`), Cookie Parser (`cookie-parser`).
- **Frontend**: React 19, Vite 6, Tailwind CSS 4, Lucide React.
- **Runtime**: Express Server (`server.ts`) bundling both API endpoints, EJS rendered views, and Vite development middleware.

## Core Commands
- Dev Server: `npm run dev` (`tsx server.ts`)
- Production Build: `npm run build` (`vite build && esbuild server.ts --bundle --platform=node --format=cjs --packages=external --sourcemap --outfile=dist/server.cjs`)
- Production Start: `npm run start` (`node dist/server.cjs`)
- Type Check: `npm run typecheck` (`tsc --noEmit`)
- Verification Test: `npm test` (`node --check server.ts`)

## Security & Access Control (RBAC)
- **Server-Side Security**: All `/admin` endpoints MUST be protected by `adminMiddleware` checking `req.session.user.is_admin` or `role === 'admin'`. Unauthorized or non-admin attempts MUST return HTTP `403 Forbidden` (or `401 Unauthorized`).
- **Client-Side Security**: React views use `useAdminGuard` hook and `withAdminGuard` Higher-Order Component to safeguard merchant/admin dashboard components.
- **Session Defaults**: New sessions default to unauthenticated `null` guests — never auto-authenticate as admin.

## Coding Conventions
- **Server Logic**: Keep financial calculations, role verifications, and order processing on the server.
- **Type Safety**: Maintain strict interface definitions in `/src/types.ts`.
- **Tailwind Styling**: Use Tailwind CSS 4 utility classes with clean, accessible contrast and responsive layouts.
- **Language**: Technical documentation and code in English, user-facing UI in Arabic/English.

## Boundaries & Constraints
- Never commit real secrets or credentials (use `.env.example`).
- Never bypass server-side role middleware (`adminMiddleware`).
- Always run `npm run build` and `npm run typecheck` before finalizing tasks.
