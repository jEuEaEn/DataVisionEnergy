import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, LockKeyhole, Mail, User, Zap } from 'lucide-react'
import { Button, Input } from '../components'
import { AuthLayout } from '../layouts/AuthLayout'
import {
  getSession,
  getServerSession,
  register,
  requestPasswordReset,
  resetPassword,
} from '../services/auth'

function AuthBrand() {
  return (
    <div className="brand" style={{ padding: 0 }}>
      <span className="brand-mark"><Zap size={21} fill="currentColor" /></span>
      <span className="brand-name">DataVision<span className="brand-caption">Energy platform</span></span>
    </div>
  )
}

export function RegisterPage() {
  const navigate = useNavigate()
  const [name, setName] = useState('')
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

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      await register(name, email, password)
      navigate('/', { replace: true })
    } catch (authError) {
      setError(authError instanceof Error ? authError.message : 'No se pudo crear la cuenta.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout>
      <section className="login-card">
        <AuthBrand />
        <h1>Crear una cuenta</h1>
        <p>Regístrate para comenzar a analizar tu consumo energético.</p>
        <form className="login-form" onSubmit={submit}>
          <Input label="Nombre completo" value={name} onChange={(event) => setName(event.target.value)} required minLength={2} leadingIcon={<User size={16} />} />
          <Input label="Correo electrónico" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required leadingIcon={<Mail size={16} />} />
          <Input label="Contraseña" type="password" value={password} onChange={(event) => setPassword(event.target.value)} required minLength={8} autoComplete="new-password" leadingIcon={<LockKeyhole size={16} />} />
          {error && <span className="error-text" role="alert">{error}</span>}
          <Button type="submit" loading={loading} style={{ width: '100%' }}>Crear cuenta <ArrowRight size={15} /></Button>
        </form>
        <div className="login-footnote"><Link to="/login">Ya tengo una cuenta</Link></div>
      </section>
    </AuthLayout>
  )
}

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [resetToken, setResetToken] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setMessage('')
    setResetToken('')
    setLoading(true)
    try {
      const result = await requestPasswordReset(email)
      setMessage(result.message)
      if (result.resetToken) setResetToken(result.resetToken)
    } catch (authError) {
      setError(authError instanceof Error ? authError.message : 'No se pudo solicitar la recuperación.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout>
      <section className="login-card">
        <AuthBrand />
        <h1>Recuperar contraseña</h1>
        <p>Ingresa tu correo para generar un código de recuperación.</p>
        <form className="login-form" onSubmit={submit}>
          <Input label="Correo electrónico" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required leadingIcon={<Mail size={16} />} />
          {error && <span className="error-text" role="alert">{error}</span>}
          {message && <span className="login-demo" role="status">{message}</span>}
          {resetToken && (
            <div className="login-demo">
              <strong>Código local:</strong> {resetToken}
              <br />
              <Link to="/reset-password">Continuar con el código</Link>
            </div>
          )}
          <Button type="submit" loading={loading} style={{ width: '100%' }}>Solicitar recuperación <ArrowRight size={15} /></Button>
        </form>
        <div className="login-footnote"><Link to="/login">Volver al inicio de sesión</Link></div>
      </section>
    </AuthLayout>
  )
}

export function ResetPasswordPage() {
  const navigate = useNavigate()
  const [token, setToken] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      await resetPassword(token, password)
      navigate('/login', { replace: true })
    } catch (authError) {
      setError(authError instanceof Error ? authError.message : 'No se pudo cambiar la contraseña.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout>
      <section className="login-card">
        <AuthBrand />
        <h1>Crear nueva contraseña</h1>
        <p>Ingresa el código recibido y elige una contraseña nueva.</p>
        <form className="login-form" onSubmit={submit}>
          <Input label="Código de recuperación" value={token} onChange={(event) => setToken(event.target.value)} required minLength={20} leadingIcon={<LockKeyhole size={16} />} />
          <Input label="Nueva contraseña" type="password" value={password} onChange={(event) => setPassword(event.target.value)} required minLength={8} autoComplete="new-password" leadingIcon={<LockKeyhole size={16} />} />
          {error && <span className="error-text" role="alert">{error}</span>}
          <Button type="submit" loading={loading} style={{ width: '100%' }}>Actualizar contraseña <ArrowRight size={15} /></Button>
        </form>
        <div className="login-footnote"><Link to="/login">Volver al inicio de sesión</Link></div>
      </section>
    </AuthLayout>
  )
}
