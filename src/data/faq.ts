// FAQ shown on the home page and emitted as FAQPage structured data for search engines.
// Answers are plain text so they can be reused in JSON-LD.
export const faq = [
  {
    q: 'Is Orqis free?',
    a: 'Yes. Orqis is free and open source under the Apache-2.0 license. Models you download have their own licenses, so check them before you redistribute anything.',
  },
  {
    q: 'Do my conversations leave my computer?',
    a: 'Conversations and settings are stored locally, and the Orqis engine only listens on your own machine. Downloading models, setting up runtimes and tools that use the internet do make network requests.',
  },
  {
    q: 'What do I need to run it?',
    a: 'A 64-bit Windows PC and Ollama. The default model setup targets an NVIDIA GPU, and local image generation needs a DirectX 12 GPU. Performance depends on your hardware and the models you choose.',
  },
  {
    q: 'Does it work on macOS or Linux?',
    a: 'Not yet. Orqis Studio currently runs on Windows only.',
  },
  {
    q: 'Is it safe to let agents run code?',
    a: 'You decide what agents can touch. Connect only the folders they should use, and set tools to Ask so you can review changes first. Python tools have time and output limits but are not a security sandbox: they run with your Windows account’s permissions.',
  },
  {
    q: 'How is Orqis different from OpenAI Skydive?',
    a: 'Skydive, announced in December 2026, lets ChatGPT operate a Mac by streaming the screen to OpenAI’s models. It needs a ChatGPT Pro or Business Premium plan, and Windows support is announced as coming. Orqis is free and open source and runs on Windows today, with open models on your own PC: speech, vision and planning run locally, and its audio and screenshots are not saved. It works step by step through each window’s controls and screenshots, so it is slower and less capable than Skydive, and it is an early alpha. Actions that send, save, delete or install wait for your approval.',
  },
  {
    q: 'How stable is Orqis?',
    a: 'Orqis is in early alpha. Installers are early previews built automatically from the latest source, and some areas, such as automations and integrations, are still placeholders.',
  },
  {
    q: 'How can I help?',
    a: 'Try it and report what breaks, suggest features, improve the docs or send a pull request. The contributing guide on GitHub explains how to get set up. The automated tests do not need models or a GPU.',
  },
];
