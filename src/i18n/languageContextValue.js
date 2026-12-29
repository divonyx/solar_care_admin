import { createContext, useContext } from 'react';
import { translations } from './translations';

export const getNestedValue = (obj, path) => {
  if (!obj || !path) return undefined;
  return path.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), obj);
};

export const LanguageContext = createContext({
  lang: 'en',
  setLanguage: () => { },
  t: (key, fallback) => getNestedValue(translations.en, key) ?? fallback ?? key,
});

export const useTranslation = () => useContext(LanguageContext);