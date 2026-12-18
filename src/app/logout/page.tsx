'use client'

import { signOutEnv } from '@/lib/services/auth/auth.utils'
import { useEffect } from 'react'

const LogoutPage = () => {
  useEffect(() => {
    void signOutEnv()
  }, [])

  return null
}

export default LogoutPage
