/**
 * API utility module for SwiftParcel frontend.
 * Provides simple GET, POST, PATCH methods with Bearer token auth
 * and meaningful error handling.
 *
 * All API calls use the VITE_API_URL environment variable as the base URL.
 * The optional `token` parameter adds an Authorization Bearer header.
 * Responses are expected to follow the contract:
 *   { success: true, message: "...", data: {} }   (success)
 *   { success: false, message: "..." }            (error)
 */

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000'

/** Helper: add Bearer token if provided, then parse JSON and check for errors */
function fetchWithAuth(url, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  }

  // Add Bearer token if provided
  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`
  }

  return fetch(`${API_BASE}${url}`, {
    ...options,
    headers,
    credentials: 'include', // also send cookies (e.g. session) if needed
  }).then(handleResponse)
}

/** Helper: parse JSON body and check for errors */
function handleResponse(res) {
  if (!res.ok) {
    // Try to extract error message from JSON, fallback to status text
    return res.json().then(errBody => {
      const msg =
        (errBody && errBody.message) || res.statusText || 'API request failed'
      const err = new Error(msg)
      err.status = res.status
      err.statusText = res.statusText
      throw err
    })
  }
  return res.json()
}

/** GET request with optional token */
export function get(url, token) {
  return fetchWithAuth(url, { token, credentials: 'include' }).then(handleResponse)
}

/** POST request with optional token */
export function post(url, body, token) {
  return fetchWithAuth(url, {
    token,
    credentials: 'include',
    body: JSON.stringify(body),
  }).then(handleResponse)
}

/** PATCH request with optional token */
export function patch(url, body, token) {
  return fetchWithAuth(url, {
    token,
    credentials: 'include',
    body: JSON.stringify(body),
  }).then(handleResponse)
}

/** GET hubs list */
export function getHubs(token) {
  return get('/api/v1/hubs', token)
}

/** POST login */
export function login(body, token) {
  return post('/api/v1/auth/login', body, token)
}

/** POST register */
export function register(body, token) {
  return post('/api/v1/auth/register', body, token)
}

/** GET my parcels */
export function getMyParcels(token) {
  return get('/api/v1/parcels/my', token)
}

/** PATCH cancel parcel */
export function cancelParcel(id, token) {
  return patch(`/api/v1/parcels/${id}/cancel`, {}, token)
}

/** POST book parcel */
export function bookParcel(body, token) {
  return post('/api/v1/parcels', body, token)
}