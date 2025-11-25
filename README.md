# Todo CRM Frontend

React + TypeScript frontend with Mantine UI, TanStack Query, and @dnd-kit for a minimal CRM-style kanban board. Auth tokens are stored in `localStorage` and sent as Bearer headers to the API.

## Quick start

```bash
npm install
npm run dev
```

The app expects an API at `http://localhost:3000/api` by default. Override via `.env`.

## Environment

Copy `.env.example` to `.env` and fill in values:

```
VITE_API_BASE_URL=http://localhost:3000/api
# Optional Firebase config (required for signup customToken exchange)
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_APP_ID=
```

## Core stack
- Vite + React + TypeScript
- Mantine UI for layout/inputs/notifications
- TanStack Query for data fetching/mutations
- @dnd-kit for drag-and-drop between status columns
- Axios API client with auth interceptor

## Key behaviors
- Login/signup flows store `idToken`/`refreshToken` + user in `localStorage`.
- All API requests attach `Authorization: Bearer <idToken>`.
- Kanban columns (Backlog/Active/Done) use drag-and-drop; moving a card updates its status.
- Create/update/delete todos with assignee multi-select fed by `/users`.
- Edit controls disable for tasks without `canManage`.

## Scripts
- `npm run dev` – start dev server
- `npm run build` – production build
- `npm run preview` – preview production build
