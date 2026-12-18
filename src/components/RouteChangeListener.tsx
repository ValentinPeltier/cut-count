'use client'

/* eslint-disable react-compiler/react-compiler */

import { Context, ORGANIZATION, OTHER, STUDY, useAppContextStore } from '@/store/AppContext'
import { usePathname } from 'next/navigation'
import { useEffect } from 'react'

const uuidv4Pattern = /[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-4[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}/
const etudesPattern = new RegExp(`^/etudes/${uuidv4Pattern.source}`)
const organizationsPattern = new RegExp(`^/etudes/organisations/${uuidv4Pattern.source}`)

const RouteChangeListener = () => {
  const pathname = usePathname()
  const { context, setContext, contextId, setContextId } = useAppContextStore()

  const getContext = (pathname: string): Context => {
    if (etudesPattern.test(pathname)) {
      return STUDY
    }
    if (organizationsPattern.test(pathname) || pathname === '/cinemas') {
      return ORGANIZATION
    }
    return OTHER
  }

  const getTargetId = (pathname: string) => {
    const match = pathname.match(uuidv4Pattern)
    return match ? match[0] : ''
  }

  useEffect(() => {
    const newContext = getContext(pathname)
    if (context !== newContext) {
      setContext(newContext)
    }
    const newContextId = getTargetId(pathname)
    if (contextId !== newContextId) {
      setContextId(newContextId)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname])

  return <></>
}

export default RouteChangeListener
