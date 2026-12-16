// Screenshots for the user guide. Used by scripts/capture-app.cjs.
//
// page   sidebar item to open
// steps  optional actions first: { click: 'text' } or { type: 'text', into: 'field' }
// marks  controls to highlight, numbered in this order. `side: 'right'` puts the number on the
//        right of the box (default: left, or right when the box touches the left edge).
// `find` matches visible text,
//        aria-label or placeholder ("=" for an exact match, "css:" for a selector).
// Orchestration, Resources and Settings are not captured: they need a running engine.
// The chat + menu is not captured either: without an engine it shows demo-only items.

module.exports = [
  {
    name: 'chat-agent-task',
    page: 'Chat',
    alt: 'Orqis Studio running an agent task: a five-step plan with each step assigned to an agent and model',
    marks: [
      { find: 'css:nav', label: 'Sidebar: every page of the app' },
      { find: 'Execution Plan', label: 'The plan, with each step, its agent and its model' },
      { find: '=Mode', label: 'Mode: Chat, Agents or Image' },
      { find: '=Model', label: 'Model: Auto picks one for each message', side: 'right' },
      { find: '=Stop', label: 'Stop the task at any time' },
    ],
  },
  {
    name: 'chat-modes',
    page: 'Chat',
    steps: [
      { click: 'New chat', wait: 700 },
      { click: 'css:button[aria-label="Mode"]', wait: 500, expect: 'css:[role=menu]' },
    ],
    alt: 'A new chat with the Mode menu open, showing Chat, Agents and Image',
    marks: [
      { find: 'Talk to your local models', within: 'css:[role=menu]', label: 'Chat: ask questions and talk things through' },
      { find: 'Plan and run a multi-step task', within: 'css:[role=menu]', label: 'Agents: hand over a task with several steps' },
      { find: 'css:button[aria-label="Mode"]', label: 'The Mode button opens this menu', side: 'left' },
    ],
    after: [{ key: 'Escape' }],
  },
  {
    name: 'assistant',
    page: 'Assistant',
    hide: ['Connect the local engine to use your assistant.'],
    alt: 'The Assistant page with Start listening, a text box and Voice & memory',
    marks: [
      { find: '=Start listening', label: 'Start listening, then say "Hey Orquis"' },
      { find: 'Message your assistant', label: 'Or type a request' },
      { find: '=Voice & memory', label: 'Voice, microphone, wake phrase and memory settings' },
      { find: '=New conversation', label: 'Start a fresh conversation' },
    ],
  },
  {
    name: 'assistant-browser',
    page: 'Assistant',
    hide: ['Connect the local engine to use your assistant.'],
    steps: [{ scroll: '=Your browser', wait: 400 }],
    alt: 'The Assistant page sections for connecting your browser and working across your desktop',
    marks: [
      { find: '=Your browser', label: 'Connect Chrome or Edge' },
      { find: '=Open extension folder', label: 'Open the extension folder to load it' },
      { find: '=Connect browser', label: 'Get a pairing code' },
      { find: '=Across your desktop', label: 'Windows apps the assistant can use' },
    ],
  },
  {
    name: 'projects',
    page: 'Projects',
    alt: 'The Projects page with a project folder, instructions and remembered facts',
    marks: [
      { find: '=New project', label: 'Create a project' },
      { find: '=Open in Workspace', label: 'Start a chat or task in this project' },
      { find: 'Project instructions', label: 'Instructions every agent in the project follows' },
      { find: 'Persistent memory', label: 'Facts Orqis remembers across conversations' },
    ],
  },
  {
    name: 'history',
    page: 'History',
    alt: 'The History page listing past chats and agent tasks, with an execution log',
    marks: [
      { find: 'Search history', label: 'Search past chats and tasks' },
      { find: '=Tasks', label: 'Filter: all, tasks or chats' },
      { find: 'Execution log', label: 'What happened, step by step' },
      { find: '=Export', label: 'Export a conversation' },
    ],
  },
  {
    name: 'models',
    page: 'Models',
    alt: 'The Models page listing downloaded models with their memory use and speed',
    marks: [
      { find: '=Discover', label: 'Find and download models' },
      { find: '=Import GGUF', label: 'Add a model file you already have' },
      { find: '=Load', label: 'Load a model now, or let Orqis load it on demand' },
      { find: '=Configure', label: 'Change how a model runs' },
    ],
  },
  {
    name: 'agents',
    page: 'Agents',
    alt: 'The Agents page listing the planner, executor and reviewer agents',
    marks: [
      { find: '=Create agent', label: 'Create your own agent' },
      { find: 'Automatic agent selection', label: 'Let the planner pick agents for each step' },
      { find: '=Configure', label: "Change an agent's model, tools and instructions" },
    ],
  },
  {
    name: 'tools',
    page: 'Tools',
    alt: 'The Tools & permissions page with Allow, Ask and Deny for each tool',
    marks: [
      { find: '=Tool permissions', label: 'What agents may do' },
      { find: '=Ask', label: 'Allow, Ask or Deny each tool' },
      { find: 'Snapshot before writes', label: 'Keep a copy of files before they change' },
      { find: 'Read only Read & write', label: 'Folder access: read only or read & write' },
      { find: '=Add folder', label: 'Connect a folder agents may use' },
    ],
  },
];
