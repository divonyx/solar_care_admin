import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { getNestedValue, LanguageContext } from './languageContextValue';
import { translations } from './translations';

const STORAGE_KEY = 'solarcare_language';

const normalizeLang = (code) => {
  if (code === 'hi' || code === 'gu' || code === 'en') return code;
  return 'en';
};

const readStoredLang = () => {
  try {
    return normalizeLang(localStorage.getItem(STORAGE_KEY));
  } catch {
    return 'en';
  }
};

export const LanguageProvider = ({ children }) => {
  const adminLang = useSelector((state) => state.auth?.admin?.preferred_language);
  const [localLang, setLocalLang] = useState(readStoredLang);
  const [hasExplicitOverride, setHasExplicitOverride] = useState(false);

  const lang = hasExplicitOverride
    ? localLang
    : adminLang
      ? normalizeLang(adminLang)
      : localLang;

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLanguage = useCallback((nextCode) => {
    const normalized = normalizeLang(nextCode);
    setHasExplicitOverride(true);
    setLocalLang(normalized);
    try {
      localStorage.setItem(STORAGE_KEY, normalized);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const t = useCallback(
    (key, fallback) => {
      const value = getNestedValue(translations[lang], key);
      if (value !== undefined) return value;
      const enValue = getNestedValue(translations.en, key);
      if (enValue !== undefined) return enValue;
      return fallback ?? key;
    },
    [lang]
  );

  const contextValue = useMemo(
    () => ({ lang, setLanguage, t }),
    [lang, setLanguage, t]
  );

  return (
    <LanguageContext.Provider value={contextValue}>
      {children}
    </LanguageContext.Provider>
  );
};