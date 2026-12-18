'use client'

import { SessionProvider } from 'next-auth/react'
import Profile from '../profile/Profile'

interface Props {
  version: string
  organizationName: string | null
}

const ProfilePage = ({ version, organizationName }: Props) => {
  return (
    <SessionProvider>
      <Profile version={version} organizationName={organizationName} />
    </SessionProvider>
  )
}

export default ProfilePage
