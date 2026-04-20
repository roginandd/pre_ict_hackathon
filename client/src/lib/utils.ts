import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

const numberFormatter = new Intl.NumberFormat("en-US")
const dateFormatter = new Intl.DateTimeFormat("en-US", {
  day: "numeric",
  month: "short",
  year: "numeric",
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatNumber(value: number) {
  return numberFormatter.format(value)
}

export function formatDate(value: Date | number | string) {
  return dateFormatter.format(new Date(value))
}
