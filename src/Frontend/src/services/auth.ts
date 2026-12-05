export interface AuthUser {
  name: string
  email: string
  role: string
}

const SESSION_KEY = 'datavision_auth_session'
const TOKEN_KEY = 'datavision_access_token'

export function getAccessToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}

export function getSession(): AuthUser | null {
  try {
    if (!localStorage.getItem(TOKEN_KEY)) return null
    const value = localStorage.getItem(SESSION_KEY)
    return value ? JSON.parse(value) as AuthUser : null
  } catch {
    return null
  }
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY)
  localStorage.removeItem(TOKEN_KEY)
}

function saveSession(user: AuthUser) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(user))
}

function apiUrl(): string {
  const url = import.meta.env.VITE_API_URL as string | undefined
  if (!url) throw new Error('La API no está configurada.')
  return url.replace(/\/$/, '')
}

export async function signIn(email: string, password: string): Promise<AuthUser> {
  const response = await fetch(`${apiUrl()}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  })

  if (!response.ok) {
    let message = 'Correo o contraseña incorrectos.'
    try {
      const body = await response.json()
      if (typeof body.detail === 'string') message = body.detail
    } catch {
      // Keep the generic authentication message.
    }
    throw new Error(message)
  }

  const body = await response.json()
  const user: AuthUser = {
    name: body.name ?? body.user?.name ?? 'Usuario',
    email: body.email ?? body.user?.email ?? email,
    role: body.role ?? body.user?.role ?? 'Administrador',
  }
  if (body.access_token) localStorage.setItem(TOKEN_KEY, body.access_token)
  saveSession(user)
  return user
}

export async function register(
  name: string,
  email: string,
  password: string,
): Promise<AuthUser> {
  const response = await fetch(`${apiUrl()}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password }),
  })
  const body = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(typeof body.detail === 'string' ? body.detail : 'No se pudo crear la cuenta.')
  }

  const user: AuthUser = {
    name: body.name ?? name,
    email: body.email ?? email,
    role: body.role ?? 'Usuario',
  }
  if (body.access_token) localStorage.setItem(TOKEN_KEY, body.access_token)
  saveSession(user)
  return user
}

export async function requestPasswordReset(email: string): Promise<{ message: string; resetToken?: string }> {
  const response = await fetch(`${apiUrl()}/auth/forgot-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  })
  const body = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(typeof body.detail === 'string' ? body.detail : 'No se pudo solicitar la recuperación.')
  }
  return {
    message: body.message ?? 'Si el correo existe, recibirás instrucciones.',
    resetToken: typeof body.reset_token === 'string' ? body.reset_token : undefined,
  }
}

export async function resetPassword(token: string, password: string): Promise<string> {
  const response = await fetch(`${apiUrl()}/auth/reset-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token, password }),
  })
  const body = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(typeof body.detail === 'string' ? body.detail : 'No se pudo cambiar la contraseña.')
  }
  return body.message ?? 'Contraseña actualizada.'
}

export async function getServerSession(): Promise<AuthUser | null> {
  const token = localStorage.getItem(TOKEN_KEY)
  if (!token) return null
  try {
    const response = await fetch(`${apiUrl()}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    if (!response.ok) {
      clearSession()
      return null
    }
    const user = await response.json() as AuthUser
    saveSession(user)
    return user
  } catch {
    clearSession()
    return null
  }
}

export async function signOut(): Promise<void> {
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) {
    try {
      await fetch(`${apiUrl()}/auth/logout`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      })
    } catch {
      // Local logout is always safe even if the API is unavailable.
    }
  }
  clearSession()
}
