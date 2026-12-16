// One place for names, links and facts used across the site.
// Facts come from the Orqis repository (README.md, docs/features.md, docs/packaging.md).

export const site = {
  name: 'Orqis',
  domain: 'orquis.org',
  url: 'https://orquis.org',
  tagline: 'Open-source local AI workspace for Windows',
  description:
    'Orqis is a free, open-source AI workspace for Windows: chat with local models, hand tasks to a team of agents, talk to a voice assistant and generate images on your own PC.',
  origin: 'Founded in Sri Lanka, open to the whole world.',
};

const founderHandle = 'AdeepaK2';
const owner = 'Orquis-agentic';

// The founder, credited in page metadata and structured data (not shown as page text),
// so search engines and link previews associate orquis.org with this GitHub profile.
export const founder = {
  handle: founderHandle,
  github: `https://github.com/${founderHandle}`,
  country: 'Sri Lanka',
};

export const repo = {
  owner,
  name: 'orqis',
  slug: `${owner}/orqis`,
  url: `https://github.com/${owner}/orqis`,
  api: `https://api.github.com/repos/${owner}/orqis`,
};

// The website's own repository. Leave it empty to hide the website repository card and "Edit this site" link.
export const websiteRepo = `${owner}/orquis-web`;

export const links = {
  repo: repo.url,
  releases: `${repo.url}/releases`,
  issues: `${repo.url}/issues`,
  newIssue: `${repo.url}/issues/new/choose`,
  pulls: `${repo.url}/pulls`,
  contributing: `${repo.url}/blob/main/CONTRIBUTING.md`,
  security: `${repo.url}/blob/main/SECURITY.md`,
  license: `${repo.url}/blob/main/LICENSE`,
  features: `${repo.url}/blob/main/docs/features.md`,
  architecture: `${repo.url}/blob/main/docs/architecture.md`,
  assistant: `${repo.url}/blob/main/docs/assistant.md`,
  packaging: `${repo.url}/blob/main/docs/packaging.md`,
  ollama: 'https://ollama.com/download',
};

// Names of the files the Windows release workflow attaches to each GitHub release.
export const installer = {
  asset: 'Orqis-Studio-Windows-x64.exe',
  checksum: 'Orqis-Studio-Windows-x64.exe.sha256',
  tagPrefix: 'windows-',
};

export const requirements = [
  { label: 'System', value: '64-bit Windows' },
  { label: 'Runtime', value: 'Ollama, installed separately' },
  { label: 'Chat models', value: 'NVIDIA GPU for the default model setup' },
  { label: 'Images', value: 'DirectX 12 GPU (ONNX Runtime with DirectML)' },
  { label: 'Disk', value: 'Several GB for models, downloaded inside the app' },
];

export const nav = [
  { href: '/#features', label: 'Features' },
  { href: '/guide', label: 'Guide' },
  { href: '/#open-source', label: 'Open source' },
  { href: '/#faq', label: 'FAQ' },
];
