import { createBucketClient } from '@cosmicjs/sdk';

export const cosmic = createBucketClient({
  bucketSlug: process.env.COSMIC_BUCKET_SLUG as string,
  readKey: process.env.COSMIC_READ_KEY as string,
  writeKey: process.env.COSMIC_WRITE_KEY as string,
});

// Simple error helper for Cosmic SDK
function hasStatus(error: unknown): error is { status: number } {
  return typeof error === 'object' && error !== null && 'status' in error;
}

// Health Topics
export async function getHealthTopics() {
  try {
    const response = await cosmic.objects
      .find({ type: 'health-topics' })
      .props(['id', 'title', 'slug', 'metadata', 'created_at'])
      .depth(1);
    
    return response.objects;
  } catch (error) {
    if (hasStatus(error) && error.status === 404) {
      return [];
    }
    throw new Error('Failed to fetch health topics');
  }
}

// Vaccination Schedules
export async function getVaccinationSchedules() {
  try {
    const response = await cosmic.objects
      .find({ type: 'vaccination-schedules' })
      .props(['id', 'title', 'slug', 'metadata', 'created_at'])
      .depth(1);
    
    return response.objects;
  } catch (error) {
    if (hasStatus(error) && error.status === 404) {
      return [];
    }
    throw new Error('Failed to fetch vaccination schedules');
  }
}

// Health Alerts
export async function getHealthAlerts() {
  try {
    const response = await cosmic.objects
      .find({ type: 'health-alerts' })
      .props(['id', 'title', 'slug', 'metadata', 'created_at'])
      .depth(1);
    
    return response.objects;
  } catch (error) {
    if (hasStatus(error) && error.status === 404) {
      return [];
    }
    throw new Error('Failed to fetch health alerts');
  }
}

// FAQ Content
export async function getFAQContent() {
  try {
    const response = await cosmic.objects
      .find({ type: 'faq-content' })
      .props(['id', 'title', 'slug', 'metadata', 'created_at'])
      .depth(1);
    
    return response.objects;
  } catch (error) {
    if (hasStatus(error) && error.status === 404) {
      return [];
    }
    throw new Error('Failed to fetch FAQ content');
  }
}

// Languages
export async function getLanguages() {
  try {
    const response = await cosmic.objects
      .find({ type: 'languages' })
      .props(['id', 'title', 'slug', 'metadata', 'created_at'])
      .depth(1);
    
    return response.objects;
  } catch (error) {
    if (hasStatus(error) && error.status === 404) {
      return [];
    }
    throw new Error('Failed to fetch languages');
  }
}

// Create Health Alert
export async function createHealthAlert(data: any) {
  try {
    const response = await cosmic.objects.insertOne({
      type: 'health-alerts',
      title: data.title_en,
      metadata: {
        title_en: data.title_en,
        title_hi: data.title_hi || '',
        alert_type: data.alert_type,
        severity: data.severity,
        message_en: data.message_en,
        message_hi: data.message_hi || '',
        affected_areas: data.affected_areas,
        action_required_en: data.action_required_en,
        action_required_hi: data.action_required_hi || '',
        valid_until: data.valid_until
      }
    });
    
    return response.object;
  } catch (error) {
    console.error('Error creating health alert:', error);
    throw new Error('Failed to create health alert');
  }
}

// Update Health Alert
export async function updateHealthAlert(id: string, data: any) {
  try {
    const response = await cosmic.objects.updateOne(id, {
      metadata: {
        title_en: data.title_en,
        title_hi: data.title_hi,
        alert_type: data.alert_type,
        severity: data.severity,
        message_en: data.message_en,
        message_hi: data.message_hi,
        affected_areas: data.affected_areas,
        action_required_en: data.action_required_en,
        action_required_hi: data.action_required_hi,
        valid_until: data.valid_until
      }
    });
    
    return response.object;
  } catch (error) {
    console.error('Error updating health alert:', error);
    throw new Error('Failed to update health alert');
  }
}

// Delete Health Alert
export async function deleteHealthAlert(id: string) {
  try {
    await cosmic.objects.deleteOne(id);
    return true;
  } catch (error) {
    console.error('Error deleting health alert:', error);
    throw new Error('Failed to delete health alert');
  }
}