import { useState } from 'react'
import { ArrowRight, LockKeyhole, Mail, Zap } from 'lucide-react'
import { Button, Input } from '../components'
import { AuthLayout } from '../layouts/AuthLayout'

export default function Login() {
  const [submitted, setSubmitted] = useState(false)
  return (
    <AuthLayout>
      <section className="login-card">
        <div className="brand" style={{ padding: 0 }}>
          <span className="brand-mark"><Zap size={21} fill="currentColor" /></span>
          <span className="brand-name">DataVision<span className="brand-caption">Energy platform</span></span>
        </div>
        <h1>Bienvenido de nuevo</h1>
        <p>Inicia sesión para ver el rendimiento de tu energía.</p>
        <form className="login-form" onSubmit={(event) => { event.preventDefault(); setSubmitted(true) }}>
          <Input label="Correo electrónico" type="email" placeholder="nombre@empresa.com" required autoComplete="email" leadingIcon={<Mail size={16} />} />
          <Input label="Contraseña" type="password" placeholder="Tu contraseña" required autoComplete="current-password" leadingIcon={<LockKeyhole size={16} />} />
          {submitted && <span className="error-text" role="status">La autenticación debe conectarse con el servicio de cuenta de tu organización.</span>}
          <Button type="submit" style={{ width: '100%', marginTop: 4 }}>Iniciar sesión <ArrowRight size={15} /></Button>
        </form>
        <div className="login-footnote">Acceso seguro · DataVision Energy</div>
      </section>
    </AuthLayout>
  )
}
