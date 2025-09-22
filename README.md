# AI Health Chatbot Management Dashboard

![App Preview](https://imgix.cosmicjs.com/3c865c70-977d-11f0-bba7-d56988718db7-photo-1559757148-5c350d0d3c56-1758522457980.jpg?w=1200&h=300&fit=crop&auto=format,compress)

A comprehensive React-powered dashboard for managing AI-driven public health chatbot content. Built with Next.js 15 and Tailwind CSS, this dashboard provides healthcare professionals with tools to manage multilingual health information, vaccination schedules, emergency alerts, and FAQ content.

## Features

- **Real-time Health Alerts Management** - Create and manage disease outbreak warnings with severity levels
- **Vaccination Schedule Tracking** - Oversee immunization programs and campaign status  
- **Multilingual Content Support** - Manage content in English, Hindi, Gujarati, Marathi, Tamil, and more
- **FAQ Knowledge Base** - Organize chatbot training data with confidence scoring
- **Health Topics Database** - Comprehensive disease information with prevention guidelines
- **Interactive Analytics** - Monitor content engagement and system performance
- **Responsive Design** - Optimized for desktop and tablet use
- **Real-time Updates** - Live content synchronization with Cosmic CMS

## Clone this Project

Want to create your own version of this project with all the content and structure? Clone this Cosmic bucket and code repository to get started instantly:

[![Clone this Project](https://img.shields.io/badge/Clone%20this%20Project-29abe2?style=for-the-badge&logo=cosmic&logoColor=white)](https://app.cosmicjs.com/projects/new?clone_bucket=68d0eb28d7c81076a7d6c1f1&clone_repository=68d0eea0d7c81076a7d6c223)

## Prompts

This application was built using the following prompts to generate the content structure and code:

### Content Model Prompt

> "Problem Statement Title	
Al-Driven Public Health Chatbot for Disease Awareness
Description	
Description

Create a multilingual AI chatbot to educate rural and semi-urban populations about preventive healthcare, disease symptoms, and vaccination schedules. The chatbot should integrate with government health databases and provide real-time alerts for outbreaks.

Expected Outcome

A chatbot accessible via WhatsApp or SMS, reaching 80% accuracy in answering health queries and increasing awareness by 20% in target communities.

Technical Feasibility

Built using NLP frameworks (e.g., Rasa, Dialogflow) with APIs for health data integration, deployable on cloud platforms for scalability.

build a chatbot with LLM model Llama 3 8B medical variant with rasa framework......then also build a frontend and backend for this chatbot and it should store the datas in the backend...."

### Code Generation Prompt

> "Create a React dashboard that displays and manages my existing content"

The app has been tailored to work with your existing Cosmic content structure and includes all the features requested above.

## Technologies

- **Next.js 15** - React framework with App Router
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first CSS framework
- **Cosmic SDK** - Headless CMS integration
- **Recharts** - Data visualization library
- **Lucide Icons** - Modern icon library
- **Date-fns** - Date manipulation utilities

## Getting Started

### Prerequisites

- Node.js 18+ or Bun
- A Cosmic account and bucket

### Installation

1. Clone this repository
2. Install dependencies:
   ```bash
   bun install
   ```

3. Set up environment variables:
   ```bash
   cp .env.example .env.local
   ```

4. Add your Cosmic credentials to `.env.local`:
   ```
   COSMIC_BUCKET_SLUG=your-bucket-slug
   COSMIC_READ_KEY=your-read-key
   COSMIC_WRITE_KEY=your-write-key
   ```

5. Run the development server:
   ```bash
   bun dev
   ```

6. Open [http://localhost:3000](http://localhost:3000) in your browser

## Cosmic SDK Examples

### Fetching Health Topics
```typescript
import { cosmic } from '@/lib/cosmic'

export async function getHealthTopics() {
  try {
    const response = await cosmic.objects
      .find({ type: 'health-topics' })
      .props(['id', 'title', 'slug', 'metadata'])
      .depth(1)
    
    return response.objects
  } catch (error) {
    if (error.status === 404) {
      return []
    }
    throw error
  }
}
```

### Creating Health Alerts
```typescript
export async function createHealthAlert(data: CreateAlertData) {
  const response = await cosmic.objects.insertOne({
    type: 'health-alerts',
    title: data.title_en,
    metadata: {
      title_en: data.title_en,
      alert_type: data.alert_type,
      severity: data.severity,
      message_en: data.message_en,
      affected_areas: data.affected_areas,
      action_required_en: data.action_required_en,
      valid_until: data.valid_until
    }
  })
  
  return response.object
}
```

## Cosmic CMS Integration

This dashboard integrates with your existing Cosmic content model:

- **Health Topics** - Disease information with symptoms and prevention
- **Vaccination Schedules** - Immunization programs and dosage info
- **Health Alerts** - Emergency notifications with severity levels
- **FAQ Content** - Multilingual Q&A with confidence scoring
- **Languages** - Chatbot language support configuration

All content types support bilingual fields (English/Hindi) with additional regional language support through the Languages content type.

## Deployment Options

### Deploy on Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/cosmicjs/ai-health-dashboard)

1. Connect your GitHub repository
2. Add environment variables in Vercel dashboard
3. Deploy automatically on git push

### Deploy on Netlify

1. Connect your repository to Netlify
2. Set build command: `bun run build`
3. Set publish directory: `.next`
4. Add environment variables in Netlify dashboard

Remember to set up your environment variables in your hosting platform's dashboard for production deployment.

<!-- README_END -->