import { NextResponse } from 'next/server'

import prisma from '@/lib/prisma'

export async function assertEmailVerifiedForMedia(userId: string): Promise<NextResponse | null> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { emailVerified: true },
  })

  if (!user?.emailVerified) {
    return NextResponse.json({ error: 'Verify your email before uploading media.' }, { status: 403 })
  }

  return null
}
