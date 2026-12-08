import { createContext, useContext, useState } from 'react'

const STORAGE_KEY = 'swiftparcel.auth'

// This is the shape required by the task. A null token means "not logged in".
const EMPTY_AUTH = {
  customer: null,
  token: null,
  role: null,
}

// Keep the context private: components should use the useAuth() hook below.
const AuthContext = createContext(null)

/**
 * Read a previously saved session so a page refresh does not log the user out.
 * The saved token must be a real token supplied by the login API. This app
 * never creates or fakes a token by itself.
 */
function readStoredAuth() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (!saved) return EMPTY_AUTH

    const parsed = JSON.parse(saved)

    return {
      customer: parsed.customer ?? null,
      token: parsed.token ?? null,
      role: parsed.role ?? null,
    }
  } catch {
    // Invalid JSON or unavailable storage should not break the app.
    return EMPTY_AUTH
  }
}

export function AuthProvider({ children }) {
  // One state object keeps customer, token and role in sync.
  const [auth, setAuth] = useState(readStoredAuth)

  /**
   * Call this after a successful authentication response in a later task:
   * login({ customer, token, role })
   */
  function login({ customer, token, role }) {
    const nextAuth = {
      customer: customer ?? null,
      token: token ?? null,
      role: role ?? null,
    }

    setAuth(nextAuth)

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextAuth))
    } catch {
      // If storage is blocked, the user can still use the app for this session.
    }
  }

  /** Clear all authentication data from state and storage. */
  function logout() {
    setAuth(EMPTY_AUTH)

    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      // Nothing else is required if storage is unavailable.
    }
  }

  const value = {
    customer: auth.customer,
    token: auth.token,
    role: auth.role,
    login,
    logout,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

/** Small custom hook so components do not import the context object directly. */
export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider')
  }

  return context
}
