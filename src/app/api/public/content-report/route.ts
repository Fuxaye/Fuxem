import { NextRequest, NextResponse } from 'next/server'

import { sendContentReportEmail } from '@/lib/email'
import prisma from '@/lib/prisma'

const REASONS = new Set(['underage', 'non_consensual', 'copyright', 'other'])

function clean(value: unknown, max: number): string {
  if (typeof value !== 'string') return ''
  return value.trim().slice(0, max)
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null

    if (!body || clean(body.company, 80)) {
      return NextResponse.json({ error: 'Unable to submit this report.' }, { status: 400 })
    }

    const reason = clean(body.reason, 40)
    if (!REASONS.has(reason)) {
      return NextResponse.json({ error: 'Choose a report reason.' }, { status: 400 })
    }

    const videoId = clean(body.videoId, 80)
    const videoTitle = clean(body.videoTitle, 180)
    const pageUrl = clean(body.pageUrl, 300)
    const details = clean(body.details, 2000)
    const contactEmail = clean(body.contactEmail, 180)

    if (contactEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail)) {
      return NextResponse.json({ error: 'Enter a valid email or leave it blank.' }, { status: 400 })
    }

    await prisma.publicContentReport.create({
      data: {
        videoId: videoId || null,
        videoTitle: videoTitle || null,
        pageUrl: pageUrl || null,
        reason,
        details: details || null,
        contactEmail: contactEmail || null,
      },
    })

    await sendContentReportEmail({
      reason,
      videoId,
      videoTitle,
      pageUrl,
      details,
      contactEmail,
    })

    return NextResponse.json({ message: 'Report submitted' }, { status: 201 })
  } catch (error) {
    console.error('Public content report failed:', error)
    return NextResponse.json({ error: 'Unable to submit this report. Email compliance@fuxem.com instead.' }, { status: 500 })
  }
}
