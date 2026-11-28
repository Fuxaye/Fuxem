import { getSignedInUserId } from '@/lib/own-profile'
import prisma from '@/lib/prisma'

export async function getViewerCoordinates(): Promise<{ latitude: number; longitude: number } | null> {
  const userId = await getSignedInUserId()
  if (!userId) return null

  const profile = await prisma.profile.findUnique({
    where: { userId },
    select: { latitude: true, longitude: true },
  })

  if (profile?.latitude == null || profile.longitude == null) return null
  return { latitude: profile.latitude, longitude: profile.longitude }
}

export function distanceMiles(
  from: { latitude: number; longitude: number },
  to: { latitude: number; longitude: number }
): number {
  const earthRadiusMiles = 3958.8
  const toRadians = (value: number) => (value * Math.PI) / 180
  const latitudeDelta = toRadians(to.latitude - from.latitude)
  const longitudeDelta = toRadians(to.longitude - from.longitude)
  const startLatitude = toRadians(from.latitude)
  const endLatitude = toRadians(to.latitude)

  const a =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(startLatitude) * Math.cos(endLatitude) * Math.sin(longitudeDelta / 2) ** 2

  return earthRadiusMiles * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

export function formatDistance(miles: number): string {
  if (miles < 1) return 'Less than 1 mile away'
  if (miles < 10) return `${miles.toFixed(1)} miles away`
  return `${Math.round(miles)} miles away`
}
