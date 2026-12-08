# SwiftParcel ITUE301 Practical Examination

## Project Overview

SwiftParcel is a courier booking and tracking system built with React, Vite, Express, and MongoDB. This repository contains both the frontend and backend source code for the ITUE301 practical examination at CHARUSAT.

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

### Correct Startup Commands

- **Frontend**: `cd frontend && npm run dev` — starts Vite dev server at http://localhost:5173
- **Backend**: `cd backend && npm run start` — starts Express server at http://localhost:5000
- **Both together**: Start the backend first, then the frontend in separate terminal windows
- **Seed database**: `cd backend && npm run seed` — seed hub records into MongoDB Atlas

## VITE_API_URL Configuration

All API requests base their URL on the `VITE_API_URL` environment variable.

- Create a `.env` file in the `frontend` root directory
- Add: `VITE_API_URL=http://localhost:5000`
- The default is `http://localhost:5000` if the variable is not set

See `.env.example` for the expected format.

## Backend API Configuration

- Base URL: `http://localhost:5000/api/v1`
- CORS: Permits the Vite frontend origin
- API base URL configured in `frontend/src/utils/api.js` via `VITE_API_URL`
- API utility provides `get`, `post`, and `patch` methods with Bearer token authorization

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

## MongoDB Atlas Configuration

### Connection

The backend connects to MongoDB Atlas using the `MONGO_URI` environment variable stored in `backend/.env`. The URI format is:

```
mongodb+srv://<username>:<password>@cluster0.example.mongodb.net/swiftparcel?retryWrites=true&w=majority
```

### Important

- **Never commit or expose the actual `.env` file containing real credentials**
- The `.env.example` file only contains `VITE_API_URL` — it does not include MongoDB credentials
- The `backend/.env` file must exist with a valid `MONGO_URI` for the backend to connect
- Mongoose options `useNewUrlParser: true` and `useUnifiedTopology: true` are used for connection stability

### Backend .env Example (do not commit to Git)

```
PORT=5000
MONGO_URI=mongodb+srv://username:password@cluster0.example.mongodb.net/swiftparcel
JWT_SECRET=your_jwt_secret_key
```

## Customer Schema Validation

**File**: `backend/models/Customer.js`

| Field | Requirements |
|-------|--------------|
| `name` | Required String, max 50 characters |
| `email` | Required, unique, lowercase String, max 100 characters |
| `password` | Required String, `select: false` (not returned in API responses) |
| `phone` | Required String, max 15 characters |
| `role` | Enum: `customer`, `agent`, `admin`; default: `customer`; assigned by backend, never from public input |

**Schema options**: `{ timestamps: true }` — Creates `createdAt` and `updatedAt` fields automatically.

**Index**: Unique index on `email` field for faster uniqueness checks.

**Validation examples**:
- Missing required fields → 400 error with message listing all missing fields
- Duplicate email → 409 Conflict error
- Invalid email format → 400 validation error

## Hub Schema Validation

**File**: `backend/models/Hub.js`

| Field | Requirements |
|-------|--------------|
| `name` | Required String, max 100 characters |
| `city` | Required String |
| `pincode` | Required String, **must match exactly 6 digits** (`/^\d{6}$/`) |
| `isOperational` | Boolean, default: `true` |

**Schema options**: `{ timestamps: true }` — Creates `createdAt` and `updatedAt` fields automatically.

**Index**: Index on `city` field for faster hub searches.

**Validation examples**:
- Pincode with fewer/more than 6 digits → 400 validation error
- Missing required fields → 400 error
- Hub not found → 404 error

## Parcel Schema Validation

**File**: `backend/models/Parcel.js`

| Field | Requirements |
|-------|--------------|
| `trackingId` | Required String, unique, indexed |
| `customerId` | Required ObjectId reference to Customer |
| `originHubId` | Required ObjectId reference to Hub |
| `destinationCity` | Required String |
| `weightKg` | Required Number, minimum 0.1, maximum 30 |
| `serviceType` | Enum: `standard`/`express`; default: `standard` |
| `charge` | Number, minimum 0 (calculated server-side, not from frontend) |
| `status` | Enum: `booked`/`in-transit`/`out-for-delivery`/`delivered`/`cancelled`; default: `booked` |

**Schema options**: `{ timestamps: true }` — Creates `createdAt` and `updatedAt` fields automatically.

**Compound index**: `{ customerId: 1, createdAt: -1 }` — Optimizes queries for fetching a customer's parcels sorted by newest first.

**Index**: Unique index on `trackingId` field.

**Validation examples**:
- Weight outside 0.1–30 range → 400 validation error
- Invalid originHubId → 400 error ("Invalid origin hub ID. Hub does not exist.")
- Invalid status transition → 400 error with details about allowed flow

## Timestamp Explanation

The `{ timestamps: true }` option in Mongoose schema options automatically adds two fields to the document:

- `createdAt`: Automatically set to the current date/time when the document is first created
- `updatedAt`: Automatically set to the current date/time every time the document is saved

These fields are managed by Mongoose — they are set on save/insert and should not be manually provided in request bodies. The `createdAt` field is used with the compound index for sorting parcels by creation date.

## Compound Index Explanation

The compound index `{ customerId: 1, createdAt: -1 }` on the Parcel collection optimizes two common query patterns:

1. **`customerId: 1`** — Indexes the `customerId` field in ascending order, speeding up queries that filter parcels by customer ID (e.g., `Parcel.find({ customerId: ... })`).

2. **`createdAt: -1`** — Indexes the `createdAt` field in descending order, enabling efficient sorting by newest first.

**Combined effect**: When querying `Parcel.find({ customerId: userId }).sort({ createdAt: -1 })`, Mongoose can use this single compound index to both filter by customer and sort by creation date, without needing a separate sort step. This is more efficient than having separate indexes for `customerId` and `createdAt`.

## Hub Seeding Instructions

### Seed Script

A seed script is available to populate the Hub collection with initial data. The script is idempotent — running it multiple times will not create duplicate hubs.

**File**: `backend/scripts/seedHubs.js`

**Usage**:

```bash
cd backend
npm run seed
```

**What it does**:

1. Connects to MongoDB using the `MONGO_URI` from the environment
2. Inserts or updates three hub records (idempotent via `findOneAndUpdate` with upsert):
   - Ahmedabad Central Hub (Ahmedabad, 380001, operational)
   - Anand Hub (Anand, 388001, operational)
   - Inactive Test Hub (Vadodara, 390001, non-operational)
3. Closes the database connection after completion
4. Logs success/failure messages for each hub

**Seed data**:

| Hub Name | City | Pincode | Operational |
|----------|------|---------|-------------|
| Ahmedabad Central Hub | Ahmedabad | 380001 | true |
| Anand Hub | Anand | 388001 | true |
| Inactive Test Hub | Vadodara | 390001 | false |

## Example Validation Error Response

When a Mongoose validation error occurs, the API returns:

```json
{
  "success": false,
  "message": "Validations failed, name: Customer name is required., email: Email is required.",
  "errors": [
    "Customer name is required.",
    "Email is required."
  ]
}
```

The `message` field provides a comma-joined summary, and the `errors` array contains individual error messages for each invalid field.

## Example Duplicate-Key Error Response

When a duplicate key error occurs (e.g., registering with an already-registered email), the API returns:

```json
{
  "success": false,
  "message": "Duplicate field value entered. Please use a different value.",
  "errors": [
    "Duplicate field value entered. Please use a different value."
  ]
}
```

The 409 status code indicates a conflict, and the user should provide a different value (e.g., a different email address).

## Blank Page Root Cause and Fix

### Root Cause

The blank webpage issue had two actual causes:

1. **`useState(readStoredAuth)` passing function reference instead of calling it** in `frontend/src/context/AuthContext.jsx` (line 40):
   - `useState(readStoredAuth)` passed the function `readStoredAuth` itself as the initial state, rather than calling `readStoredAuth()` to get the return value
   - This made `auth` equal to the function reference, causing `auth.customer`, `auth.token`, and `auth.role` to all be `undefined`
   - Consequently, `ProtectedRoute` always redirected to `/` because `!token` evaluated to `true`
   - The `NavBar` session panel failed to render properly

2. **Import path mismatch** in frontend pages:
   - Files import `../utils/api.jsx` but the actual file is `../utils/api.js`
   - This could cause module resolution errors depending on the bundler configuration

### Exact Fix

1. **Changed** `useState(readStoredAuth)` **to** `useState(readStoredAuth())` in `frontend/src/context/AuthContext.jsx`:
   - Now `auth` is the object returned by `readStoredAuth()`: `{ customer: ..., token: ..., role: ... }`
   - `token` is properly `null` or the actual token, not `undefined` from a function reference
   - `ProtectedRoute` correctly checks `!token` and only redirects when no session exists
   - `NavBar` correctly renders the session panel when the user is logged in

2. **Fixed import paths** in four frontend pages:
   - `LoginPage.jsx`: `../utils/api.jsx` → `../utils/api`
   - `RegisterPage.jsx`: `../utils/api.jsx` → `../utils/api`
   - `BookParcelPage.jsx`: `../utils/api.jsx` → `../utils/api`
   - `MyParcelsPage.jsx`: `../utils/api.jsx` → `../utils/api`

### Frontend Requirements After Fix

- Opening `http://localhost:5173/` correctly renders the `LoginPage`
- All routes work: `/`, `/register`, `/book`, `/my-parcels`, `/agent`
- Authentication and role protection are preserved
- If the backend is unavailable, Login and Registration pages still render
- API errors show understandable messages (via `notice` state) instead of blank screens

## Error Response Formats

### Validation Error (400)

```json
{
  "success": false,
  "message": "Validations failed, name: Customer name is required., email: Email is required.",
  "errors": [
    "Customer name is required.",
    "Email is required."
  ]
}
```

### Duplicate Key Error (409)

```json
{
  "success": false,
  "message": "Duplicate field value entered. Please use a different value.",
  "errors": [
    "Duplicate field value entered. Please use a different value."
  ]
}
```

### Cast Error (400)

```json
{
  "success": false,
  "message": "Invalid ID format.",
  "errors": [
    "Invalid ID format."
  ]
}
```

### Unauthorized (401)

```json
{
  "success": false,
  "message": "Invalid token.",
  "errors": [
    "Invalid token."
  ]
}
```

### Server Error (500)

```json
{
  "success": false,
  "message": "Internal Server Error.",
  "errors": []
}
```

## Commands

```bash
# Install dependencies (run in both frontend and backend directories)
npm install

# Start backend server (backend directory)
cd backend
npm run start

# Start frontend dev server (frontend directory)
cd frontend
npm run dev

# Build frontend for production (frontend directory)
cd frontend
npm run build

# Seed database with hub records (backend directory)
cd backend
npm run seed
```

## Important Notes

- No TypeScript — plain JavaScript/JSX throughout
- No fake API responses or hardcoded JWT tokens
- Authentication backend implemented in Task 3
- Agent accounts created directly in MongoDB with role `agent`
- Build completes with zero errors
- Do not expose real MongoDB credentials in README or commit them to Git
- Task 3 and Task 4 will be committed together after review

## Task 5 — Node-cache, EventEmitter, Notification & Scaling

### 1. Node-cache implementation

- **Package**: `node-cache` (installed in backend).
- **Shared singleton**: `backend/config/cache.js` — `NodeCache({ stdTTL: 60, checkperiod: 120 })`.
- **Cache key**: `hubs:all`.
- **TTL**: exactly 60 seconds.
- **GET /api/v1/hubs**:
  - Cache HIT: returns cached hubs with response message `"from cache"`.
  - Cache MISS: fetches from MongoDB, stores in cache, returns `"from MongoDB"`.
- **PATCH /api/v1/hubs/:id**: invalidates cache via `cache.del('hubs:all')`, so the next GET is guaranteed MISS.
- **Cache config**: `backend/config/cache.js`.

### 2. Performance measurement

Preserved existing `requestLogger` middleware using `res.on('finish')`. Response times for MISS and HIT requests are recorded in the table below. **Times are placeholders — manual Postman testing required** to populate actual values.

| Test | Cache | Response Time (ms) |
|---|---|---|
| 1 | MISS | placeholder |
| 2 | MISS | placeholder |
| 3 | MISS | placeholder |
| Average | MISS | placeholder |
| 1 | HIT | placeholder |
| 2 | HIT | placeholder |
| 3 | HIT | placeholder |
| Average | HIT | placeholder |

### 3. Custom EventEmitter

- **File**: `backend/events/parcelEvents.js`.
- **Class**: extends Node.js `EventEmitter`.
- **Exports**: one shared instance (`parcelEventEmitter`).
- **Usage**: import and `emit('parcel-booked', ...)` anywhere in the backend; listeners can subscribe to receive notifications.

### 4. Notification listener

- **File**: `backend/listeners/notificationListener.js`.
- **Import**: the shared event instance from `backend/events/parcelEvents.js`.
- **Listens for**: `parcel-booked`.
- **Receives**: `trackingId`, `destinationCity`, `customerEmail`.
- **Asynchronous delay**: 2-second `setTimeout` inside listener.
- **Logs**: `[NOTIFY] start [timestamp]` at the beginning, `[NOTIFY] done [timestamp]` after the delay.
- **Error handling**: `try / catch` around listener code — errors cannot crash the server.
- **Registration**: `require('./listeners/notificationListener')` registered exactly once in `server.js` (after routes are mounted). Not registered inside controllers.

### 5. Connect event to parcel booking

- **Modified**: `backend/controllers/parcelController.js`, `bookParcel` function.
- **After saving parcel**: gets customer email via `Customer.findById(customerId).select('email')`.
- **Emits**: `parcel-booked` with `{ trackingId, destinationCity, customerEmail }` — **without awaiting**.
- **HTTP 201 response**: sent immediately after emit, before the 2-second notification completes.
- **Expected console order**:
  ```
  [NOTIFY] start <timestamp>
  [POST] /api/v1/parcels 201 <response time>
  [NOTIFY] done <timestamp>
  ```

### 6. Scaling analysis

- Local `node-cache` is in-process — three backend instances each have their own separate cache; a hub updated on one instance will not be reflected in the other two's caches.
- In-process `EventEmitter` cannot communicate between different backend instances — only the instance that emits the event will trigger its local listeners.
- **For scaling**: use a shared Redis cache (e.g., `redis-cli SET nx`) for cache consistency across instances, and use Redis Streams or RabbitMQ for distributed notification events so all instances receive `parcel-booked` events.
- **Stateless backend instances** improve scaling: no shared memory, no sticky sessions; cache and message broker become the coordination point.

### Screenshot Checklist (manual verification)

- [ ] GET /api/v1/hubs returns X-Cache: MISS (first request)
- [ ] Subsequent GET /api/v1/hubs returns X-Cache: HIT
- [ ] PATCH /api/v1/hubs/:id invalidates cache
- [ ] Next GET /api/v1/hubs returns X-Cache: MISS
- [ ] Parcel POST /api/v1/parcels returns 201
- [ ] Console shows `[NOTIFY] start` before `[NOTIFY] done`
- [ ] `[POST] /api/v1/parcels 201` log appears between start and done
- [ ] `npm run build` succeeds (frontend)
- [ ] `npm run seed` succeeds (backend)