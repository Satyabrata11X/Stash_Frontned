export const SUPPORTED_LANGUAGES = [
  { value: 'javascript', label: 'JavaScript' },
  { value: 'typescript', label: 'TypeScript' },
  { value: 'java', label: 'Java' },
  { value: 'python', label: 'Python' },
  { value: 'sql', label: 'SQL' },
  { value: 'json', label: 'JSON' },
  { value: 'html', label: 'HTML' },
  { value: 'css', label: 'CSS' },
  { value: 'shell', label: 'Bash / Shell' },
  { value: 'yaml', label: 'YAML' },
  { value: 'xml', label: 'XML' },
  { value: 'markdown', label: 'Markdown' },
  { value: 'go', label: 'Go' },
  { value: 'rust', label: 'Rust' },
  { value: 'cpp', label: 'C++' },
  { value: 'c', label: 'C' },
  { value: 'csharp', label: 'C#' },
  { value: 'php', label: 'PHP' },
  { value: 'ruby', label: 'Ruby' },
  { value: 'kotlin', label: 'Kotlin' },
  { value: 'swift', label: 'Swift' },
  { value: 'dockerfile', label: 'Dockerfile' },
  { value: 'graphql', label: 'GraphQL' },
  { value: 'plaintext', label: 'Plain Text' },
];

const LANGUAGE_ALIASES = {
  js: 'javascript',
  jsx: 'javascript',
  javascript: 'javascript',
  ts: 'typescript',
  tsx: 'typescript',
  typescript: 'typescript',
  py: 'python',
  python: 'python',
  java: 'java',
  sql: 'sql',
  postgres: 'sql',
  postgresql: 'sql',
  mysql: 'sql',
  json: 'json',
  html: 'html',
  css: 'css',
  scss: 'scss',
  bash: 'shell',
  sh: 'shell',
  zsh: 'shell',
  shell: 'shell',
  powershell: 'powershell',
  ps1: 'powershell',
  yml: 'yaml',
  yaml: 'yaml',
  xml: 'xml',
  md: 'markdown',
  markdown: 'markdown',
  go: 'go',
  golang: 'go',
  rs: 'rust',
  rust: 'rust',
  'c++': 'cpp',
  cpp: 'cpp',
  c: 'c',
  'c#': 'csharp',
  cs: 'csharp',
  csharp: 'csharp',
  php: 'php',
  rb: 'ruby',
  ruby: 'ruby',
  kt: 'kotlin',
  kotlin: 'kotlin',
  swift: 'swift',
  docker: 'dockerfile',
  dockerfile: 'dockerfile',
  graphql: 'graphql',
  gql: 'graphql',
  text: 'plaintext',
  txt: 'plaintext',
  plaintext: 'plaintext',
};

export function toMonacoLanguage(language) {
  if (!language) return 'plaintext';
  const normalized = language.trim().toLowerCase();
  return LANGUAGE_ALIASES[normalized] || normalized;
}

export function getLanguageLabel(language) {
  if (!language) return 'Plain Text';
  const normalized = language.trim().toLowerCase();
  const match = SUPPORTED_LANGUAGES.find(
    (item) => item.value === normalized || item.label.toLowerCase() === normalized
  );
  if (match) return match.label;
  return language.charAt(0).toUpperCase() + language.slice(1);
}

const LANGUAGE_BADGE_STYLES = {
  java: 'bg-orange-50 text-orange-700 border-orange-200',
  javascript: 'bg-amber-50 text-amber-800 border-amber-200',
  typescript: 'bg-blue-50 text-blue-700 border-blue-200',
  python: 'bg-sky-50 text-sky-700 border-sky-200',
  sql: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  shell: 'bg-slate-100 text-slate-700 border-slate-200',
  json: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  html: 'bg-rose-50 text-rose-700 border-rose-200',
  css: 'bg-cyan-50 text-cyan-700 border-cyan-200',
  go: 'bg-teal-50 text-teal-700 border-teal-200',
  rust: 'bg-stone-100 text-stone-700 border-stone-200',
  yaml: 'bg-violet-50 text-violet-700 border-violet-200',
  dockerfile: 'bg-sky-50 text-sky-800 border-sky-200',
};

export function getLanguageBadgeClass(language) {
  const key = toMonacoLanguage(language);
  return (
    LANGUAGE_BADGE_STYLES[key] ||
    'bg-[#CCFBF1]/60 text-[#0F766E] border-[#A7F3E9]'
  );
}
