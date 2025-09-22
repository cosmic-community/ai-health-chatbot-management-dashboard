// Base Cosmic object interface
interface CosmicObject {
  id: string;
  slug: string;
  title: string;
  content?: string;
  metadata: Record<string, any>;
  type: string;
  created_at: string;
  modified_at: string;
}

// Health Topics
export interface HealthTopic extends CosmicObject {
  type: 'health-topics';
  metadata: {
    topic_name: string;
    category: {
      key: 'infectious' | 'chronic' | 'preventive' | 'maternal' | 'child';
      value: string;
    };
    priority: {
      key: 'high' | 'medium' | 'low';
      value: string;
    };
    symptoms_en: string;
    symptoms_hi?: string;
    prevention_en: string;
    prevention_hi?: string;
    seek_help_en: string;
    seek_help_hi?: string;
    health_image?: {
      url: string;
      imgix_url: string;
    };
  };
}

// Vaccination Schedules
export interface VaccinationSchedule extends CosmicObject {
  type: 'vaccination-schedules';
  metadata: {
    vaccine_name: string;
    age_group: string;
    schedule_en: string;
    schedule_hi?: string;
    dosage_info: string;
    side_effects_en?: string;
    side_effects_hi?: string;
    eligibility_en: string;
    eligibility_hi?: string;
    is_active: boolean;
  };
}

// Health Alerts
export interface HealthAlert extends CosmicObject {
  type: 'health-alerts';
  metadata: {
    title_en: string;
    title_hi?: string;
    alert_type: {
      key: 'outbreak' | 'vaccination' | 'weather' | 'emergency';
      value: string;
    };
    severity: {
      key: 'critical' | 'high' | 'medium' | 'low';
      value: string;
    };
    message_en: string;
    message_hi?: string;
    affected_areas: string;
    action_required_en: string;
    action_required_hi?: string;
    valid_until: string;
  };
}

// FAQ Content
export interface FAQContent extends CosmicObject {
  type: 'faq-content';
  metadata: {
    question_en: string;
    question_hi?: string;
    answer_en: string;
    answer_hi?: string;
    category: {
      key: 'general' | 'symptoms' | 'prevention' | 'vaccination' | 'emergency';
      value: string;
    };
    keywords: string;
    confidence_score?: number;
  };
}

// Languages
export interface Language extends CosmicObject {
  type: 'languages';
  metadata: {
    language_name: string;
    language_code: string;
    is_active: boolean;
    default_greeting: string;
    help_text: string;
    common_responses: {
      thank_you: string;
      goodbye: string;
      unclear: string;
      emergency: string;
    };
  };
}

// API response types
export interface CosmicResponse<T> {
  objects: T[];
  total: number;
  limit: number;
  skip: number;
}

// Dashboard statistics
export interface DashboardStats {
  totalHealthTopics: number;
  activeVaccinations: number;
  activeAlerts: number;
  totalFAQs: number;
  supportedLanguages: number;
  alertsBySeverity: {
    critical: number;
    high: number;
    medium: number;
    low: number;
  };
}

// Form data types for creating/updating content
export interface CreateHealthTopicData {
  topic_name: string;
  category: string;
  priority: string;
  symptoms_en: string;
  symptoms_hi?: string;
  prevention_en: string;
  prevention_hi?: string;
  seek_help_en: string;
  seek_help_hi?: string;
}

export interface CreateHealthAlertData {
  title_en: string;
  title_hi?: string;
  alert_type: string;
  severity: string;
  message_en: string;
  message_hi?: string;
  affected_areas: string;
  action_required_en: string;
  action_required_hi?: string;
  valid_until: string;
}

// Type guards
export function isHealthTopic(obj: CosmicObject): obj is HealthTopic {
  return obj.type === 'health-topics';
}

export function isVaccinationSchedule(obj: CosmicObject): obj is VaccinationSchedule {
  return obj.type === 'vaccination-schedules';
}

export function isHealthAlert(obj: CosmicObject): obj is HealthAlert {
  return obj.type === 'health-alerts';
}

export function isFAQContent(obj: CosmicObject): obj is FAQContent {
  return obj.type === 'faq-content';
}

export function isLanguage(obj: CosmicObject): obj is Language {
  return obj.type === 'languages';
}