import { NextRequest, NextResponse } from 'next/server'
import { prisma, upsertHealthKnowledge } from '@/lib/database'
import { getHealthTopics, getFAQContent, getLanguages } from '@/lib/cosmic'
import { llmService } from '@/lib/llm-service'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const language = searchParams.get('language') || 'en'
    const topicId = searchParams.get('topicId')

    if (topicId) {
      // Get specific knowledge entry
      const knowledge = await prisma.healthKnowledge.findUnique({
        where: {
          topicId_language: {
            topicId,
            language
          }
        }
      })

      return NextResponse.json(knowledge)
    }

    // Get all knowledge entries
    const knowledge = await prisma.healthKnowledge.findMany({
      where: language !== 'all' ? { language } : undefined,
      orderBy: { updatedAt: 'desc' }
    })

    return NextResponse.json({
      knowledge,
      total: knowledge.length
    })

  } catch (error) {
    console.error('Health Knowledge API Error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { action = 'sync' } = body

    if (action === 'sync') {
      // Sync health knowledge from Cosmic CMS
      const [healthTopics, faqContent, languages] = await Promise.all([
        getHealthTopics(),
        getFAQContent(),
        getLanguages()
      ])

      const activeLanguages = languages.filter(lang => lang.metadata.is_active)
      const syncResults = []

      // Process health topics
      for (const topic of healthTopics) {
        for (const language of activeLanguages) {
          const langCode = language.metadata.language_code
          
          // Build knowledge content
          const content = this.buildKnowledgeContent(topic, langCode)
          const keywords = this.extractKeywords(topic, langCode)

          try {
            const result = await upsertHealthKnowledge(
              topic.id,
              langCode,
              content,
              keywords,
              0.9 // High confidence for official content
            )

            syncResults.push({
              topicId: topic.id,
              language: langCode,
              status: 'success',
              knowledgeId: result.id
            })
          } catch (error) {
            console.error(`Error syncing topic ${topic.id} for language ${langCode}:`, error)
            syncResults.push({
              topicId: topic.id,
              language: langCode,
              status: 'error',
              error: error.message
            })
          }
        }
      }

      // Update LLM service knowledge base
      try {
        await llmService.updateHealthKnowledge(healthTopics, activeLanguages)
      } catch (error) {
        console.error('Error updating LLM knowledge:', error)
      }

      return NextResponse.json({
        success: true,
        synced: syncResults.filter(r => r.status === 'success').length,
        errors: syncResults.filter(r => r.status === 'error').length,
        results: syncResults
      })
    }

    return NextResponse.json(
      { error: 'Invalid action' },
      { status: 400 }
    )

  } catch (error) {
    console.error('Health Knowledge Sync Error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }

  private buildKnowledgeContent(topic: any, language: string): string {
    const isHindi = language === 'hi'
    const isGujarati = language === 'gu'
    
    let content = `Topic: ${topic.metadata.topic_name}\n`
    content += `Category: ${topic.metadata.category.value}\n`
    content += `Priority: ${topic.metadata.priority.value}\n\n`
    
    // Symptoms
    content += 'Symptoms:\n'
    if (isHindi && topic.metadata.symptoms_hi) {
      content += topic.metadata.symptoms_hi
    } else {
      content += topic.metadata.symptoms_en
    }
    content += '\n\n'
    
    // Prevention
    content += 'Prevention:\n'
    if (isHindi && topic.metadata.prevention_hi) {
      content += topic.metadata.prevention_hi
    } else {
      content += topic.metadata.prevention_en
    }
    content += '\n\n'
    
    // When to seek help
    content += 'When to seek help:\n'
    if (isHindi && topic.metadata.seek_help_hi) {
      content += topic.metadata.seek_help_hi
    } else {
      content += topic.metadata.seek_help_en
    }
    
    return content
  }

  private extractKeywords(topic: any, language: string): string[] {
    const keywords = [
      topic.metadata.topic_name.toLowerCase(),
      topic.metadata.category.value.toLowerCase()
    ]
    
    // Extract keywords from symptoms and prevention text
    const text = [
      topic.metadata.symptoms_en,
      topic.metadata.prevention_en,
      language === 'hi' ? topic.metadata.symptoms_hi : '',
      language === 'hi' ? topic.metadata.prevention_hi : ''
    ].join(' ').toLowerCase()
    
    // Simple keyword extraction - in production, use more sophisticated NLP
    const commonHealthTerms = [
      'fever', 'cough', 'pain', 'headache', 'fatigue', 'nausea', 'vomiting',
      'diarrhea', 'rash', 'swelling', 'breathing', 'chest', 'throat',
      'vaccination', 'medicine', 'doctor', 'hospital', 'treatment',
      'prevention', 'symptoms', 'infection', 'disease', 'health'
    ]
    
    commonHealthTerms.forEach(term => {
      if (text.includes(term) && !keywords.includes(term)) {
        keywords.push(term)
      }
    })
    
    return keywords
  }
}