import { PropsWithChildren, ReactNode } from "react"

type FieldProps = PropsWithChildren<{
  label: string
  hint?: ReactNode
  error?: string
}>

export type { FieldProps }