import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  INSTAGRAM_USER: '@feedflow:instagram_user',
  INSTAGRAM_COOKIE: '@feedflow:instagram_cookie',
  CONNECTION_STATUS: '@feedflow:connection_status',
  BOOSTED_TAGS: '@feedflow:boosted_tags',
  MUTED_TAGS: '@feedflow:muted_tags',
  AUTOMATION_SPEED: '@feedflow:automation_speed',
  RELEVANCE_INDEX: '@feedflow:relevance_index',
  COMPLETED_ACTIONS: '@feedflow:completed_actions',
  SECONDS_SAVED: '@feedflow:seconds_saved',
  LOGS: '@feedflow:logs',
  HAS_ONBOARDED: '@feedflow:has_onboarded',
  SYNC_INTERVAL: '@feedflow:sync_interval',
  BASELINE_RELEVANCE: '@feedflow:baseline_relevance',
  NOTIFICATIONS: '@feedflow:notifications',
  POST_SCORES: '@feedflow:post_scores',
  INGESTION_COUNTS: '@feedflow:ingestion_counts',
  WEEKDAY_SCORES: '@feedflow:weekday_scores',
  GEMINI_API_KEY: '@feedflow:gemini_api_key',
  CUSTOM_RULES: '@feedflow:custom_rules',
  AI_DIAGNOSTIC_REPORT: '@feedflow:ai_diagnostic_report',
  HISTORICAL_INDEX_SERIES: '@feedflow:historical_index_series',
  CUSTOM_TOPICS: '@feedflow:custom_topics',
};

export const storage = {
  async save(key, value) {
    try {
      const jsonValue = JSON.stringify(value);
      await AsyncStorage.setItem(key, jsonValue);
    } catch (e) {
      console.error(`Error saving key ${key}:`, e);
    }
  },

  async load(key, defaultValue = null) {
    try {
      const jsonValue = await AsyncStorage.getItem(key);
      return jsonValue != null ? JSON.parse(jsonValue) : defaultValue;
    } catch (e) {
      console.error(`Error loading key ${key}:`, e);
      return defaultValue;
    }
  },

  async clear() {
    try {
      await AsyncStorage.clear();
    } catch (e) {
      console.error('Error clearing storage:', e);
    }
  },
  
  KEYS,
};
