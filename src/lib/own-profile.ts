import jwt from 'jsonwebtoken'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

import { AUTH_COOKIE_NAME, ROUTES } from '@/lib/constants'
import prisma from '@/lib/prisma'
import type { AuthTokenPayload } from '@/lib/types'

function getTokenPayload(token: string): AuthTokenPayload | null {
  const jwtSecret = process.env.JWT_SECRET
  if (!jwtSecret) return null

  try {
    return jwt.verify(token, jwtSecret) as AuthTokenPayload
  } catch {
    return null
  }
}

export async function getSignedInUserId(): Promise<string | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value
  if (!token) return null

  const payload = getTokenPayload(token)
  return (
    (payload && typeof payload.userId === 'string' && payload.userId) ||
    (payload && typeof payload.sub === 'string' && payload.sub) ||
    null
  )
}

export async function redirectToOwnPublicProfile(returnTo = ROUTES.PROFILE) {
  const cookieStore = await cookies()
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value

  if (!token) {
    redirect(`${ROUTES.LOGIN}?returnTo=${encodeURIComponent(returnTo)}`)
  }

  const payload = getTokenPayload(token)
  const userId =
    (payload && typeof payload.userId === 'string' && payload.userId) ||
    (payload && typeof payload.sub === 'string' && payload.sub) ||
    null

  if (!userId) {
    redirect(`${ROUTES.LOGIN}?returnTo=${encodeURIComponent(returnTo)}`)
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { username: true },
  })

  if (!user?.username) {
    redirect(ROUTES.PROFILE_EDIT)
  }

  redirect(`/u/${user.username}`)
}
