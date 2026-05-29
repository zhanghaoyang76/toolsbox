# Product Lab Blog Design

## Summary

Build a personal product lab website with a technical blog as the core identity and a tools entry as one navigation destination. The site should feel like a modern product experiment space, while keeping content pages readable and practical.

The homepage is only a front door: navigation, hero copy, and homepage art. It must not list article cards, tool cards, project cards, or other content feeds outside the navigation and hero entry buttons.

## Goals

- Present a personal technical/product identity through a polished homepage.
- Publish technical articles from Markdown/MDX files stored in the repository.
- Provide a tools section with 2-3 lightweight browser-local tools.
- Provide a projects section for personal experiments and finished work.
- Keep the first version static-first, simple to deploy, and easy to extend.

## Non-Goals

- No user accounts or login.
- No admin CMS or web editor.
- No database.
- No server-side file conversion pipeline.
- No Word/PDF/PPT conversion in the first version.
- No homepage content feed for articles, tools, or projects.

## Information Architecture

Top-level navigation:

- Home
- Articles
- Tools
- Projects
- About

### Home

The homepage is a visual first impression. It contains:

- Site brand/name.
- Top navigation.
- Hero headline and short supporting copy.
- Homepage art area with a modern product-lab feeling.
- Optional primary buttons that link to Articles and Tools.

The homepage does not include article lists, tool grids, project cards, recent updates, or preview feeds.

### Articles

The articles section contains:

- Article listing page.
- Article detail pages generated from MDX.
- Metadata: title, summary, date, tags.
- Technical-writing layout with code blocks, headings, links, and optional table of contents.

Article content lives in repository files, not a CMS.

### Tools

The tools section contains a tool index and individual tool pages. First-version tools:

- Image compression: client-side image upload, quality/size controls, preview, download.
- JSON formatter: paste JSON, format, minify, validate, copy result.
- Timestamp converter: Unix timestamp to local time and local time to timestamp, copy result.

All first-version tools run in the browser. Files and input data are not uploaded to a server.

### Projects

The projects section presents personal experiments and products. The first version can use static local data with:

- Project name.
- Short description.
- Tags/tech stack.
- Link to demo, article, or repository when available.

### About

The about page contains:

- Short personal introduction.
- Technical interests.
- Social links.
- Contact method.

## Technical Design

Use Next.js with MDX.

Recommended structure:

- `app/` for routes and layouts.
- `content/articles/` for MDX articles.
- `data/projects.ts` for project metadata.
- `data/tools.ts` for tool metadata.
- `components/` for shared UI.
- `components/tools/` for tool-specific React components.
- `lib/articles.ts` for article discovery and metadata parsing.

Rendering model:

- Home, Articles list, Projects, Tools index, and About can be statically rendered.
- Individual article pages are generated from MDX content.
- Tool pages use client components only where interactivity is needed.

## Data Flow

Articles:

1. MDX files are stored in the repository.
2. Build-time article loader reads frontmatter and content.
3. Article list displays metadata.
4. Article detail renders MDX content.

Tools:

1. User opens a tool page.
2. User inputs text or selects a local file.
3. React client component processes input in the browser.
4. User copies or downloads the result.

Projects:

1. Static project metadata is imported from local data.
2. Project page renders cards from that data.

## Error Handling

Article errors:

- Invalid or missing article metadata should fail clearly during development/build.
- Empty article list should render an intentional empty state.

Tool errors:

- JSON formatter shows parse errors without clearing the original input.
- Timestamp converter handles invalid numbers and invalid dates with inline validation.
- Image compression rejects unsupported files and shows clear file-size/type feedback.

General:

- Unknown routes use the default Next.js not-found page customized to match the site.
- Client-side errors in tools should not break global navigation.

## Visual Direction

Style: modern product lab.

Homepage:

- Stronger visual art and personality.
- Clean navigation.
- No content lists outside navigation and hero buttons.
- Polished but not marketing-heavy.

Content pages:

- Quiet, readable, technical.
- Comfortable line length.
- Clear code block styling.
- Tags and metadata should be useful but restrained.

Tool pages:

- Practical, focused layouts.
- Controls should be obvious.
- Results should be easy to copy or download.

## Testing Plan

- Verify the homepage contains only navigation, hero copy, hero actions, and art.
- Verify Articles navigation leads to article list and MDX detail pages.
- Verify Tools navigation leads to the three tool pages.
- Test JSON formatter with valid JSON, invalid JSON, nested JSON, and minify action.
- Test timestamp converter with seconds, milliseconds, invalid input, and local date input.
- Test image compression with PNG/JPEG/WebP, unsupported file types, large images, and download output.
- Check responsive layouts on desktop and mobile widths.
- Run lint/build checks before delivery.

## First Implementation Scope

The first implementation should include:

- Next.js project setup.
- Site layout and navigation.
- Homepage matching the approved direction.
- Articles list and MDX article route with sample content.
- Tools index and three browser-local tools.
- Projects page using static sample data.
- About page.
- Basic responsive styling.

Deferred:

- Search.
- RSS.
- Dark mode.
- Admin editing.
- Accounts.
- Server-side document conversion.
- Tool usage analytics.
