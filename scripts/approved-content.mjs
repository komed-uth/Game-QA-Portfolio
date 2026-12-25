export const capabilities = [
  ['Functional, compatibility, and regression testing', 'Experience testing games across mobile, Windows PC, and WebGL.'],
  ['Performance investigation', 'Collaborated with technical artists to identify bottlenecks on low-end devices. Portfolio examples include Android profiling with ARM Streamline and PC GPU analysis with Microsoft PIX.'],
  ['Defect investigation and reporting', 'Documented bugs in detail and worked with developers to investigate them.'],
  ['Gameplay balance testing', 'Worked with designers to test character builds and boss encounters.'],
  ['QA coordination', 'Coordinated planning, requirements analysis, and task allocation for 3–4 QA colleagues on Project Regulus.'],
  ['Internal tooling', 'Used basic JavaScript in Google Apps Script to build a Google Sheets tool for managing Jira ticket data.'],
];
export const tools = [
  ['Jira', 'Working with QA ticket information.'],
  ['Google Sheets and Google Apps Script', 'Managing ticket data and building internal workflow tools.'],
  ['Jenkins', 'Verifying frontend and backend build results, adjusting settings, and downloading builds for testing.'],
  ['ARM Streamline', 'Android performance profiling.'],
  ['Microsoft PIX', 'PC GPU capture and rendering analysis.'],
  ['Unity', 'Engine experience, including programming a university mixed-reality VR karaoke project.'],
  ['Codex', 'Able to adatp AI workflow in initial workflow'],
];

export const copy = [
  ['Professional introduction', 'I’m Komed Uthisanot, a Game QA Engineer with experience testing games across iOS, Android, Windows PC, and WebGL.'],
  ['Background', 'My game QA experience began in 2019 at Jumbojumps (True Axion Interactive), where my responsibilities as a Junior QA Engineer included functional, compatibility, performance, and regression testing. On Project Regulus, I coordinated QA planning, requirements analysis, and task allocation for 3–4 QA colleagues. I also collaborated with developers, technical artists, and designers on defect investigation, performance bottlenecks, and gameplay balance.'],
];
export const headings = [...copy.map(([title]) => title), 'Contact'];
export const profile = 'https://www.linkedin.com/in/komed-uthisanont-592388187/';

export const publishedDetails = {
  'Invictus: Lost Soul': ['Medival themed Card PVP based game', 'QA Engineer || Acting Project Coordinator', 'Contribute with QA team to do multiple test workflow such as regression test, functionality test, visual test, and network stress test. Handling customer report from publisher', 'Unity | iOS, Android'],
  'The Collectors': ['casual multiple player based mobile game  ', 'QA Engineer', 'Contribute with the team to handle multiplayer test', 'Unity | iOS, Android'],
  'MeowMoney': ['Play to earn based game in Truemoney App include various of mini-game', 'QA Engineer', 'Help team colleague to do mini-game and main page functionality including game and business logic', 'Unity, Vue.js | iOS(WebGL), Android(WebGL)'],
};

export const arrow = '↗';
export const contactLabel = 'Contact me on LinkedIn';
export const collectorStore = 'https://apps.apple.com/th/app/the-collectors/id1599452727?l=th&platform=ipad';
export const accents = ['#55DEDB', '#55DEDB', '#55DEDB'];
export const names = ['Regulus the Advent', 'Father, Son & Holy Guns', 'Vecchio Furioso', ...Object.keys(publishedDetails)];
const ids = ['regulus', 'father-son', 'vecchio-furioso', 'invictus-lost-soul', 'the-collectors', 'meowmoney'];
const stores = [
  [['App Store', 'https://apps.apple.com/th/app/regulus-the-advent/id6739992769'],
    ['Google Play', 'https://play.google.com/store/apps/details?id=com.jj.regulus.android&hl=en']],
  [], [['Steam', 'https://store.steampowered.com/app/4524580/Vecchio_Furioso/']],
  [], [['App Store', collectorStore]], [],
];
const roles = ['Champion QA Engineer', 'QA Engineer', 'Freelance QA'];
const platforms = ['Unity | iOS, Android | ARM Streamline (Performance Testing)', 'Unity | PC (Steam)',
  'Unreal | PC (Steam) | Microsoft PIX (Performance testing)'];
const cards = rows => rows.map(([title, description]) => ({ title, description }));

// Independently reviewed fields only. Arrays specify exact inventory and order.
export const expected = {
  siteContent: {
    contact: { destination: profile, platform: 'LinkedIn', name: 'Komed Uthisanont' },
    interface: { opensInNewTab: arrow, externalLinkArrow: arrow, openOriginal: 'Open original in new tab ↗', openOriginalFile: 'Open original file ↗' },
  },
  aboutMePage: { title: 'About me', sections: [
    ...['introduction', 'background'].map((id, i) => ({ id, visible: true, title: headings[i], description: copy[i][1] })),
    { id: 'contact', visible: true, title: headings[2], linkLabel: contactLabel, linkedInLabel: 'LinkedIn',
      email: { label: 'Email', value: 'komed.uth@gmail.com', destination: 'mailto:komed.uth@gmail.com' },
      phone: { label: 'Phone', value: '+66 99 967 4270', destination: 'tel:+66999674270' } },
  ] },
  skillsPage: { title: 'Skills', evidenceActionSuffix: '→', sections: [
    { id: 'capabilities', title: 'QA capabilities', visible: true, cards: cards(capabilities) },
    { id: 'tools', title: 'Tools', visible: true, cards: cards(tools) },
    { id: 'performance-testing', title: 'Performance testing', visible: true },
  ] },
  portfolioPage: { sections: ids.map(id => ({ id, projectId: id, visible: true })) },
  projects: ids.map((id, i) => ({
    id, name: names[i], accent: accents[i - 3],
    stores: stores[i].map(([label, destination]) => ({ label, destination })),
    details: ['overview', 'role', 'responsibilities', 'platforms-tools'].map((key, j) => {
      const value = i < 3 ? [undefined, roles[i], undefined, platforms[i]][j] : publishedDetails[names[i]][j];
      return { id: key, label: ['Project overview', 'My role', 'Responsibilities', i < 3 ? 'Platforms / tools' : 'Platforms'][j],
        ...(value === undefined ? {} : { value }) };
    }),
  })),
};
