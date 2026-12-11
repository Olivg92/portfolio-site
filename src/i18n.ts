// Every string the pages show, in both languages. A page reads its own
// language's entry, so a missing translation is a type error, not a blank.
// French puts a no-break space, written \u00a0, before a colon or a
// semicolon, so neither ever starts a line on its own.
export const languages = { en: 'English', fr: 'Français' } as const;
export type Lang = keyof typeof languages;

/** The four strengths of the home page, in the order it shows them. */
export type StrengthId = 'reliability' | 'automation' | 'platforms' | 'mentoring';
/** The figures of the home page's first screen. */
export type NumberId = 'servers' | 'cluster' | 'mentor' | 'clone';

type Strings = {
  title: string;
  description: string;
  skip: string;
  language: string;
  projects: string;
  contact: string;
  pages: string;
  projectsTitle: string;
  projectsLede: string;
  status: { finished: string; building: string };
  stack: string;
  here: string;
  readCode: string;
  contactText: string;
  /** The large words of the contact section. */
  talk: string;
  source: string;
  /** Read by screen readers after a link to another site. */
  newTab: string;
  builtWith: string;
  takeTour: string;
  /** The CV as a PDF: the button on the experience page, in the footer, and
   *  the shorter call of the home page (`cta`), which fits beside LinkedIn. */
  cv: { download: string; short: string; cta: string; mini: string };
  /** The film's diagram over the contact, drawn in lines: what it shows,
   *  read by screen readers (wide and upright), its caption, and its words
   *  that change with the language. */
  schema: { label: string; labelTall: string; legend: string; replicas: string; visitors: string };
  /** The job title search engines read in the structured data of the home page. */
  jobTitle: string;
  previewAlt: { home: string; tour: string; experience: string };
  home: {
    /** The plain sentence under the name. */
    pitch: string;
    linkedin: string;
    facts: { years: string; place: string; languages: string };
    /** Each figure's label, what a screen reader says instead of the figure,
     *  and the words under it. The figures themselves come from
     *  experience.ts (and the demo's from Home.astro): change both together. */
    numbers: Record<NumberId, { cap: string; spoken: string; caption: string }>;
    /** The still behind the name on the first screen, as the film « La
     *  salle » ends: what it shows, and the name of the list of tools. */
    hero: { alt: string; tools: string };
    /** The film, behind the curtain of the opening: the button that goes
     *  to it (shorter on a phone), its name, the sign that the scroll leads
     *  to it, its controls (WCAG 2.2.2), the way on past it, and what it
     *  shows, for screen readers. */
    film: {
      watch: string;
      watchShort: string;
      label: string;
      title: string;
      cue: string;
      pause: string;
      play: string;
      sound: string;
      /** The sound's button once the sound is on: what it does then. */
      soundOff: string;
      /** The button that shows the film on the whole screen. */
      full: string;
      next: string;
      about: string;
    };
    /** The first chapter's three facts: the first counts the problems of
     *  experience.ts, the two others are figures of its metrics. */
    solved: string;
    /** The flagship's three facts under its terminal: a figure each, read
     *  in the transcripts of the guided tour, and its words. */
    proof: { value: string; text: string }[];
    numbersTitle: string;
    strengths: { eyebrow: string; title: string; items: Record<StrengthId, { title: string; text: string }> };
    /** `more` is told how many problems the experience page solves, so the
     *  number never goes stale. */
    /** The career's three facts on its title card, and the words beside
     *  the current job on the timeline. */
    career: { eyebrow: string; title: string; more: (count: number) => string; facts: { value: string; text: string }[]; now: string };
  };
  experience: {
    nav: string;
    title: string;
    description: string;
    eyebrow: string;
    heading: string;
    numbers: string;
    solvedEyebrow: string;
    solvedTitle: string;
    solvedLede: string;
    problem: string;
    did: string;
    result: string;
    showDetails: string;
    hideDetails: string;
    alsoTitle: string;
    ongoing: string;
    stackTitle: string;
    atWork: string;
    inProjects: string;
    pathTitle: string;
    educationTitle: string;
    languages: string;
  };
  tour: {
    title: string;
    description: string;
    eyebrow: string;
    heading: string;
    lede: string;
    start: string;
    label: string;
    chapters: string;
    step: string;
    of: string;
    overview: string;
    scroll: string;
    previous: string;
    next: string;
    target: string;
    outroTitle: string;
    outroText: string;
    allProjects: string;
  };
};

export const ui: Record<Lang, Strings> = {
  en: {
    title: 'Olivier Guandalini · DevOps, SRE, platform engineer',
    description:
      'Olivier Guandalini, DevOps and SRE engineer: critical infrastructure at scale, and platforms built end to end, from Terraform to GitOps, SLOs and runbooks.',
    skip: 'Skip to content',
    language: 'Language',
    projects: 'Projects',
    contact: 'Contact',
    pages: 'Site pages',
    projectsTitle: 'Two projects, built end to end on my own time',
    projectsLede: 'Each one finished before the next: anyone can run it in minutes, the decisions are written down, and every change is checked.',
    status: { finished: 'Finished', building: 'In progress' },
    stack: 'Built with',
    here: 'Here',
    readCode: 'Read the code on GitHub',
    contactText: 'Write to me on LinkedIn. My code is on GitHub.',
    talk: 'Let’s talk.',
    source: 'Source of this site',
    newTab: '(opens in a new tab)',
    builtWith: 'Built with Astro, hosted on GitHub Pages',
    takeTour: 'Take the guided tour',
    cv: { download: 'Download my CV (PDF)', short: 'My CV (PDF)', cta: 'Download my CV', mini: 'My CV' },
    schema: {
      label: 'The diagram the film ends on: the code leaves the laptop, Terraform builds on AWS, Argo CD deploys 12 copies on Kubernetes, Vault keeps the secrets, the visitors come in.',
      labelTall: 'The diagram the film ends on, upright: from the code to the visitors.',
      legend: 'From code to production: everything is automated.',
      replicas: '12 copies',
      visitors: 'Visitors',
    },
    jobTitle: 'DevOps and SRE engineer',
    previewAlt: {
      home: 'Olivier Guandalini, DevOps and SRE engineer in the Paris area: the first screen of his home page, in black and white, with what he does in one sentence, his film, his CV and his tools',
      tour: 'A step of the guided tour of platform-eks-gitops: the drawing of the platform beside what make local-up printed',
      experience: 'What Olivier Guandalini runs in production, in numbers: 400+ on-prem Linux servers, a Kubernetes cluster in about 15 minutes',
    },
    home: {
      pitch: 'I keep critical services running, and turn the infrastructure behind them into code.',
      linkedin: 'Message me on LinkedIn',
      facts: {
        years: '4 years of experience',
        place: 'Paris area',
        languages: 'French · professional English',
      },
      numbers: {
        servers: { cap: 'Production', spoken: 'More than 400', caption: 'Linux servers I keep running' },
        cluster: { cap: 'Automation', spoken: 'About 15 minutes', caption: 'to create a Kubernetes cluster, as code' },
        mentor: { cap: 'Mentoring', spoken: '2', caption: 'apprentices trained up to full autonomy' },
        clone: { cap: 'Demo', spoken: '4 minutes 33 seconds', caption: 'to start my demo platform from scratch, every check green' },
      },
      hero: {
        alt: 'A still from the film « La salle »: the aisle of the server room, out of focus. On the ceiling, a line of lamps.',
        tools: 'Tools',
      },
      film: {
        watch: 'Watch the film · 1 min',
        watchShort: 'The film · 1 min',
        label: 'The film',
        title: 'In one line',
        cue: 'Scroll · the film comes next',
        pause: 'Pause the film',
        play: 'Play the film',
        sound: 'Turn the sound on',
        soundOff: 'Turn the sound off',
        full: 'Full screen',
        next: 'Continue',
        about:
          'A one-minute film in black and white. At night, at a desk: a terminal types terraform apply. In the server room, a line of light lights everything: the network, 12 servers, the vault, 12 copies of the app, the visitors. One copy fails; Kubernetes restarts it on its own. Seen from above, the room becomes a diagram, and the line underlines the name.',
      },
      solved: 'problems solved at work',
      proof: [
        { value: '28', text: 'AWS resources created by Terraform, then all destroyed' },
        { value: '14', text: 'checks of the repository on every pull request' },
        { value: '18', text: 'steps in the guided tour, from git clone to make down' },
      ],
      numbersTitle: 'In numbers',
      strengths: {
        eyebrow: 'Strengths',
        title: 'What I bring to a team',
        items: {
          reliability: {
            title: 'Reliability',
            text: 'Production stays up: monitoring written as code, alerts that warn before users do, incidents handled from the first minute to the post-mortem.',
          },
          automation: {
            title: 'Automation',
            text: 'What repeats becomes code: servers configured by Ansible, infrastructure described in Terraform, deployments through GitOps.',
          },
          platforms: {
            title: 'Kubernetes and cloud',
            text: 'Modern platforms, on-prem and in the cloud: Kubernetes with Rancher at work, AWS EKS in my own projects.',
          },
          mentoring: {
            title: 'Passing it on',
            text: 'I write the docs and train people: two apprentices brought to full autonomy, tutorials and runbooks for the team.',
          },
        },
      },
      career: {
        eyebrow: 'Career',
        title: 'Four years in production',
        more: (count) => `The full story: ${count} problems I solved at work`,
        facts: [
          { value: '4 years', text: 'of experience' },
          { value: 'Permanent', text: 'since October 2024' },
          { value: 'MSc', text: 'DevOps and Cloud, Sup de Vinci' },
        ],
        now: 'permanent since October 2024',
      },
    },
    experience: {
      nav: 'Experience',
      title: 'Experience · Olivier Guandalini',
      description:
        'Olivier Guandalini, DevOps and SRE engineer: 400+ on-prem Linux servers, Kubernetes clusters created as code, monitoring as code, an AI assistant taken to production. What I solved at work, case by case.',
      eyebrow: 'Experience · 4 years in production',
      heading: 'What I run in production',
      numbers: 'In numbers',
      solvedEyebrow: 'At work',
      solvedTitle: 'Problems solved',
      solvedLede: 'Each time: the problem, what I did, and what it changed.',
      problem: 'The problem',
      did: 'What I did',
      result: 'The result',
      showDetails: 'Show the details',
      hideDetails: 'Hide the details',
      alsoTitle: 'Also',
      ongoing: 'In progress',
      stackTitle: 'The tools, and where I use them',
      atWork: 'At work, in production',
      inProjects: 'In my projects, on my own time',
      pathTitle: 'Path',
      educationTitle: 'Education',
      languages: 'Languages',
    },
    tour: {
      title: 'platform-eks-gitops, command by command · Olivier Guandalini',
      description:
        'A guided tour of platform-eks-gitops in 18 steps, from git clone to make down: what each command does and what it printed in a real run, on k3d, then on AWS EKS.',
      eyebrow: 'Guided tour · 18 steps',
      heading: 'platform-eks-gitops, command by command',
      lede: 'Eighteen steps, from `git clone` to `make down`. As you scroll, the drawing builds itself, and each command says what it does and shows what it printed in a real run.',
      start: 'Start the tour',
      label: 'Guided tour',
      chapters: 'Chapters',
      step: 'Step',
      of: 'of',
      overview: 'Overview: the platform on AWS, every check passed',
      scroll: 'Scroll, and the platform builds itself',
      previous: 'Previous',
      next: 'Next',
      target: 'Target it runs:',
      outroTitle: 'What the tour does not show',
      outroText: 'The reasons behind each choice are written down in the repository: thirteen architecture decision records, a runbook for each alert, and what would change in production.',
      allProjects: 'All the projects',
    },
  },
  fr: {
    title: 'Olivier Guandalini · DevOps, SRE, plateforme',
    description:
      "Olivier Guandalini, ingénieur DevOps et SRE\u00a0: de l'infrastructure critique à grande échelle, et des plateformes construites de bout en bout, de Terraform au GitOps, aux SLO et aux runbooks.",
    skip: 'Aller au contenu',
    language: 'Langue',
    projects: 'Projets',
    contact: 'Contact',
    pages: 'Pages du site',
    projectsTitle: 'Deux projets, construits de bout en bout sur mon temps libre',
    projectsLede: "Chacun terminé avant le suivant\u00a0: n'importe qui peut le lancer en quelques minutes, les décisions sont écrites, et chaque changement est vérifié.",
    status: { finished: 'Terminé', building: 'En cours' },
    stack: 'Construit avec',
    here: 'Ici',
    readCode: 'Lire le code sur GitHub',
    contactText: 'Écrivez-moi sur LinkedIn. Mon code est sur GitHub.',
    talk: 'Parlons-en.',
    source: 'Code source de ce site',
    newTab: "(s'ouvre dans un nouvel onglet)",
    builtWith: 'Construit avec Astro, hébergé sur GitHub Pages',
    takeTour: 'Faire la visite guidée',
    cv: { download: 'Télécharger mon CV (PDF)', short: 'Mon CV (PDF)', cta: 'Télécharger mon CV', mini: 'Mon CV' },
    schema: {
      label: 'Le schéma sur lequel finit le film\u00a0: le code part du portable, Terraform construit sur AWS, Argo CD déploie 12 copies sur Kubernetes, Vault garde les secrets, les visiteurs arrivent.',
      labelTall: 'Le schéma sur lequel finit le film, debout\u00a0: du code aux visiteurs.',
      legend: 'Du code à la production\u00a0: tout est automatisé.',
      replicas: '12 copies',
      visitors: 'Visiteurs',
    },
    jobTitle: 'Ingénieur DevOps et SRE',
    previewAlt: {
      home: "Olivier Guandalini, ingénieur DevOps et SRE en région parisienne\u00a0: le premier écran de sa page d'accueil, en noir et blanc, avec ce qu'il fait en une phrase, son film, son CV et ses outils",
      tour: "Une étape de la visite guidée de platform-eks-gitops\u00a0: le schéma de la plateforme à côté de ce qu'a affiché make local-up",
      experience: "Ce qu'Olivier Guandalini fait tourner en production, en chiffres\u00a0: 400+ serveurs Linux on-prem, un cluster Kubernetes en 15 minutes environ",
    },
    home: {
      pitch: "Je garde des services critiques en marche, et je transforme l'infrastructure qui les porte en code.",
      linkedin: "M'écrire sur LinkedIn",
      facts: {
        years: "4 ans d'expérience",
        place: 'Région parisienne',
        languages: 'Français · anglais professionnel',
      },
      numbers: {
        servers: { cap: 'Production', spoken: 'Plus de 400', caption: 'serveurs Linux que je fais tourner' },
        // A soft hyphen, written \u00ad: in capitals, letter-spaced, the cap
        // is wider than a figure tile under 370 px, and then breaks as
        // AUTOMATI- SATION, in every browser, rather than run past the tile.
        cluster: { cap: 'Automati\u00adsation', spoken: 'Environ 15 minutes', caption: 'pour créer un cluster Kubernetes, en code' },
        mentor: { cap: 'Transmission', spoken: '2', caption: "alternants formés jusqu'à l'autonomie" },
        clone: { cap: 'Démo', spoken: '4 minutes 33 secondes', caption: 'pour lancer ma plateforme de démo depuis zéro, tout au vert' },
      },
      hero: {
        alt: "Image du film « La salle »\u00a0: l'allée de la salle des serveurs, floue. Au plafond, une ligne de lampes.",
        tools: 'Outils',
      },
      film: {
        watch: 'Voir le film · 1 min',
        watchShort: 'Le film · 1 min',
        label: 'Le film',
        title: "D'un seul trait",
        cue: 'Faire défiler · le film arrive',
        pause: 'Mettre le film en pause',
        play: 'Lire le film',
        sound: 'Activer le son',
        soundOff: 'Couper le son',
        full: 'Plein écran',
        next: 'Continuer',
        about:
          "Un film d'une minute en noir et blanc. La nuit, à un bureau\u00a0: un terminal tape terraform apply. Dans la salle des serveurs, un trait de lumière allume tout\u00a0: le réseau, 12 serveurs, le coffre, 12 copies de l'appli, les visiteurs. Une copie tombe\u00a0; Kubernetes la relance tout seul. Vu d'en haut, la salle devient un schéma, et le trait souligne le nom.",
      },
      solved: 'problèmes résolus au travail',
      proof: [
        { value: '28', text: 'ressources AWS créées par Terraform, puis toutes détruites' },
        { value: '14', text: 'contrôles du dépôt à chaque pull request' },
        { value: '18', text: 'étapes dans la visite guidée, de git clone à make down' },
      ],
      numbersTitle: 'En chiffres',
      strengths: {
        eyebrow: 'Points forts',
        title: "Ce que j'apporte à une équipe",
        items: {
          reliability: {
            title: 'Fiabilité',
            text: 'La production tient\u00a0: une supervision écrite en code, des alertes qui préviennent avant les utilisateurs, des incidents gérés de la première minute au post-mortem.',
          },
          automation: {
            title: 'Automatisation',
            text: 'Ce qui se répète devient du code\u00a0: des serveurs configurés par Ansible, une infrastructure décrite en Terraform, des déploiements en GitOps.',
          },
          platforms: {
            title: 'Kubernetes et cloud',
            text: 'Des plateformes modernes, sur site et dans le cloud\u00a0: Kubernetes avec Rancher au travail, AWS EKS dans mes projets.',
          },
          mentoring: {
            title: 'Transmission',
            text: "J'écris la doc et je forme\u00a0: deux alternants menés jusqu'à l'autonomie, des tutoriels et des runbooks pour l'équipe.",
          },
        },
      },
      career: {
        eyebrow: 'Parcours',
        title: 'Quatre ans en production',
        more: (count) => `Le détail\u00a0: les ${count} problèmes que j'ai résolus au travail`,
        facts: [
          { value: '4 ans', text: "d'expérience" },
          { value: 'CDI', text: 'depuis octobre 2024' },
          { value: 'Mastère', text: 'DevOps & Cloud, Sup de Vinci' },
        ],
        now: 'en CDI depuis octobre 2024',
      },
    },
    experience: {
      nav: 'Expérience',
      title: 'Expérience · Olivier Guandalini',
      description:
        "Olivier Guandalini, ingénieur DevOps et SRE\u00a0: 400+ serveurs Linux on-prem, des clusters Kubernetes créés en code, le monitoring en code, un assistant IA mis en production. Ce que j'ai résolu au travail, cas par cas.",
      eyebrow: 'Expérience · 4 ans en production',
      heading: 'Ce que je fais tourner en production',
      numbers: 'En chiffres',
      solvedEyebrow: 'Au travail',
      solvedTitle: 'Problèmes résolus',
      solvedLede: "Chaque fois\u00a0: le problème, ce que j'ai fait, et ce que ça a changé.",
      problem: 'Le problème',
      did: "Ce que j'ai fait",
      result: 'Le résultat',
      showDetails: 'Voir le détail',
      hideDetails: 'Masquer le détail',
      alsoTitle: 'Aussi',
      ongoing: 'En cours',
      stackTitle: 'Les outils, et où je les utilise',
      atWork: 'Au travail, en production',
      inProjects: 'Dans mes projets, sur mon temps libre',
      pathTitle: 'Parcours',
      educationTitle: 'Formation',
      languages: 'Langues',
    },
    tour: {
      title: 'platform-eks-gitops, commande par commande · Olivier Guandalini',
      description:
        "Une visite guidée de platform-eks-gitops en 18 étapes, du git clone au make down\u00a0: ce que fait chaque commande et ce qu'elle a affiché lors d'une vraie exécution, sur k3d, puis sur AWS EKS.",
      eyebrow: 'Visite guidée · 18 étapes',
      heading: 'platform-eks-gitops, commande par commande',
      lede: "Dix-huit étapes, du `git clone` au `make down`. Au fil du défilement, le schéma se construit, et chaque commande dit ce qu'elle fait et montre ce qu'elle a affiché lors d'une vraie exécution.",
      start: 'Commencer la visite',
      label: 'Visite guidée',
      chapters: 'Chapitres',
      step: 'Étape',
      of: 'sur',
      overview: "Vue d'ensemble\u00a0: la plateforme sur AWS, tous les contrôles réussis",
      scroll: 'Faites défiler, la plateforme se construit',
      previous: 'Précédent',
      next: 'Suivant',
      target: 'Cible appelée\u00a0:',
      outroTitle: 'Ce que la visite ne montre pas',
      outroText: "Les raisons de chaque choix sont écrites dans le dépôt\u00a0: treize ADR, un runbook par alerte, et ce qui changerait en production.",
      allProjects: 'Tous les projets',
    },
  },
};
