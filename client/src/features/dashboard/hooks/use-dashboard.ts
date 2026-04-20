import { useEffect, useState } from 'react'
import type { AsyncStatus, Nullable } from '@/types/common'
import { getDashboard } from '../api/get-dashboard'
import type { DashboardData } from '../types'

export function useDashboard() {
  const [data, setData] = useState<Nullable<DashboardData>>(null)
  const [status, setStatus] = useState<AsyncStatus>('idle')
  const [error, setError] = useState<Nullable<string>>(null)

  useEffect(() => {
    let active = true

    const loadDashboard = async () => {
      setStatus('loading')
      setError(null)

      try {
        const response = await getDashboard()

        if (!active) {
          return
        }

        setData(response)
        setStatus('success')
      } catch {
        if (!active) {
          return
        }

        setStatus('error')
        setError('Dashboard data could not be loaded.')
      }
    }

    void loadDashboard()

    return () => {
      active = false
    }
  }, [])

  return {
    data,
    error,
    status,
  }
}
