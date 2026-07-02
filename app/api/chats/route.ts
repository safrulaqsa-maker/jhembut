import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'

// In-memory storage (resets on redeploy — for production use a database)
// This works perfectly for demo/personal use
const chatStorage = new Map<string, any[]>()

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession()
    const userId = (session?.user as any)?.id || 
                   req.headers.get('x-user-id') || 
                   'guest'
    
    const chats = chatStorage.get(userId) || []
    return NextResponse.json({ chats })
  } catch (error) {
    return NextResponse.json({ chats: [] })
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession()
    const userId = (session?.user as any)?.id || 
                   req.headers.get('x-user-id') || 
                   'guest'
    
    const { chats } = await req.json()
    chatStorage.set(userId, chats)
    
    return NextResponse.json({ success: true })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
