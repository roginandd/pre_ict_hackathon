export type AsyncStatus = 'idle' | 'loading' | 'success' | 'error'
export type Nullable<TValue> = TValue | null
export type FormErrors<TFields> = Partial<Record<keyof TFields, string>>

export interface NavigationItem {
  href: string
  label: string
}
