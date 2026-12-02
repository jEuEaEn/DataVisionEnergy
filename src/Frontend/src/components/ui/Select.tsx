import { useId } from 'react'
import type { SelectHTMLAttributes } from 'react'
import type { SelectOption } from '../../interfaces/Input'

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  options: SelectOption[]
}

export function Select({ label, options, id, ...props }: SelectProps) {
  const generatedId = useId()
  const selectId = id ?? generatedId
  return (
    <label className="field" htmlFor={selectId}>
      {label && <span className="field-label">{label}</span>}
      <select id={selectId} className="select-control" {...props}>
        {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
    </label>
  )
}
