# SWORD — Frontend

[![CI](https://github.com/OdayAH/Sword-Frontend/actions/workflows/ci.yml/badge.svg)](https://github.com/OdayAH/Sword-Frontend/actions/workflows/ci.yml)
![Next.js](https://img.shields.io/badge/Next.js_16-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React_19-20232A?logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Redux Toolkit](https://img.shields.io/badge/Redux_Toolkit-764ABC?logo=redux&logoColor=white)
![MUI](https://img.shields.io/badge/MUI_7-007FFF?logo=mui&logoColor=white)

Web app for **SWORD**, a services marketplace. Providers publish services, customers browse them and send requests, and providers approve or decline those requests.

This repository is the frontend. The FastAPI backend is in **[Sword-API](https://github.com/OdayAH/Sword-API)**.

![Browsing services as a customer](docs/screenshots/services-customer.png)

## Features

**Customers**
- Browse every active service with its price and provider
- Request a service and follow its status (pending, approved, declined)
- Manage their profile, profile photo and saved addresses

**Providers**
- Create, edit, deactivate and delete their own services
- See incoming requests and approve or decline them

<table>
  <tr>
    <td><img src="docs/screenshots/services-provider.png" alt="A provider's services, with edit, deactivate and delete actions"></td>
    <td><img src="docs/screenshots/orders-provider.png" alt="A provider's incoming requests, with approve and decline actions"></td>
  </tr>
  <tr>
    <td align="center">Provider: managing services</td>
    <td align="center">Provider: handling requests</td>
  </tr>
</table>

![Login page](docs/screenshots/login.png)

## How it's built

- **Next.js App Router with a backend-for-frontend layer.** The browser never calls the API directly. Route handlers in `src/app/api/` forward each call to the FastAPI backend, attach the user's token, and invalidate cached data after writes.
- **Cookie-based auth.** On login the token is stored in an `httpOnly` cookie. `src/proxy.ts` (Next.js middleware) keeps signed-out visitors away from protected pages.
- **Server-side caching.** The service list is cached with `unstable_cache` and tagged, so creating, editing or deleting a service refreshes it immediately with `revalidateTag`.
- **Redux Toolkit** slices for auth, services, requests and addresses, with typed hooks and async thunks.
- **Server page + client component pattern.** Each `page.tsx` is a server component that renders an interactive `"use client"` component.
- **UI** with Material UI 7 components and Tailwind CSS 4 for layout. React Compiler is enabled.
- **CI** on GitHub Actions runs lint, a TypeScript check and a production build on every push.

## Project structure

```
src/
├── app/
│   ├── (auth)/            # Login and register pages
│   ├── (main)/            # Signed-in pages: services, orders, account
│   ├── api/               # Route handlers that proxy to the FastAPI backend
│   ├── components/        # Header, footer
│   ├── shared/            # Toasts, form validation
│   └── store/             # Redux Toolkit slices and typed hooks
├── lib/api/               # Typed fetch helpers used by the store
├── types/                 # Shared TypeScript types
└── proxy.ts               # Route protection (Next.js middleware)
```

## Running locally

**Requirements:** Node.js 20+ and a running [Sword-API](https://github.com/OdayAH/Sword-API) backend.

```bash
git clone https://github.com/OdayAH/Sword-Frontend.git
cd Sword-Frontend
npm install
cp .env.example .env.local      # points at http://localhost:8000 by default
npm run dev
```

Open http://localhost:3000, register as a provider or a customer, and sign in.

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint |
