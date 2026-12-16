# Launching and promoting orquis.org

A checklist for putting the site live, getting it into search results and bringing people to Orqis.

## What the site already does for SEO

- **Search snippets.** Each page has its own title, description and canonical URL. The home
  title includes the phrase people search for: "Open-source local AI workspace for Windows".
- **Structured data (JSON-LD).** Search engines are told that Orqis Studio is a free Windows app,
  that the source is on GitHub, and that the project was founded in Sri Lanka by
  [@AdeepaK2](https://github.com/AdeepaK2). The FAQ is marked up so it can appear as
  expandable answers in results.
- **Founder credit in metadata.** Your GitHub handle is in `meta author`, `rel="author"`,
  `rel="me"` and the structured data. It is not printed as page text.
  To change it, edit `founder` in `src/config.ts`.
- **Link previews.** Open Graph and Twitter cards use `public/og.png`, so links on X, LinkedIn,
  Discord, Slack, WhatsApp and Facebook show a branded card.
- **Crawling.** `sitemap-index.xml` is generated on every build and named in `robots.txt`.
- **The user guide.** Eleven pages at `/guide` answer "how do I…" questions, which people search for.
  Each has its own title and description, breadcrumbs and article structured data.
  Link to guide pages when you answer questions in forums and issues.
- **Speed and accessibility.** The site is static HTML with very little JavaScript and a self-hosted
  font. It uses semantic headings, a skip link, visible focus, a usable mobile menu, readable
  contrast in light and dark themes, and reduced motion when requested. These help rankings too.
- **Both spellings.** "Orqis" (the product) and "Orquis" (the domain) are both in the metadata,
  so a search for either finds the site.

## 1. Put the site live

1. Create the website repository on GitHub, for example `AdeepaK2/orquis-web`, and push this folder.
2. In the repository, open **Settings → Pages** and set **Source** to **GitHub Actions**.
   The next push to `main` deploys the site.
3. At your domain registrar, add these DNS records for `orquis.org`:

   | Type | Name | Value |
   |---|---|---|
   | A | `@` | `185.199.108.153` |
   | A | `@` | `185.199.109.153` |
   | A | `@` | `185.199.110.153` |
   | A | `@` | `185.199.111.153` |
   | AAAA | `@` | `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153` |
   | CNAME | `www` | `adeepak2.github.io` |

4. Back in **Settings → Pages**, enter `orquis.org` as the custom domain. When the check passes,
   turn on **Enforce HTTPS**.
5. Optional: [verify the domain](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages)
   in your GitHub account settings, so no one else can claim it for their Pages site.
6. In `src/config.ts`, set `websiteRepo` to the new repository's name. That adds a
   "Website source" link to the footer and a website card to the open-source section.

## 2. Get indexed

1. Add the site to [Google Search Console](https://search.google.com/search-console) as a
   **Domain** property and verify it with the DNS TXT record it gives you.
   Submit `https://orquis.org/sitemap-index.xml` under **Sitemaps**.
2. Do the same in [Bing Webmaster Tools](https://www.bing.com/webmasters). You can import from
   Search Console in one step. Bing also feeds DuckDuckGo, Yahoo and Ecosia.
3. Check the structured data with Google's [Rich Results Test](https://search.google.com/test/rich-results)
   and the link card with [opengraph.xyz](https://www.opengraph.xyz/).
4. Run Lighthouse in Chrome or Edge DevTools on both pages. Aim for 95 or more in every category.

## 3. Point GitHub at the site

GitHub pages rank well, so links from them help orquis.org.

- In the **Orqis** repository's **About** panel (the gear icon), set **Website** to
  `https://orquis.org`. Add a short description, for example
  *"Open-source local AI workspace for Windows: chat, agent teams, voice assistant and image generation."*
  Add topics: `local-ai`, `llm`, `ai-agents`, `multi-agent`, `ollama`, `electron`, `fastapi`,
  `voice-assistant`, `windows`, `open-source`, `sri-lanka`.
- Under **Settings → General → Social preview**, upload `public/og.png`.
- Add a line near the top of the Orqis README: `Website: [orquis.org](https://orquis.org)`,
  and link to `https://orquis.org/download` for downloads.
- On your GitHub profile ([@AdeepaK2](https://github.com/AdeepaK2)), set the website field to
  `https://orquis.org` and pin the Orqis repository.

## 4. Launch where people will care

Post when there is a downloadable installer, or a short screen recording, so people can try it
straight away. Lead with what it does, not with the technology.

| Where | Angle |
|---|---|
| Hacker News: **Show HN** | "Show HN: Orqis, an open-source local AI workspace with agent teams (Windows)" |
| Reddit: r/LocalLLaMA, r/opensource, r/selfhosted, r/Windows | Local models, privacy, agents you approve |
| Product Hunt | Prepare a gallery from screenshots and the share image |
| dev.to, Hashnode or Medium | "How I built a multi-agent desktop app with Electron and FastAPI" |
| X, LinkedIn, Mastodon | A 30-second video of an agent task with an approval step |
| AlternativeTo, Awesome lists | List it next to other local AI apps (for example "awesome-local-ai", "awesome-ollama") |
| Sri Lankan tech communities | Universities, meetups and forums: a Sri Lankan open-source project anyone can contribute to |

## 5. Keep it growing

- Label easy issues `good first issue` and `help wanted`. GitHub surfaces these to new contributors.
- Publish release notes with each installer. The site picks up new builds automatically.
- Watch **Search Console → Performance** for the searches that bring people in, and use those
  words in the page text and FAQ.
- Check **Insights → Traffic** in the Orqis repository to see which sites send visitors.
- Ask early users to star the repository. The site shows star and fork counts once there are 10 or more stars.
