import { useId } from 'react'
import type { InputProps } from '../../interfaces/Input'

export function Input({ label, error, leadingIcon, id, className = '', ...props }: InputProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  return (
    <label className="field" htmlFor={inputId}>
      {label && <span className="field-label">{label}</span>}
      <span className={leadingIcon ? 'input-wrap' : undefined}>
        {leadingIcon}
        <input
          id={inputId}
          className={`input-control ${className}`.trim()}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${inputId}-error` : undefined}
          {...props}
        />
      </span>
      {error && <span className="error-text" id={`${inputId}-error`}>{error}</span>}
    </label>
  )
}
