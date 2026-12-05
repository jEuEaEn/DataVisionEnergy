import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Bot, Send, Sparkles, X } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import { sendAssistantMessage } from '../services/assistant'
import type { AssistantMessage } from '../services/assistant'

const pageNames: Record<string, string> = {
  '/': 'Dashboard',
  '/import-data': 'Importación de datos',
  '/processing': 'Procesamiento',
  '/energy-analysis': 'Análisis energético',
  '/ai-insights': 'Insights de IA',
  '/reports': 'Informes e historial',
  '/settings': 'Configuración',
  '/design-system': 'Sistema de diseño',
}

interface AssistantBubbleProps {
  sidebarCollapsed: boolean
}

export function AssistantBubble({ sidebarCollapsed }: AssistantBubbleProps) {
  const location = useLocation()
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState<AssistantMessage[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const endOfMessages = useRef<HTMLDivElement>(null)

  useEffect(() => {
    endOfMessages.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const text = input.trim()
    if (!text || loading) return

    const history = messages.slice(-10)
    setMessages((current) => [...current, { role: 'user', content: text }])
    setInput('')
    setError('')
    setLoading(true)
    try {
      const reply = await sendAssistantMessage(
        text,
        pageNames[location.pathname] ?? location.pathname,
        history,
      )
      setMessages((current) => [...current, { role: 'assistant', content: reply }])
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'No se pudo contactar al asistente.',
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={`assistant-widget ${sidebarCollapsed ? 'sidebar-collapsed' : 'sidebar-expanded'}`}>
      {open && (
        <section className="assistant-panel" aria-label="Asistente energético">
          <header className="assistant-header">
            <span className="assistant-avatar"><Sparkles size={17} /></span>
            <div>
              <strong>Asistente energético</strong>
              <small>DataVision Energy · {pageNames[location.pathname] ?? 'Plataforma'}</small>
            </div>
            <button
              type="button"
              className="assistant-close"
              onClick={() => setOpen(false)}
              aria-label="Cerrar asistente"
            >
              <X size={17} />
            </button>
          </header>

          <div className="assistant-messages" aria-live="polite">
            {messages.length === 0 && (
              <div className="assistant-welcome">
                <Bot size={21} />
                <strong>¿En qué puedo ayudarte?</strong>
                <p>Pregúntame sobre consumo, importación o análisis energético.</p>
              </div>
            )}
            {messages.map((message, index) => (
              <div className={`assistant-message ${message.role}`} key={`${index}-${message.role}`}>
                {message.content}
              </div>
            ))}
            {loading && <div className="assistant-message assistant">Analizando…</div>}
            {error && <div className="assistant-error" role="alert">{error}</div>}
            <div ref={endOfMessages} />
          </div>

          <form className="assistant-composer" onSubmit={submit}>
            <textarea
              aria-label="Mensaje para el asistente"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Escribe tu pregunta..."
              maxLength={2000}
              rows={2}
              disabled={loading}
            />
            <button
              type="submit"
              aria-label="Enviar mensaje"
              disabled={!input.trim() || loading}
            >
              <Send size={16} />
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        className={`assistant-trigger ${open ? 'is-open' : ''}`}
        onClick={() => setOpen((current) => !current)}
        aria-label={open ? 'Cerrar asistente energético' : 'Abrir asistente energético'}
        aria-expanded={open}
      >
        {open ? <X size={21} /> : <Sparkles size={21} />}
      </button>
    </div>
  )
}
