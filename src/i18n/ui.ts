import type { Locale } from './routes';

export interface Ui {
  htmlLang: string;
  skip: string;
  menu: string;
  mainNav: string;
  nav: { projects: string; experience: string; research: string; education: string; awards: string };
  themeToggle: string;
  languageSwitch: { code: string; label: string; hreflang: string };
  homeLabel: string;
  contact: string;
  contactIntro: string;
  emailLabel: string;
  links: { github: string; linkedin: string; scholar: string };
  slides: string;
  publicationTypes: { journal: string; workshop: string };
  photoAlt: string;
  pdf: { title: string; close: string; open: string; credit: string };
}

export const ui: Record<Locale, Ui> = {
  fr: {
    htmlLang: 'fr-CA',
    skip: 'Aller au contenu',
    menu: 'Menu',
    mainNav: 'Navigation principale',
    nav: { projects: 'Projets', experience: 'Expérience', research: 'Recherche', education: 'Formation', awards: 'Distinctions' },
    themeToggle: 'Changer le thème clair ou sombre',
    languageSwitch: { code: 'EN', label: 'EN, read this page in English', hreflang: 'en' },
    homeLabel: 'Leonel Gamvou Tak-lai, accueil',
    contact: 'Contact',
    contactIntro: 'Pour un poste, un stage ou une collaboration de recherche.',
    emailLabel: 'Courriel',
    links: { github: 'GitHub', linkedin: 'LinkedIn', scholar: 'Google Scholar' },
    slides: 'Diapositives (PDF)',
    publicationTypes: { journal: 'Article de revue', workshop: "Communication d'atelier" },
    photoAlt: 'Portrait de Leonel Gamvou Tak-lai',
    pdf: { title: "Cycle de vie d'un système d'apprentissage automatique", close: 'Fermer', open: 'Ouvrir le PDF', credit: "Adapté de l'ISO/IEC 23053" },
  },
  en: {
    htmlLang: 'en-CA',
    skip: 'Skip to content',
    menu: 'Menu',
    mainNav: 'Main navigation',
    nav: { projects: 'Projects', experience: 'Experience', research: 'Research', education: 'Education', awards: 'Awards' },
    themeToggle: 'Switch between light and dark theme',
    languageSwitch: { code: 'FR', label: 'FR, lire cette page en français', hreflang: 'fr' },
    homeLabel: 'Leonel Gamvou Tak-lai, home',
    contact: 'Contact',
    contactIntro: 'For a position, an internship or a research collaboration.',
    emailLabel: 'Email',
    links: { github: 'GitHub', linkedin: 'LinkedIn', scholar: 'Google Scholar' },
    slides: 'Slides (PDF)',
    publicationTypes: { journal: 'Journal article', workshop: 'Workshop paper' },
    photoAlt: 'Portrait of Leonel Gamvou Tak-lai',
    pdf: { title: 'Lifecycle of a machine learning system', close: 'Close', open: 'Open the PDF', credit: 'Adapted from ISO/IEC 23053' },
  },
};
