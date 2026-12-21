# ivocorr

Portfolio site for [Ivan Correyero](https://ivocorr.vercel.app), a freelance motion designer and video editor based in Barcelona.

**Live site: [ivocorr.vercel.app](https://ivocorr.vercel.app)**

The site is static, but Ivan can edit all of its content (projects, videos, galleries, bio, contact details) from an admin panel, without touching code. There is no database and no backend to maintain: content lives in this repository as JSON, and every save is a commit that redeploys the site.

## Highlights

- **Scroll-driven hero.** The home video starts small under the headline and grows to full screen as you scroll. Mobile and reduced-motion visitors get a static CSS layout instead.
- **Shared-element navigation.** A project's thumbnail morphs into its main video, image or GIF when you open it, using Astro view transitions.
- **Video or image projects.** Each project leads with a video, an image or a GIF, and the grid's hover preview adapts to it.
- **Custom CMS fields.** Uploads go straight from the browser to Cloudinary. Galleries are edited as thumbnails, with multiple uploads and reordering by drag and drop or keyboard.
- **No React on the public site.** React only runs in the admin panel. Public interactions are small TypeScript scripts.
- **Light and dark themes**, following the system setting until the visitor chooses one, with no flash on load.

## Tech stack

| Area | Choice |
| --- | --- |
| Framework | [Astro 5](https://astro.build), static output |
| Styling | [Tailwind CSS 4](https://tailwindcss.com), with design tokens in CSS |
| CMS | [Keystatic](https://keystatic.com), stored in Git |
| Validation | Zod, through Astro content collections |
| Images and GIFs | [Cloudinary](https://cloudinary.com) |
| Video | [framerate.tv](https://framerate.tv) |
| Animation | [lottie-web](https://github.com/airbnb/lottie-web) for the logo and loader |
| Contact form | [Web3Forms](https://web3forms.com) |
| Hosting | [Vercel](https://vercel.com) |

## Architecture

```mermaid
flowchart LR
  editor([Editor]) --> admin["Keystatic admin<br/>/keystatic"]
  admin -- "uploads images and GIFs" --> cloudinary[(Cloudinary)]
  admin -- "commits JSON" --> repo[(GitHub repo)]
  repo -- "triggers a build" --> build["Astro build<br/>Zod validation"]
  build --> site["Static pages<br/>on Vercel"]
  visitor([Visitor]) --> site
  site -. "images and GIFs" .-> cloudinary
  site -. "video embeds" .-> framerate[framerate.tv]
  site -. "contact form" .-> web3forms[Web3Forms]
```

### Content

| Content | Location | Used for |
| --- | --- | --- |
| `home` | `src/content/home/` | Home video |
| `globalSettings` | `src/content/global-settings/` | Headline, bio, clients, contact and social links |
| `projects` | `src/content/projects/` | Project grid and detail pages |

The model is described twice on purpose: `keystatic.config.ts` defines the editing form, and `src/content.config.ts` validates collection content at build time. Invalid project or home content fails the build, so it never reaches production.

### Key decisions

**Content stores IDs, never media URLs.** A project keeps a Cloudinary `public_id` or a framerate.tv video ID, and components build the URL. Image sizes, formats and embed options can change without editing any content. The schema rejects full URLs.

```json
"mainAsset": {
  "discriminant": "image",
  "value": { "type": "gif", "publicId": "portfolio/example" }
}
```

**Git is the database.** For one editor and a small set of projects, a repository gives version history, rollback and free hosting of the content. The trade-off is that a change goes live after a build, not instantly.

**Uploads skip the Cloudinary widget.** Keystatic traps focus inside its interface, which blocked clicks in the widget's popup. The custom fields call Cloudinary's upload API directly instead, with progress, validation and errors for each file.

**One player protocol, with a way out.** The mute button talks to the framerate.tv iframe through `postMessage`. It appears only once the player answers. If the player never does, the native controls come back, so the visitor can still control the sound.

**Third parties can fail.** Images have a local fallback, and project videos that do not load are replaced by a placeholder after a timeout.

**Motion is optional.** With `prefers-reduced-motion`, the scroll effect, hover GIFs and loader animation are turned off.

## Project structure

```text
src/
├── components/          Astro components for the public site
│   └── admin/           React fields for the CMS (never imported by public pages)
├── content/             JSON content, edited through Keystatic
├── content.config.ts    Build-time validation
├── layouts/             Base layout: metadata, header, footer, theme
├── lib/                 framerate.tv player communication
├── pages/               Home, info and project detail pages
└── styles/              Design tokens and global styles
keystatic.config.ts      CMS forms
vercel.json              Long-term caching for static assets
docs/                    Setup guides and original planning documents
```

## Running it locally

You need Node.js 22.12 or later and pnpm 10.

```bash
git clone https://github.com/Markuson/ivo_corr.git
cd ivo_corr
pnpm install
cp .env.example .env
pnpm dev
```

The site runs at `http://localhost:4321` and the admin at `http://127.0.0.1:4321/keystatic`. In development, Keystatic writes to your local files instead of GitHub.

| Variable | Needed for |
| --- | --- |
| `PUBLIC_CLOUDINARY_CLOUD_NAME` | Showing images and uploading them |
| `PUBLIC_CLOUDINARY_UPLOAD_PRESET` | Uploading from the admin (unsigned preset) |
| `PUBLIC_WEB3FORMS_KEY` | Sending the contact form |
| `PUBLIC_KEYSTATIC_GITHUB_REPO` | Production only: the repository Keystatic edits |

In production, Keystatic also needs its GitHub App credentials: `KEYSTATIC_GITHUB_CLIENT_ID`, `KEYSTATIC_GITHUB_CLIENT_SECRET`, `KEYSTATIC_SECRET` and `PUBLIC_KEYSTATIC_GITHUB_APP_SLUG`. See [client access setup](docs/client-access-setup.md) for editor permissions and the contact form. The Cloudinary account is covered in [Cloudinary setup](docs/cloudinary-setup.md).

| Command | Action |
| --- | --- |
| `pnpm dev` | Start the development server |
| `pnpm build` | Validate the content and build the site |

## Planning documents

The [product requirements, architecture and UX design](docs/planning/README.md) written before development are included, in Spanish. They show the starting point; some decisions changed along the way.

## Credits

Developed by [Marc Usón](https://github.com/Markuson). All portfolio work, videos and images shown on the site belong to Ivan Correyero.
