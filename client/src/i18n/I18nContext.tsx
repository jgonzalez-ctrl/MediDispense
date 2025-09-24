import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { translations, Language, defaultLanguage, supportedLanguages } from './translations';

interface I18nContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
  supportedLanguages: Language[];
}

const I18nContext = createContext<I18nContextType | undefined>(undefined);

// Helper function to get nested translation value
const getNestedTranslation = (obj: any, path: string): string => {
  return path.split('.').reduce((current, key) => {
    return current && current[key] !== undefined ? current[key] : path;
  }, obj);
};

interface I18nProviderProps {
  children: ReactNode;
}

export const I18nProvider = ({ children }: I18nProviderProps) => {
  const [language, setLanguageState] = useState<Language>(() => {
    // Try to get language from localStorage first
    const savedLang = localStorage.getItem('pharmdispense-language');
    if (savedLang && supportedLanguages.includes(savedLang as Language)) {
      return savedLang as Language;
    }
    
    // Try to detect browser language
    const browserLang = navigator.language.split('-')[0];
    if (supportedLanguages.includes(browserLang as Language)) {
      return browserLang as Language;
    }
    
    return defaultLanguage;
  });

  const setLanguage = (lang: Language) => {
    if (supportedLanguages.includes(lang)) {
      setLanguageState(lang);
      localStorage.setItem('pharmdispense-language', lang);
    }
  };

  const t = (key: string): string => {
    const translation = getNestedTranslation(translations[language], key);
    
    // If translation not found in current language, fallback to English, then return key
    if (translation === key && language !== 'en') {
      const fallback = getNestedTranslation(translations.en, key);
      return fallback !== key ? fallback : key;
    }
    
    return translation;
  };

  // Update HTML lang attribute when language changes
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  return (
    <I18nContext.Provider value={{ 
      language, 
      setLanguage, 
      t, 
      supportedLanguages 
    }}>
      {children}
    </I18nContext.Provider>
  );
};

export const useTranslation = (): I18nContextType => {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error('useTranslation must be used within an I18nProvider');
  }
  return context;
};

// Convenience hook that returns just the translation function
export const useT = () => {
  const { t } = useTranslation();
  return t;
};