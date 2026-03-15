// Settings service for managing all application settings

const SETTINGS_KEY = 'gemtalk_settings';

// Default settings
const DEFAULT_SETTINGS = {
  // Appearance
  darkMode: false,
  fontSize: 'medium',
  compactMode: false,
  showAvatars: true,
  
  // Chat Settings
  sendOnEnter: true,
  showTimestamps: true,
  autoScroll: true,
  saveHistory: true,
  enterToSend: true,
  
  // Notifications
  soundEnabled: false,
  desktopNotifications: false,
  notifyOnMessage: true,
  
  // Code & Display
  codeSyntaxHighlight: true,
  lineNumbers: true,
  wordWrap: true,
  fontSize: 14,
  
  // AI Model Settings
  maxTokens: 2048,
  temperature: 0.7,
  topP: 0.95,
  topK: 40,
  modelVersion: 'gemini-2.5-flash',
  
  // Privacy
  analyticsEnabled: true,
  saveConversations: true,
  
  // Language
  language: 'en',
  
  // Accessibility
  reduceMotion: false,
  highContrast: false,
  
  // Advanced
  autoSaveInterval: 30, // seconds
  maxHistoryItems: 100,
  theme: 'system'
};

// Load settings from localStorage
export const loadSettings = () => {
  try {
    const savedSettings = localStorage.getItem(SETTINGS_KEY);
    if (savedSettings) {
      return { ...DEFAULT_SETTINGS, ...JSON.parse(savedSettings) };
    }
    return DEFAULT_SETTINGS;
  } catch (error) {
    console.error('Error loading settings:', error);
    return DEFAULT_SETTINGS;
  }
};

// Save settings to localStorage
export const saveSettings = (settings) => {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    return true;
  } catch (error) {
    console.error('Error saving settings:', error);
    return false;
  }
};

// Reset settings to default
export const resetSettings = () => {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(DEFAULT_SETTINGS));
    return DEFAULT_SETTINGS;
  } catch (error) {
    console.error('Error resetting settings:', error);
    return DEFAULT_SETTINGS;
  }
};

// Export all settings as JSON
export const exportSettings = () => {
  const settings = loadSettings();
  const dataStr = JSON.stringify(settings, null, 2);
  const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
  
  const exportFileDefaultName = `gemtalk-settings-${new Date().toISOString().split('T')[0]}.json`;
  
  const linkElement = document.createElement('a');
  linkElement.setAttribute('href', dataUri);
  linkElement.setAttribute('download', exportFileDefaultName);
  linkElement.click();
};

// Import settings from JSON file
export const importSettings = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const settings = JSON.parse(e.target.result);
        saveSettings(settings);
        resolve(settings);
      } catch (error) {
        reject(error);
      }
    };
    reader.onerror = (error) => reject(error);
    reader.readAsText(file);
  });
};

// Get specific setting
export const getSetting = (key) => {
  const settings = loadSettings();
  return settings[key];
};

// Update specific setting
export const updateSetting = (key, value) => {
  const settings = loadSettings();
  settings[key] = value;
  saveSettings(settings);
  return settings;
};

// Apply theme based on settings
export const applyTheme = (settings) => {
  if (settings.darkMode) {
    document.body.classList.add('dark-theme');
    document.documentElement.classList.add('dark-theme');
  } else {
    document.body.classList.remove('dark-theme');
    document.documentElement.classList.remove('dark-theme');
  }
  
  // Apply high contrast if enabled
  if (settings.highContrast) {
    document.body.classList.add('high-contrast');
  } else {
    document.body.classList.remove('high-contrast');
  }
  
  // Apply reduced motion if enabled
  if (settings.reduceMotion) {
    document.body.classList.add('reduce-motion');
  } else {
    document.body.classList.remove('reduce-motion');
  }
};

// Apply font size
export const applyFontSize = (size) => {
  const root = document.documentElement;
  const fontSizeMap = {
    small: '14px',
    medium: '16px',
    large: '18px',
    'extra-large': '20px'
  };
  
  root.style.fontSize = fontSizeMap[size] || '16px';
};