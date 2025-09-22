import { NextRequest, NextResponse } from 'next/server'
import { prisma, updateConversationAnalytics } from '@/lib/database'
import { llmService } from '@/lib/llm-service'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const startDate = searchParams.get('startDate')
    const endDate = searchParams.get('endDate')
    const period = searchParams.get('period') || 'day'

    const start = startDate ? new Date(startDate) : new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
    const end = endDate ? new Date(endDate) : new Date()

    // Get basic conversation analytics
    const conversationsData = await prisma.conversation.findMany({
      where: {
        createdAt: {
          gte: start,
          lte: end
        }
      },
      include: {
        messages: true,
        user: true
      }
    })

    // Get user interactions
    const interactionsData = await prisma.userInteraction.findMany({
      where: {
        createdAt: {
          gte: start,
          lte: end
        }
      }
    })

    // Calculate analytics
    const analytics = {
      overview: {
        totalConversations: conversationsData.length,
        totalMessages: conversationsData.reduce((sum, conv) => sum + conv.messages.length, 0),
        uniqueUsers: new Set(conversationsData.map(conv => conv.userId)).size,
        avgMessagesPerConversation: conversationsData.length > 0 
          ? conversationsData.reduce((sum, conv) => sum + conv.messages.length, 0) / conversationsData.length 
          : 0
      },
      languages: {},
      intents: {},
      healthTopics: {},
      confidence: {
        total: 0,
        count: 0,
        average: 0
      },
      userSatisfaction: {
        ratings: [],
        average: 0
      },
      escalations: {
        total: 0,
        reasons: {}
      }
    }

    // Process conversations for detailed analytics
    conversationsData.forEach(conv => {
      // Language distribution
      analytics.languages[conv.language] = (analytics.languages[conv.language] || 0) + 1

      // Process messages for confidence and intents
      conv.messages.forEach(msg => {
        if (msg.role === 'ASSISTANT' && msg.metadata) {
          const metadata = msg.metadata as any

          // Confidence tracking
          if (metadata.confidence) {
            analytics.confidence.total += metadata.confidence
            analytics.confidence.count += 1
          }

          // Intent tracking
          if (metadata.intent) {
            analytics.intents[metadata.intent] = (analytics.intents[metadata.intent] || 0) + 1
          }

          // Health topics tracking
          if (metadata.healthTopics && Array.isArray(metadata.healthTopics)) {
            metadata.healthTopics.forEach((topic: string) => {
              analytics.healthTopics[topic] = (analytics.healthTopics[topic] || 0) + 1
            })
          }

          // Escalation tracking
          if (metadata.requiresEscalation) {
            analytics.escalations.total += 1
            const reason = metadata.escalationReason || 'unknown'
            analytics.escalations.reasons[reason] = (analytics.escalations.reasons[reason] || 0) + 1
          }
        }
      })
    })

    // Calculate averages
    analytics.confidence.average = analytics.confidence.count > 0 
      ? analytics.confidence.total / analytics.confidence.count 
      : 0

    // Process user interactions for satisfaction and feedback
    interactionsData.forEach(interaction => {
      if (interaction.feedback) {
        analytics.userSatisfaction.ratings.push(interaction.feedback)
      }
    })

    analytics.userSatisfaction.average = analytics.userSatisfaction.ratings.length > 0
      ? analytics.userSatisfaction.ratings.reduce((sum, rating) => sum + rating, 0) / analytics.userSatisfaction.ratings.length
      : 0

    // Get time-series data for charts
    const timeSeriesData = await getTimeSeriesAnalytics(start, end, period)

    // Get LLM service analytics
    const llmAnalytics = await llmService.getConversationAnalytics(start, end)

    return NextResponse.json({
      ...analytics,
      timeSeries: timeSeriesData,
      llmMetrics: llmAnalytics,
      dateRange: {
        start: start.toISOString(),
        end: end.toISOString()
      }
    })

  } catch (error) {
    console.error('Analytics API Error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

async function getTimeSeriesAnalytics(start: Date, end: Date, period: string) {
  const query = `
    SELECT 
      DATE_TRUNC('${period}', created_at) as date,
      COUNT(*) as conversations,
      COUNT(DISTINCT user_id) as unique_users
    FROM conversations 
    WHERE created_at >= $1 AND created_at <= $2
    GROUP BY DATE_TRUNC('${period}', created_at)
    ORDER BY date ASC
  `

  try {
    const result = await prisma.$queryRawUnsafe(query, start, end)
    return result
  } catch (error) {
    console.error('Time series query error:', error)
    return []
  }
}

// POST endpoint to manually update analytics
export async function POST(request: NextRequest) {
  try {
    const today = new Date()
    const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000)

    // Calculate daily analytics
    const dailyStats = await prisma.conversation.findMany({
      where: {
        createdAt: {
          gte: yesterday,
          lt: today
        }
      },
      include: {
        messages: true,
        user: true
      }
    })

    const analyticsData = {
      totalMessages: dailyStats.reduce((sum, conv) => sum + conv.messages.length, 0),
      uniqueUsers: new Set(dailyStats.map(conv => conv.userId)).size,
      averageConfidence: 0,
      topIntents: {},
      languages: {},
      healthTopics: {}
    }

    // Process messages for detailed analytics
    let confidenceSum = 0
    let confidenceCount = 0

    dailyStats.forEach(conv => {
      analyticsData.languages[conv.language] = (analyticsData.languages[conv.language] || 0) + 1

      conv.messages.forEach(msg => {
        if (msg.role === 'ASSISTANT' && msg.metadata) {
          const metadata = msg.metadata as any
          
          if (metadata.confidence) {
            confidenceSum += metadata.confidence
            confidenceCount += 1
          }

          if (metadata.intent) {
            analyticsData.topIntents[metadata.intent] = (analyticsData.topIntents[metadata.intent] || 0) + 1
          }

          if (metadata.healthTopics && Array.isArray(metadata.healthTopics)) {
            metadata.healthTopics.forEach((topic: string) => {
              analyticsData.healthTopics[topic] = (analyticsData.healthTopics[topic] || 0) + 1
            })
          }
        }
      })
    })

    analyticsData.averageConfidence = confidenceCount > 0 ? confidenceSum / confidenceCount : 0

    // Save to database
    await updateConversationAnalytics(yesterday, analyticsData)

    return NextResponse.json({
      success: true,
      date: yesterday.toISOString(),
      analytics: analyticsData
    })

  } catch (error) {
    console.error('Update Analytics Error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}