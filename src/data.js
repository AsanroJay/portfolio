// All the site's content lives here. Edit this file to update the portfolio.

export const profile = {
  name: 'Asanro Jay Mansukhani',
  shortName: 'Asanro',
  role: 'Software engineer, game designer and NLP researcher',
  location: 'Mandaluyong, Metro Manila',
  email: 'asanro_mansukhani@dlsu.edu.ph',
  github: 'https://github.com/AsanroJay',
  linkedin: 'https://www.linkedin.com/in/asanro-jay-mansukhani-602b303a5/',
  // Optional: drop your CV into /public as resume.pdf and set this to 'resume.pdf'
  resume: null,
  photo: 'me.png', // cut-out portrait in /public
}

// The scroll-revealed statement under the hero
export const statement = `I'm a builder at heart.

A Computer Science student specializing in Software Technology with a minor in Game Design, I enjoy exploring ideas and bringing them to life through code. I'm less attached to particular languages or frameworks and more interested in what I can create with them.

Lately, I've been exploring NLP, with a focus on low-resource languages and making language technology more inclusive.`

export const experience = [
  {
    company: 'Manulife IT Delivery Center Asia',
    logo: { src: 'logos/manulife.png', shape: 'wide' },
    role: 'Full Stack Engineer Intern',
    period: 'Sep 2026 – Present',
    location: 'Makati, Philippines',
    stack: ['Java', 'Spring Boot', 'Microservices', 'Jenkins', 'Azure'],
    points: [
      'Contribute to backend development of an enterprise customer service application serving thousands of users across multiple Asian markets.',
      'Develop and maintain backend services using Java and Spring Boot within a microservices architecture.',
      'Work with Jenkins and Microsoft Azure to support CI/CD pipelines and cloud-based application deployment.',
    ],
  },
  {
    company: "Little Flower's Performing Arts Academy",
    logo: { src: 'logos/lfpaa.png', shape: 'round' },
    role: 'Freelance Web Developer',
    period: '2024 – Present',
    location: 'Remote',
    stack: ['Full stack', 'Auth', 'CMS', 'Deployment'],
    link: { label: 'Visit lfperformingarts.com', href: 'https://lfperformingarts.com' },
    points: [
      'Designed, developed, and deployed a production web application for a performing arts academy serving students, parents, and administrative staff.',
      'Implemented role-based authentication and content management features for administrative users.',
      'Built a public-facing website with contact functionality and school information to improve online accessibility.',
      'Maintain the production application through ongoing feature enhancements, bug fixes, and deployment support.',
    ],
  },
]

// `art` picks the interactive illustration in ProjectArt.jsx
// Add `link: 'https://github.com/AsanroJay/<repo>'` to show a repository link.
export const projects = [
  {
    id: 'sarcasmscope',
    art: 'annotate',
    wide: true, // gets its own large demo card, like Tadhana
    tallOnMobile: true,
    title: 'SarcasmScope',
    year: '2026',
    tagline:
      'The data platform behind our thesis: Cebuano speakers contribute, verify and annotate sarcastic Bisaya text for an LLM benchmark dataset.',
    stack: ['React', 'TypeScript', 'Node.js', 'Tailwind', 'Supabase'],
    accent: '#dfe9a0',
    live: 'https://bugalbugalab.pages.dev',
    hint: 'A working copy of the Annotate page. Nothing you enter is saved.',
    points: [
      'One app for data elicitation, translation verification, crowdsourcing and sarcasm annotation.',
      'A six-dimension annotation rubric for bugalbugal, with an English and Bisaya interface.',
      'Supabase auth and access control, drafts that survive navigation, a three-annotator cap per post, and points, streaks and a leaderboard.',
    ],
    // Posts shown in the portfolio demo. Add more { id, text } entries to let visitors annotate several.
    demoPosts: [{ id: 'b7755e8c-4bf1-4621-a95d-ecfa4face624', text: 'stress rana, naa tay mga pangandoy' }],
  },
  {
    id: 'tadhana',
    art: 'battle',
    wide: true, // gets a wider card so the combat demo has room
    title: 'Tadhana: Baraha ng Huling Babaylan',
    titleImage: 'projects/tadhana/ui/title-card.png',
    year: '2025',
    tagline: 'A roguelike deckbuilder rooted in Philippine mythology, inspired by Slay the Spire.',
    stack: ['Godot', 'GDScript'],
    accent: '#f3c969',
    hint: 'Drag a card up or click it to play. Press End Turn when you run out of mana.',
    // credit: 'Art by …',
    points: [
      'Core architecture for turn-based combat, deck management, status effects and progression.',
      'Procedurally generated maps with branching paths, shops, events and randomized encounters.',
      'Animated card hovers, drag-to-play, combat HUD and inventory screens.',
    ],
  },
  {
    id: 'distributed',
    art: 'nodes',
    title: 'Distributed IMDb Database',
    year: '2025',
    tagline: 'Three replicated nodes that survive crashes and keep their data consistent.',
    stack: ['Node.js', 'Express', 'MySQL', 'Proxmox'],
    accent: '#f5b83d',
    hint: 'Click a node to crash it and watch it recover.',
    points: [
      'Horizontal fragmentation with asynchronous replication across three nodes.',
      'ACID transactions with configurable isolation levels and a custom global lock.',
      'Write-ahead commit log replays missed updates after node failures.',
      'Deployed and stress-tested on Proxmox virtual machines.',
    ],
  },
  {
    id: 'warehouse',
    art: 'schema',
    title: 'IMDb Data Warehouse',
    year: '2025',
    tagline: 'A snowflake-schema warehouse and OLAP reports built from millions of IMDb records.',
    stack: ['PostgreSQL', 'SQL', 'ETL', 'OLAP', 'Jupyter'],
    accent: '#34d399',
    hint: 'Hover a dimension to trace its joins.',
    points: [
      'Snowflake schema modelling titles, genres, ratings and crew.',
      'SQL ETL pipeline turning raw dumps into an analytics-ready warehouse.',
      'CUBE, ROLLUP, slice, dice, pivot and drill-down reports.',
    ],
  },
  {
    id: 'critic',
    art: 'chart',
    title: 'Nintendo Critic Score Analysis',
    year: '2024',
    tagline: 'What actually moves a Metacritic score? EDA and hypothesis testing on Nintendo titles.',
    stack: ['Python', 'Pandas', 'Matplotlib', 'Jupyter'],
    accent: '#ff5a5f',
    hint: 'Click the chart to draw a new sample.',
    points: [
      'Exploratory data analysis on Metacritic data.',
      'Hypothesis testing to isolate factors that influence critic scores.',
      'Visualizations that communicate the findings.',
    ],
  },
  {
    id: 'explorer',
    art: 'grid',
    title: 'Evolution Explorer',
    year: '2023',
    tagline: 'A Pokémon-inspired overworld game with terrain-based encounters and evolutions.',
    stack: ['Java', 'Swing'],
    accent: '#4cc9f0',
    hint: 'Click a tile to walk. Tall grass hides creatures.',
    points: [
      'Matrix-based overworld with player navigation between areas.',
      'Random encounters weighted by terrain zone.',
      'Inventory and evolution system that merges duplicates into higher forms.',
    ],
  },
]

export const research = [
  {
    featured: true,
    status: 'Accepted and presented as a poster',
    title: 'Evaluating Orthographic Similarity Metrics and Hierarchical Clustering in Philippine Languages Using Character Trigrams',
    authors: 'A. J. Mansukhani and L. C. Perdon',
    venue: 'AI in Language Research International Conference (AILRIC), Cebu, August 27–28, 2026',
    // Replace this file with the full-resolution poster, keeping the same name
    poster: 'research/ailric-poster.jpg',
    summary:
      'Can spelling alone show how Philippine languages are related? We compared the character trigrams of eight languages with four similarity measures, clustered them into family trees, and checked each tree against the Ethnologue classification. Simple set-overlap measures matched it best, which points to a cheap, data-light way to map relationships between low-resource languages.',
    highlights: [
      { value: '0.5942', label: 'Closest match to the Ethnologue tree (CPCC), from Dice/Overlap with single linkage' },
      { value: '0.770', label: 'Cebuano and Hiligaynon, the most similar pair' },
      { value: '8', label: 'Philippine languages compared' },
    ],
    languages: ['Cebuano', 'Hiligaynon', 'Waray', 'Tagalog', 'Bikol', 'Kapampangan', 'Ilocano', 'Pangasinense'],
  },
  {
    status: 'Undergraduate thesis, in progress',
    title: 'Ga Bugalbugal Ka No? Benchmarking LLM Sarcasm Detection in Bisaya Online Discourse',
    authors: 'S. G. Kabiling, A. J. Mansukhani, H. Marucot and L. C. Perdon',
    venue: 'Department of Computer Studies, De La Salle University, May 2026 – Feb 2027',
    summary:
      'A benchmark for how well large language models recognise sarcasm in Bisaya social media posts, built on a dataset gathered from Cebuano speakers.',
    related: { label: 'See SarcasmScope, the app collecting the data', href: '#projects' },
  },
]

export const skills = [
  { group: 'Languages', items: ['JavaScript', 'Python', 'Java', 'C / C++', 'GDScript', 'C#'] },
  { group: 'Web', items: ['React', 'Node.js', 'Express', 'Spring Boot', 'Tailwind', 'REST APIs', 'EJS', 'Handlebars', 'Bootstrap'] },
  { group: 'Data and ML', items: ['Pandas', 'NumPy', 'scikit-learn', 'Matplotlib', 'Selenium', 'BeautifulSoup', 'Jupyter'] },
  { group: 'Databases', items: ['PostgreSQL', 'MySQL', 'MongoDB'] },
  { group: 'Games', items: ['Godot', 'Unity'] },
  { group: 'Tools', items: ['Git', 'GitHub', 'Jenkins', 'Azure', 'Figma', 'VS Code'] },
]

export const education = [
  {
    school: 'De La Salle University',
    degree: 'B.S. Computer Science, major in Software Technology, minor in Game Design',
    period: 'Expected Aug 2027',
    note: "Dean's First Honors List, Terms 1 and 3, AY 2025–2026",
  },
  {
    school: 'University of Santo Tomas',
    degree: 'Senior High School, Accountancy, Business and Management',
    period: '2019 – 2021',
    note: 'With Honors',
  },
]
