import { NextRequest, NextResponse } from 'next/server'
import { llmService } from '@/lib/llm-service'
import { prisma, createUser, createConversation, saveMessage, saveUserInteraction } from '@/lib/database'
import { getHealthTopics, getFAQContent, getLanguages } from '@/lib/cosmic'
import { v4 as uuidv4 } from 'uuid'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { message, sessionId, language = 'en', conversationId, location } = body

    // Validate input
    if (!message || !sessionId) {
      return NextResponse.json(
        { error: 'Message and sessionId are required' },
        { status: 400 }
      )
    }

    // Get or create user
    const user = await createUser(sessionId, language, location)

    // Get or create conversation
    let currentConversationId = conversationId
    if (!currentConversationId) {
      const conversation = await createConversation(user.id, language)
      currentConversationId = conversation.id
    }

    // Save user message
    await saveMessage(currentConversationId, message, 'USER', language)

    // Get health knowledge from Cosmic CMS
    const [healthTopics, faqContent, languages] = await Promise.all([
      getHealthTopics(),
      getFAQContent(),
      getLanguages()
    ])

    // Get conversation context
    const recentMessages = await prisma.message.findMany({
      where: { conversationId: currentConversationId },
      orderBy: { createdAt: 'desc' },
      take: 10
    })

    const context = {
      recentMessages: recentMessages.reverse().map(msg => ({
        role: msg.role,
        content: msg.content,
        timestamp: msg.createdAt
      })),
      userLanguage: language,
      userLocation: location
    }

    // Process with LLM service
    const llmResponse = await llmService.processHealthQuery(
      message,
      language,
      context,
      healthTopics,
      faqContent
    )

    // Save assistant response
    const assistantMessage = await saveMessage(
      currentConversationId,
      llmResponse.response,
      'ASSISTANT',
      language,
      {
        confidence: llmResponse.confidence,
        intent: llmResponse.intent,
        entities: llmResponse.entities,
        healthTopics: llmResponse.healthTopics,
        requiresEscalation: llmResponse.requiresEscalation
      }
    )

    // Save user interaction for analytics
    await saveUserInteraction(
      user.id,
      llmResponse.intent.toUpperCase(),
      message,
      language,
      llmResponse.healthTopics?.[0],
      {
        confidence: llmResponse.confidence,
        entities: llmResponse.entities,
        escalated: llmResponse.requiresEscalation
      }
    )

    // Prepare response
    const response = {
      id: assistantMessage.id,
      message: llmResponse.response,
      conversationId: currentConversationId,
      confidence: llmResponse.confidence,
      intent: llmResponse.intent,
      entities: llmResponse.entities,
      healthTopics: llmResponse.healthTopics,
      requiresEscalation: llmResponse.requiresEscalation,
      language,
      timestamp: assistantMessage.createdAt
    }

    // Check if escalation is needed
    if (llmResponse.requiresEscalation || llmResponse.confidence < 0.5) {
      // Add escalation information
      response.escalation = {
        reason: llmResponse.confidence < 0.5 ? 'low_confidence' : 'medical_emergency',
        emergencyContact: language === 'hi' 
          ? 'चिकित्सा आपातकाल के लिए 102 पर कॉल करें'
          : 'Call 102 for medical emergency',
        recommendedAction: 'consult_healthcare_professional'
      }
    }

    return NextResponse.json(response)

  } catch (error) {
    console.error('Chat API Error:', error)
    
    return NextResponse.json(
      { 
        error: 'Internal server error',
        message: 'Sorry, I encountered an error. Please try again or contact support.',
        escalation: {
          reason: 'system_error',
          emergencyContact: 'Call 102 for medical emergency',
          recommendedAction: 'try_again_or_contact_support'
        }
      },
      { status: 500 }
    )
  }
}