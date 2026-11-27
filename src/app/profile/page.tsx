import { redirectToOwnPublicProfile } from '@/lib/own-profile'
import { ROUTES } from '@/lib/constants'

export default async function ProfilePage() {
  await redirectToOwnPublicProfile(ROUTES.PROFILE)
}
