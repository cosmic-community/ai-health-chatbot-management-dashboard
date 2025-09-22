import { clsx, type ClassValue } from "clsx";

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function formatDate(date: string) {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(new Date(date));
}

export function getSeverityColor(severity: string) {
  switch (severity.toLowerCase()) {
    case 'critical':
      return 'bg-red-100 text-red-800 border-red-200';
    case 'high':
      return 'bg-orange-100 text-orange-800 border-orange-200';
    case 'medium':
      return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    case 'low':
      return 'bg-blue-100 text-blue-800 border-blue-200';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-200';
  }
}

export function getCategoryColor(category: string) {
  switch (category.toLowerCase()) {
    case 'infectious':
      return 'bg-red-100 text-red-800';
    case 'chronic':
      return 'bg-purple-100 text-purple-800';
    case 'preventive':
      return 'bg-green-100 text-green-800';
    case 'maternal':
      return 'bg-pink-100 text-pink-800';
    case 'child':
      return 'bg-blue-100 text-blue-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
}

export function getPriorityIcon(priority: string) {
  switch (priority.toLowerCase()) {
    case 'high':
      return '🔴';
    case 'medium':
      return '🟡';
    case 'low':
      return '🟢';
    default:
      return '⚪';
  }
}

export function truncateText(text: string, maxLength: number) {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
}

export function getAlertTypeIcon(alertType: string) {
  switch (alertType.toLowerCase()) {
    case 'outbreak':
      return '🦠';
    case 'vaccination':
      return '💉';
    case 'weather':
      return '🌡️';
    case 'emergency':
      return '🚨';
    default:
      return '📢';
  }
}