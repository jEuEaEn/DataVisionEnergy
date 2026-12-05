import { getAccessToken } from './auth'

export interface AssistantMessage {
  role: 'user' | 'assistant'
  content: string
}

export async function sendAssistantMessage(
  message: string,
  page: string,
  history: AssistantMessage[],
): Promise<string> {
  const apiUrl = import.meta.env.VITE_API_URL as string | undefined
  const token = getAccessToken()
  if (!apiUrl) throw new Error('La API no está configurada.')
  if (!token) throw new Error('Tu sesión expiró. Inicia sesión de nuevo.')

  const response = await fetch(`${apiUrl.replace(/\/$/, '')}/ai/chat`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      message,
      page,
      history: history.slice(-10),
    }),
  })
  const body = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(
      typeof body.detail === 'string'
        ? body.detail
        : 'No se pudo obtener respuesta del asistente.',
    )
  }
  if (typeof body.reply !== 'string' || !body.reply.trim()) {
    throw new Error('El asistente devolvió una respuesta vacía.')
  }
  return body.reply.trim()
}
