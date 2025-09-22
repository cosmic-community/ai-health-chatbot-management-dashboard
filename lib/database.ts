import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const prisma = globalForPrisma.prisma ??
  new PrismaClient({
    log: ['query'],
  })

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma

// Database helper functions
export async function createUser(sessionId: string, language: string = 'en', location?: string) {
  return await prisma.user.upsert({
    where: { sessionId },
    update: { language, location, updatedAt: new Date() },
    create: { sessionId, language, location }
  })
}

export async function createConversation(userId: string, language: string = 'en', title?: string) {
  return await prisma.conversation.create({
    data: {
      userId,
      language,
      title,
      status: 'ACTIVE'
    }
  })
}

export async function saveMessage(
  conversationId: string,
  content: string,
  role: 'USER' | 'ASSISTANT' | 'SYSTEM',
  language: string = 'en',
  metadata?: any
) {
  return await prisma.message.create({
    data: {
      conversationId,
      content,
      role,
      language,
      metadata
    }
  })
}

export async function saveUserInteraction(
  userId: string,
  type: string,
  content: string,
  language: string = 'en',
  healthTopic?: string,
  metadata?: any
) {
  return await prisma.userInteraction.create({
    data: {
      userId,
      type: type as any,
      content,
      language,
      healthTopic,
      metadata
    }
  })
}

export async function updateConversationAnalytics(date: Date, data: any) {
  const dateStr = date.toISOString().split('T')[0]
  return await prisma.conversationAnalytics.upsert({
    where: { date: new Date(dateStr) },
    update: data,
    create: { date: new Date(dateStr), ...data }
  })
}

export async function getConversationHistory(userId: string, limit: number = 50) {
  return await prisma.conversation.findMany({
    where: { userId },
    include: {
      messages: {
        orderBy: { createdAt: 'asc' }
      }
    },
    orderBy: { createdAt: 'desc' },
    take: limit
  })
}

export async function getHealthKnowledge(topicId: string, language: string) {
  return await prisma.healthKnowledge.findUnique({
    where: {
      topicId_language: {
        topicId,
        language
      }
    }
  })
}

export async function upsertHealthKnowledge(
  topicId: string,
  language: string,
  content: string,
  keywords: string[],
  confidence: number = 0.0
) {
  return await prisma.healthKnowledge.upsert({
    where: {
      topicId_language: {
        topicId,
        language
      }
    },
    update: {
      content,
      keywords,
      confidence,
      lastTrained: new Date(),
      updatedAt: new Date()
    },
    create: {
      topicId,
      language,
      content,
      keywords,
      confidence,
      lastTrained: new Date()
    }
  })
}