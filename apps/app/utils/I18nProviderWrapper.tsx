import React, { createContext, useContext, useEffect, useState } from 'react';
import { i18n } from '@lingui/core';
import { I18nProvider } from '@lingui/react';
import { useRouter } from 'next/router';

import { messages as enMessages } from '../locales/en/messages';
import { messages as krMessages } from '../locales/kr/messages';

const LOCALES = ["en", "kr"];

i18n.load({
  en: enMessages,
  kr: krMessages,
});

i18n.activate('en');

const LocaleContext = createContext<{
  locale: string
  setLocale: (locale: string) => void
}>({ locale: 'en', setLocale: () => undefined });

export function useLocale() {
  return useContext(LocaleContext);
}

export function I18nProviderWrapper({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [locale, setLocale] = useState('en');

  useEffect(() => {
    if (!router.isReady) {
      return;
    }
    
    const urlLocale = router.query.lang as string | undefined;
    const stored = localStorage.getItem('locale');
    const activeLocale =
      (urlLocale && LOCALES.includes(urlLocale)) ? urlLocale :
      (stored && LOCALES.includes(stored)) ? stored :
      'en';

    if (locale !== activeLocale) {
      setLocale(activeLocale);
      i18n.activate(activeLocale);
    }
  }, [router.isReady, router.query.lang, locale]);

  const changeLocale = (newLocale: string) => {
    localStorage.setItem('locale', newLocale);
    setLocale(newLocale);
    i18n.activate(newLocale);

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { lang, ...restOfQuery } = router.query;
    
    const newQuery = newLocale === 'en' 
      ? restOfQuery 
      : { ...restOfQuery, lang: newLocale };

    router.push(
      {
        pathname: router.pathname,
        query: newQuery,
      },
      undefined,
      { shallow: true }
    );
  };

  return (
    <LocaleContext.Provider value={{ locale, setLocale: changeLocale }}>
      <I18nProvider i18n={i18n}>{children}</I18nProvider>
    </LocaleContext.Provider>
  );
}