import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as Localization from 'expo-localization';

const resources = {
  en: {
    translation: {
      welcome: 'Welcome to TaskRadar',
      map: 'Map',
      feed: 'Feed',
      create: 'Create Pin',
      profile: 'Profile',
      everyday: 'Everyday Tasks',
      contractor: 'Contractor Hub',
      drop_pin: 'Drop a Pin',
      safety_notice: 'Safety Notice: Always meet in public places.',
      need: 'I Need',
      have: 'I Have',
    },
  },
  hi: {
    translation: {
      welcome: 'TaskRadar में आपका स्वागत है',
      map: 'नक्शा',
      feed: 'फ़ीड',
      create: 'पिन बनाएं',
      profile: 'प्रोफ़ाइल',
      everyday: 'दैनिक कार्य',
      contractor: 'ठेकेदार हब',
      drop_pin: 'पिन डालें',
      safety_notice: 'सुरक्षा सूचना: हमेशा सार्वजनिक स्थानों पर मिलें।',
      need: 'मुझे चाहिए',
      have: 'मेरे पास है',
    },
  },
};

i18n.use(initReactI18next).init({
  resources,
  lng: Localization.getLocales()[0]?.languageCode || 'en',
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false,
  },
});

export default i18n;
