export interface Analytics {
  provider: 'goatcounter';
  /** Code du compteur GoatCounter, par exemple "leonelgamvou" pour leonelgamvou.goatcounter.com. */
  code: string;
}

export const site: {
  name: string;
  email: string;
  location: string;
  url: string;
  links: { github: string; linkedin: string; scholar: string };
  analytics: Analytics | undefined;
} = {
  name: 'Leonel Gamvou Tak-lai',
  email: 'lioneltaklai@gmail.com',
  location: 'Chicoutimi, Québec, Canada',
  url: 'https://gamvou.github.io/leonelgamvou/',
  links: {
    github: 'https://github.com/Gamvou',
    linkedin: 'https://www.linkedin.com/in/leonel-gamvou-taklai-379b13294/',
    scholar: 'https://scholar.google.ca/citations?user=hvEP3yQAAAAJ&hl=en',
  },
  // Mesure d'audience GoatCounter, sans cookie (voir README.md). `undefined` la désactive.
  analytics: { provider: 'goatcounter', code: 'leonelgamvou' },
};
