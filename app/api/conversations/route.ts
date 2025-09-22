import { NextRequest, NextResponse } from 'next/server'
import { prisma, getConversationHistory } from '@/lib/database'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const sessionId = searchParams.get('sessionId')
    const limit = parseInt(searchParams.get('limit') || '50')

    if (!sessionId) {
      return NextResponse.json(
        { error: 'SessionId is required' },
        { status: 400 }
      )
    }

    // Find user by session ID
    const user = await prisma.user.findUnique({
      where: { sessionId }
    })

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    // Get conversation history
    const conversations = await getConversationHistory(user.id, limit)

    const formattedConversations = conversations.map(conv => ({
      id: conv.id,
      title: conv.title || `Conversation ${conv.createdAt.toLocaleDateString()}`,
      language: conv.language,
      status: conv.status,
      messageCount: conv.messages.length,
      lastMessage: conv.messages[conv.messages.length - 1],
      createdAt: conv.createdAt,
      updatedAt: conv.updatedAt
    }))

    return NextResponse.json({
      conversations: formattedConversations,
      total: conversations.length
    })

  } catch (error) {
    console.error('Conversations API Error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { sessionId, language = 'en', title } = body

    if (!sessionId) {
      return NextResponse.json(
        { error: 'SessionId is required' },
        { status: 400 }
      )
    }

    // Find user
    const user = await prisma.user.findUnique({
      where: { sessionId }
    })

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    // Create new conversation
    const conversation = await prisma.conversation.create({
      data: {
        userId: user.id,
        language,
        title,
        status: 'ACTIVE'
      }
    })

    return NextResponse.json({
      id: conversation.id,
      title: conversation.title,
      language: conversation.language,
      status: conversation.status,
      createdAt: conversation.createdAt
    })

  } catch (error) {
    console.error('Create Conversation Error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}