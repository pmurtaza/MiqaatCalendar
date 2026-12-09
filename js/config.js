/* Site settings. After deployment, put each sister site's address in "url". */
window.APP = {
  name: 'Miqaat Calendar',
  key: 'mc',
  sisters: [
    { name: 'Ziyarat Planner', port: 8090, url: 'https://ziyarat-planner.pages.dev/' },
    { name: 'Imam & Duat Hierarchy', port: 8092, url: 'https://imam-duat-hierarchy.pages.dev/' }
  ]
};
