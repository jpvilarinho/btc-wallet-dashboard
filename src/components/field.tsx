import { clsx } from 'clsx'
import type {InputHTMLAttributes, ReactNode, SelectHTMLAttributes} from 'react'
import { FieldProps } from '../types/field-props.type'

export function Field(props: Readonly<FieldProps>) {
  const { label, hint, error, children } = props

  let helperText: ReactNode = null
  if (error) {
    helperText = <span className="text-xs text-red-300">{error}</span>
  } else if (hint) {
    helperText = <span className="text-xs text-slate-400">{hint}</span>
  }

  return (
    <label className="flex flex-col gap-1">
      <span className="text-xs font-medium text-slate-300">{label}</span>
      {children}
      {helperText}
    </label>
  )
}

export function TextInput(props: Readonly<InputHTMLAttributes<HTMLInputElement>>) {
  const { className, ...rest } = props
  return (
    <input
      {...rest}
      className={clsx(
        'h-11 w-full rounded-xl border border-slate-800 bg-slate-900/40 px-3 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:border-slate-600',
        className,
      )}
    />
  )
}

export function Select(props: Readonly<SelectHTMLAttributes<HTMLSelectElement>>) {
  const { className, ...rest } = props
  return (
    <select
      {...rest}
      className={clsx(
        'h-11 w-full rounded-xl border border-slate-800 bg-slate-900/40 px-3 text-sm text-slate-100 outline-none focus:border-slate-600',
        className,
      )}
    />
  )
}
