# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

SWORD — a service provider platform built with Next.js 16 (App Router), React 19, TypeScript 5, Material-UI 7, Tailwind CSS 4, and Redux Toolkit. The Next.js app acts as a BFF (Backend-for-Frontend), proxying requests to an external backend at `BACKEND_URL`.

## Commands

- **Dev server**: `npm run dev`
- **Build**: `npm run build`
- **Start (production)**: `npm start`
- **Lint**: `npm run lint`

No test framework is currently configured.

## Architecture

### Routing & Layouts

App Router with two route groups under `src/app/`:
- `(auth)/` — login and register pages, with a shared auth layout (sidebar branding)
- `(main)/` — authenticated pages (home, account, services, unauthorized), with Header + Footer layout

Each page follows a **server page + client component** pattern: `page.tsx` is a server component that renders a `"use client"` component (e.g., `LoginForm.tsx`, `ServicesPageClient.tsx`).

### API Layer (BFF Proxy)

API routes in `src/app/api/` proxy all requests to the external backend, handling:
- JWT token forwarding via cookies
- Cookie management (httpOnly `access_token` + client-readable `access_token_client`)
- Cache invalidation on mutations using `revalidateTag()`
- GET `/api/services` uses `unstable_cache` with 60s revalidation and the `services:public` cache tag; mutations call `revalidateTag(tag, { expire: 0 })`

Client-side fetch wrappers live in `src/lib/api/` (user.ts, service.ts, address.ts, role.ts).

### Authentication

- JWT stored in httpOnly cookies; login endpoint extracts token from backend response and sets cookies
- Route protection via `src/proxy.ts` middleware — redirects unauthenticated users to `/login` and unauthorized users to `/unauthorized`
- Role-based access: `role_id === 2` identifies providers (`isProvider()` helper)
- Auth state managed in Redux via `authSlice` with async `loadMe` thunk

### State Management

Redux Toolkit with typed hooks (`useAppDispatch`, `useAppSelector` from `src/app/store/hooks.ts`):
- `authSlice` — user data, loading/error states, `loadMe` async thunk
- `servicesUiSlice` — search query, status filter, sort order, modal state

Providers are composed in `src/app/providers.tsx` (Redux + next-themes + Toast).

### Styling

Tailwind CSS 4 for layout/utilities, Material-UI 7 components for forms/cards/modals, Emotion for MUI's CSS-in-JS. Dark mode via `next-themes`.

### Path Aliases

`@/*` maps to `./src/*` (configured in tsconfig.json).

### Type Definitions

Shared types in `src/types/` — user.ts, service.ts, address.ts, role.ts, register.ts.

### Key Config

- `next.config.ts`: React Compiler enabled, component caching enabled
- Environment variables: `BACKEND_URL`, `JWT_COOKIE_NAME` (in `.env.local`)
- Backend error responses use a `.detail` field for error messages
