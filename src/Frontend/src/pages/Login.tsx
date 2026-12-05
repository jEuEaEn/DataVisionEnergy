import { useEffect, useState, type FormEvent } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight, LockKeyhole, Mail, Zap } from 'lucide-react'
import { Button, Input } from '../components'
import { AuthLayout } from '../layouts/AuthLayout'
import { getServerSession, getSession, signIn } from '../services/auth'
import { Link } from 'react-router-dom'

export default function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!getSession()) return
    let active = true
    getServerSession().then((user) => {
      if (active && user) navigate('/', { replace: true })
    })
    return () => {
      active = false
    }
  }, [navigate])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      await signIn(email, password)
      const destination = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname ?? '/'
      navigate(destination, { replace: true })
    } catch (authError) {
      setError(authError instanceof Error ? authError.message : 'No se pudo iniciar sesión.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout>
      <section className="login-card">
        <div className="brand" style={{ padding: 0 }}>
          <span className="brand-mark"><Zap size={21} fill="currentColor" /></span>
          <span className="brand-name">DataVision<span className="brand-caption">Energy platform</span></span>
        </div>
        <h1>Bienvenido de nuevo</h1>
        <p>Inicia sesión para ver el rendimiento de tu energía.</p>
        <form className="login-form" onSubmit={handleSubmit}>
          <Input label="Correo electrónico" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="nombre@empresa.com" required autoComplete="email" leadingIcon={<Mail size={16} />} />
          <Input label="Contraseña" type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Tu contraseña" required autoComplete="current-password" leadingIcon={<LockKeyhole size={16} />} />
          {error && <span className="error-text" role="alert">{error}</span>}
          <Button type="submit" loading={loading} style={{ width: '100%', marginTop: 4 }}>Iniciar sesión <ArrowRight size={15} /></Button>
        </form>
        <div className="login-footnote" style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
          <Link to="/register">Crear cuenta</Link>
          <Link to="/forgot-password">¿Olvidaste tu contraseña?</Link>
        </div>
        {!import.meta.env.VITE_API_URL && (
          <div className="login-demo">Cuenta demo: admin@datavision.com · DataVision123</div>
        )}
        <div className="login-footnote">Acceso seguro · DataVision Energy</div>
      </section>
    </AuthLayout>
  )
}
