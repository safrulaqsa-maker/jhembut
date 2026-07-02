import { getServerSession } from 'next-auth'

export async function getSession() {
  return getServerSession()
}

export function getUserId(session: any): string {
  return session?.user?.id || session?.user?.email || 'guest'
}
