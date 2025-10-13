
// src/services/api.ts
const API_BASE = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000').replace(/\/$/, '')

/**
 * apiFetch générique (pour endpoints de l'API, p.ex. /hotels)
 */
export async function apiFetch<T = unknown>(endpoint: string, options?: RequestInit): Promise<T> {
    const headers: HeadersInit = {}
    // ⚠️ Si ce n’est pas du FormData, on ajoute le Content-Type JSON
    if (!(options?.body instanceof FormData)) {
      headers['Content-Type'] = 'application/json'
    }
    const res = await fetch(`${API_BASE}${endpoint}`, {
      headers,  ...options,
    })

  if (!res.ok) {
    const body = await res.text().catch(() => '')
    let message = body
    try {
      const json = JSON.parse(body || '{}')
      message = json.message || json.error || body || res.statusText
    } catch {
      message = body || res.statusText
    }
    const err = new Error(message || 'Erreur réseau') as Error & { status?: number }
    err.status = res.status
    throw err
  }

  const text = await res.text()
  try {
    return JSON.parse(text) as T
  } catch {
    return text as unknown as T
  }
}

/**
 * Récupère un hôtel (GET /hotels/{id})
 * Renvoie l'objet typé
 */
export async function getHotel<T = unknown>(id: string): Promise<T> {
  const res = await fetch(`${API_BASE}/hotels/${id}`, {
    headers: { 'Content-Type': 'application/json' },
  })

  if (!res.ok) {
    const body = await res.text().catch(() => '')
    const err = new Error(body || res.statusText) as Error & { status?: number }
    err.status = res.status
    throw err
  }

  const text = await res.text()
  try {
    const json = JSON.parse(text)
    // gère { data: { ... } } ou directement { ... }
    return ('data' in json ? json.data : json) as T
  } catch {
    return text as unknown as T
  }
}

/**
 * Supprime un hôtel (DELETE /hotels/{id})
 */
export async function deleteHotel(id: string): Promise<void> {
  const res = await fetch(`${API_BASE}/hotels/${id}`, { method: 'DELETE' })
  if (!res.ok) {
    const body = await res.text().catch(() => '')
    const err = new Error(body || res.statusText) as Error & { status?: number }
    err.status = res.status
    throw err
  }
}

/**
 * Helper pour construire l'URL de backend à partir de l'API_BASE
 */
export function getBackendOrigin(): string {
  try {
    const url = new URL(API_BASE)
    return `${url.protocol}//${url.hostname}${url.port ? ':' + url.port : ''}`
  } catch {
    return API_BASE.replace(/\/api.*$/, '')
  }
}
