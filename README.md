# SwiftParcel ITUE301 Practical Examination

## Project Overview

SwiftParcel is a courier booking and tracking system built with React, Vite, and React Router. This is the frontend portion of the ITUE301 practical examination at CHARUSAT.

## Frontend Setup

### Directory Structure

```
frontend/
  src/
    components/          # Presentational components (ParcelCard, NavBar, ProtectedRoute)
    context/             # AuthContext for global auth state
    pages/               # Page components (Login, Register, Book, MyParcels, Agent)
    utils/               # Utility modules (api.js, formatCurrency.js,)
  .env.example           # Environment variable configuration
  package.json           # Project dependencies (react, react-router-dom, vite)
  vite.config.js         # Vite config with React plugin
```

### Installation

```bash
npm install
```

### Run Development Server

```bash
npm run dev
```

The app will be available at `http://localhost:5173`.

### Build for Production

```bash
npm run build
```

Produces a production build in the `dist/` folder.

## VITE_API_URL Configuration

All API requests base their URL on the `VITE_API_URL` environment variable.

- Create a `.env` file in the `frontend` root directory
- Add: `VITE_API_URL=http://localhost:5000`
- The default default is `http://localhost:5000` if the variable is not set

See `.env.example` for the expected format.

## Task 2 – Lazy Loading Performance

| Build | Main JS Bundle (Raw KB) | Main JS Bundle (Gzip KB) |
|-------|:---:|:---:|
| Before lazy loading | 276.76 | 86.42 |
| After lazy loading | 262.79 | 83.66 |

**AgentPanel separate chunk**: 1.89 kB raw / 0.74 kB gzip

### Lazy Loading Explanation

The AgentPanel component is now loaded dynamically using `React.lazy()` and `Suspense`. It is **not** included in the initial main JavaScript bundle. Instead, it is downloaded only when the user navigates to the `/agent` route. This reduces the initial bundle size by ~14 KB (5% reduction) and improves time-to-interactive for users who never access the agent features. The AgentPanel component (1.89 kB) is loaded on-demand as a separate chunk.

## API Configuration

All API calls use the `VITE_API_URL` base URL (`http://localhost:5000`). The `api.js` utility module provides `get`, `post`, and `patch` methods with Bearer token authorization and JSON error handling.

## Important Notes

- No TypeScript — plain JavaScript/JSX throughout
- No fake API responses or hardcoded JWT tokens
- Authentication backend to be implemented in Task 3
- Agent accounts will be created directly in MongoDB with role `agent`
- Build completes with zero errors and zero warnings

## Screenshot Evidence Checklist (Task 2)

1. **Build terminal output showing separate AgentPanel chunk**:
   - Run `npm run build` and capture the output showing `assets/AgentPanel-*.js` chunk generation

2. **Browser DevTools Network tab with Slow 3G enabled**:
   - Open Chrome DevTools → Network tab
   - Select "Slow 3G" from the throttling dropdown
   - Navigate to `http://localhost:5173/agent`
   - Capture the Network tab showing the AgentPanel chunk being downloaded

3. **Network evidence showing AgentPanel chunk downloading only when /agent is opened**:
   - Compare two Network tab captures:
     - First: root URL `http://localhost:5173/` (no AgentPanel chunk)
     - Second: `/agent` route (AgentPanel chunk appears in the list)

## Testing Checklist (Task 2)

1. Login form calls the correct API endpoint (POST /api/v1/auth/login)
2. Registration form calls the correct API endpoint (POST /api/v1/auth/register)
3. AuthContext receives token, customer and role on successful login
4. MyParcels fetch includes the Bearer token authorization header
5. Loading, error and success states work correctly in MyParcelsPage
6. HTTP 401 logs out and redirects to /
7. Status filtering works without making another API request
8. Cancel uses MongoDB parcel ID and updates state without refetching
9. Booking sends originHubId, destinationCity, weightKg and serviceType
10. Tracking ID is displayed after successful booking
11. AgentPanel is lazy-loaded (separate chunk in production build)
12. Agent role restriction still works (/agent requires role === 'agent')
13. Build completes without errors

## Commands

```bash
npm install        # install dependencies
npm run dev        # start Vite dev server at http://localhost:5173
npm run build      # build for production
```