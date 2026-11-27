import { redirectToOwnPublicProfile } from '@/lib/own-profile'
import { ROUTES } from '@/lib/constants'

export default async function ProfileViewPage() {
  await redirectToOwnPublicProfile(ROUTES.PROFILE_VIEW)
}
