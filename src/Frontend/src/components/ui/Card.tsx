import type { HTMLAttributes, ReactNode } from 'react'

interface CardProps extends HTMLAttributes<HTMLElement> {
  title?: string
  subtitle?: string
  action?: ReactNode
  children: ReactNode
}

export function Card({ title, subtitle, action, children, className = '', ...props }: CardProps) {
  return (
    <section className={`card ${className}`.trim()} {...props}>
      {(title || action) && (
        <div className="card-title-row">
          <div>
            {title && <h2 className="card-title">{title}</h2>}
            {subtitle && <p className="muted text-small" style={{ margin: '6px 0 0' }}>{subtitle}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  )
}
