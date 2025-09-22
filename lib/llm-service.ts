import axios from 'axios'
import { HealthTopic, FAQContent, Language } from '@/types'

export interface LlamaResponse {
  response: string
  confidence: number
  intent: string
  entities?: Record<string, any>
  healthTopics?: string[]
  requiresEscalation?: boolean
}

export interface RasaResponse {
  intent: {
    name: string
    confidence: number
  }
  entities: Array<{
    entity: string
    value: string
    confidence: number
  }>
  text: string
  intent_ranking: Array<{
    name: string
    confidence: number
  }>
}

class LLMService {
  private llamaEndpoint: string
  private rasaEndpoint: string

  constructor() {
    this.llamaEndpoint = process.env.LLAMA_API_ENDPOINT || 'http://localhost:8000'
    this.rasaEndpoint = process.env.RASA_API_ENDPOINT || 'http://localhost:5005'
  }

  async processHealthQuery(
    message: string,
    language: string = 'en',
    context?: any,
    healthTopics?: HealthTopic[],
    faqContent?: FAQContent[]
  ): Promise<LlamaResponse> {
    try {
      // First, get intent classification from Rasa
      const rasaResponse = await this.getRasaIntent(message, language)
      
      // Prepare context with health knowledge
      const healthContext = this.buildHealthContext(healthTopics, faqContent, language)
      
      // Send to Llama 3 8B Medical for response generation
      const llamaResponse = await axios.post(`${this.llamaEndpoint}/chat`, {
        message,
        language,
        intent: rasaResponse.intent.name,
        entities: rasaResponse.entities,
        context: {
          ...context,
          healthKnowledge: healthContext,
          previousIntent: rasaResponse.intent_ranking
        },
        model: 'llama3-8b-medical',
        temperature: 0.3, // Lower temperature for medical accuracy
        max_tokens: 512
      })

      const response = llamaResponse.data

      return {
        response: response.message,
        confidence: Math.min(rasaResponse.intent.confidence, response.confidence || 0.8),
        intent: rasaResponse.intent.name,
        entities: this.formatEntities(rasaResponse.entities),
        healthTopics: response.healthTopics || [],
        requiresEscalation: response.requiresEscalation || false
      }

    } catch (error) {
      console.error('LLM Service Error:', error)
      
      // Fallback response
      return {
        response: this.getFallbackResponse(language),
        confidence: 0.0,
        intent: 'fallback',
        requiresEscalation: true
      }
    }
  }

  private async getRasaIntent(message: string, language: string): Promise<RasaResponse> {
    try {
      const response = await axios.post(`${this.rasaEndpoint}/model/parse`, {
        text: message,
        message_id: `msg_${Date.now()}`,
        metadata: {
          language
        }
      })

      return response.data
    } catch (error) {
      console.error('Rasa Intent Classification Error:', error)
      
      // Return default response
      return {
        intent: { name: 'default', confidence: 0.0 },
        entities: [],
        text: message,
        intent_ranking: []
      }
    }
  }

  private buildHealthContext(
    healthTopics?: HealthTopic[],
    faqContent?: FAQContent[],
    language: string = 'en'
  ): any {
    const context: any = {
      availableTopics: [],
      commonQuestions: [],
      medicalGuidelines: []
    }

    if (healthTopics) {
      context.availableTopics = healthTopics.map(topic => ({
        id: topic.id,
        name: topic.metadata.topic_name,
        category: topic.metadata.category.value,
        priority: topic.metadata.priority.value,
        symptoms: language === 'hi' && topic.metadata.symptoms_hi 
          ? topic.metadata.symptoms_hi 
          : topic.metadata.symptoms_en,
        prevention: language === 'hi' && topic.metadata.prevention_hi
          ? topic.metadata.prevention_hi
          : topic.metadata.prevention_en
      }))
    }

    if (faqContent) {
      context.commonQuestions = faqContent.map(faq => ({
        question: language === 'hi' && faq.metadata.question_hi
          ? faq.metadata.question_hi
          : faq.metadata.question_en,
        answer: language === 'hi' && faq.metadata.answer_hi
          ? faq.metadata.answer_hi
          : faq.metadata.answer_en,
        category: faq.metadata.category.value,
        keywords: faq.metadata.keywords.split(',').map(k => k.trim())
      }))
    }

    // Add medical guidelines
    context.medicalGuidelines = [
      'Always recommend consulting healthcare professionals for serious symptoms',
      'Provide emergency contact information for critical situations',
      'Emphasize prevention and early detection',
      'Use simple, clear language appropriate for public health communication',
      'Be culturally sensitive and appropriate for Indian healthcare context'
    ]

    return context
  }

  private formatEntities(entities: any[]): Record<string, any> {
    const formatted: Record<string, any> = {}
    
    entities.forEach(entity => {
      if (entity.confidence >= 0.6) { // Only include high-confidence entities
        formatted[entity.entity] = {
          value: entity.value,
          confidence: entity.confidence
        }
      }
    })

    return formatted
  }

  private getFallbackResponse(language: string): string {
    const fallbacks = {
      en: "I'm sorry, I couldn't understand your question. Could you please rephrase it or ask about a specific health topic? For medical emergencies, please call 102 or visit your nearest healthcare center.",
      hi: "मुझे खेद है, मैं आपका प्रश्न नहीं समझ सका। कृपया इसे दूसरे तरीके से पूछें या किसी विशिष्ट स्वास्थ्य विषय के बारे में पूछें। चिकित्सा आपातकाल के लिए, कृपया 102 पर कॉल करें या अपने निकटतम स्वास्थ्य केंद्र जाएं।",
      gu: "મને માફ કરશો, હું તમારો પ્રશ્ન સમજી શક્યો નથી. કૃપા કરીને તેને બીજી રીતે પૂછો અથવા કોઈ વિશિષ્ટ સ્વાસ્થ્ય વિષય વિશે પૂછો। તબીબી કટોકટી માટે, કૃપા કરીને 102 પર કૉલ કરો અથવા તમારા નજીકના હેલ્થ સેન્ટરમાં જાઓ।"
    }

    return fallbacks[language as keyof typeof fallbacks] || fallbacks.en
  }

  // Method to update health knowledge base
  async updateHealthKnowledge(healthTopics: HealthTopic[], languages: Language[]) {
    try {
      const response = await axios.post(`${this.llamaEndpoint}/knowledge/update`, {
        healthTopics,
        languages: languages.map(lang => ({
          code: lang.metadata.language_code,
          name: lang.metadata.language_name
        })),
        timestamp: new Date().toISOString()
      })

      return response.data
    } catch (error) {
      console.error('Knowledge Update Error:', error)
      return { success: false, error: error.message }
    }
  }

  // Method to train Rasa model
  async trainRasaModel(trainingData: any) {
    try {
      const response = await axios.post(`${this.rasaEndpoint}/model/train`, trainingData)
      return response.data
    } catch (error) {
      console.error('Rasa Training Error:', error)
      return { success: false, error: error.message }
    }
  }

  // Method to get conversation analytics
  async getConversationAnalytics(startDate: Date, endDate: Date) {
    try {
      const response = await axios.get(`${this.llamaEndpoint}/analytics`, {
        params: {
          start_date: startDate.toISOString(),
          end_date: endDate.toISOString()
        }
      })

      return response.data
    } catch (error) {
      console.error('Analytics Error:', error)
      return { conversations: 0, avgConfidence: 0, topIntents: [] }
    }
  }
}

export const llmService = new LLMService()