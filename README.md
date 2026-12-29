# Prashant Shrestha — Portfolio

Static portfolio built with [Zola](https://www.getzola.org/). All content is driven by Markdown files and `config.toml`, allowing new projects, roles, skills, and articles to be added without editing HTML or CSS.

## Local Development

```powershell
# Start live-reloading dev server at http://127.0.0.1:1111
zola serve

# Validate links and templates
zola check

# Build static output into public/
zola build
```

## Directory Structure

```text
.
├── config.toml                       # Site metadata, nav, hero facts, skills
├── content/
│   ├── _index.md                     # Home page
│   ├── projects/                     # Project case studies (one .md per project)
│   ├── experience/                   # Work history entries (one .md per role)
│   └── writing/                      # Technical articles and notes
├── templates/                        # Tera HTML templates
├── static/
│   ├── css/style.css                 # Stylesheet (light & dark themes, marquee & animations)
│   ├── js/main.js                    # Theme switch, stack explorer, reveals, spotlights
│   ├── images/                       # Portrait, project previews, article cover & official logos/
│   │   └── logos/                    # Official SVG brand logos for the animated technical stack
│   ├── favicon.svg                   # Monogram favicon
│   └── resume.pdf                    # Downloadable resume PDF
└── .github/workflows/deploy.yml      # GitHub Pages CI/CD workflow
```

## Adding New Content

### Add a Project
Create `content/projects/<slug>.md`:

```toml
+++
title = "Project Title"
description = "Concise one-sentence summary of the system."
date = 2026-01-15
weight = 6

[taxonomies]
technologies = ["NestJS", "TypeScript", "PostgreSQL"]
tags = ["Backend", "FinTech"]

[extra]
role = "Full-Stack Developer"
domain = "FinTech"
category = "Financial Analytics"
period = "2026"
outcome = "Optional concise measurable outcome"
image = "images/project-example.webp"
image_alt = "Project Title interface preview"
image_caption = "Optional caption displayed beneath the case study hero image"
highlights = [
    "Primary architectural contribution.",
    "Key integration or performance result."
]
+++

Case study prose in Markdown...
```

Domain filter tabs and counts on the homepage update automatically from `extra.domain`.

### Add Work Experience
Create `content/experience/<slug>.md` with `weight` set to order roles (lower numbers appear first), plus `extra.company`, `extra.location`, `extra.period`, `extra.employment_type`, and `extra.highlights`.

### Add an Article
Create `content/writing/<slug>.md` with `title`, `description`, `date`, `taxonomies.tags`, `extra.category`, `extra.read_time`, `extra.image`, and `extra.image_alt`.

### Update Technical Stack or Contact Details
Edit `config.toml` under `[extra]`, `tech_stack`, and `additional_capabilities`. To add a new technology with an official logo, drop its SVG into `static/images/logos/<slug>.svg` and add one entry to `tech_stack` (marquee rows, category filters, counts, and explorer cards update automatically).

### Update Resume PDF
Replace `static/resume.pdf` (copied from your compiled `resume.pdf`).

## Replacing Image Placeholders

All visual slots ship with bespoke architectural SVG placeholders stored under `static/images/`. You can replace any placeholder with a real headshot, screenshot, or diagram (`.webp`, `.png`, `.jpg`, or `.svg`).

| Slot | Placeholder Path | Recommended Size (Aspect Ratio) | Configured In |
| :--- | :--- | :--- | :--- |
| Hero & Author Portrait | `static/images/avatar-placeholder.svg` | `600 × 720` (`5:6`) or `1000 × 1200` | `config.toml` (`extra.avatar`, `extra.avatar_alt`) |
| Tathyanka Preview | `static/images/project-tathyanka.svg` | `1280 × 800` (`16:10`) | `content/projects/tathyanka.md` |
| Dexe E-Commerce Preview | `static/images/project-dexe.svg` | `1280 × 800` (`16:10`) | `content/projects/dexe-ecommerce.md` |
| CBS Vault Preview | `static/images/project-cbs.svg` | `1280 × 800` (`16:10`) | `content/projects/cbs-vault.md` |
| IOE EPMS Preview | `static/images/project-ioe.svg` | `1280 × 800` (`16:10`) | `content/projects/ioe-epms.md` |
| Samiksha Preview | `static/images/project-samiksha.svg` | `1280 × 800` (`16:10`) | `content/projects/samiksha.md` |
| Hexagonal Architecture Cover | `static/images/writing-hexagonal.svg` | `1280 × 720` (`16:9`) | `content/writing/hexagonal-architecture-in-nestjs.md` |

### How to Swap an Image

1. **Swap via front-matter or `config.toml` (recommended for `.webp` / `.png` / `.jpg`):**
   - Place your optimized image in `static/images/` (for example `static/images/portrait.webp` or `static/images/project-tathyanka.webp`).
   - Update `extra.avatar` / `extra.avatar_alt` in `config.toml` for the portrait, or `extra.image`, `extra.image_alt`, and `extra.image_caption` in the corresponding Markdown file.
   - Note that Zola paths omit the `static/` prefix (e.g., `image = "images/project-tathyanka.webp"`).
2. **In-place SVG swap:**
   - Overwrite the existing `.svg` file directly in `static/images/` keeping the same filename and aspect ratio—no config or front-matter changes needed.

## Deployment & CI/CD

Deployment is automated via `.github/workflows/deploy.yml`:
- **Pull requests to `main`:** Runs `zola check` and `zola build` to validate templates, links, and `public/CNAME`.
- **Pushes to `main` (or manual `workflow_dispatch`):** Builds the static site with pinned Zola `0.23.6` and deploys `public/` (including `CNAME` for `www.prashant-stha.com.np`) to GitHub Pages via `actions/deploy-pages@v4`.

Ensure **Settings → Pages → Build and deployment → Source** is set to **GitHub Actions** in your repository settings.

## Previous Portfolio Archive

The original static HTML/CSS site is preserved intact in two places:
- On the dedicated `legacy-portfolio` branch (at the original pre-migration commit).
- Inside the [`legacy/`](legacy/) directory on `main`.
