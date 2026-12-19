# 313 Prints website

Homepage for 313 Prints, a custom printing business in Dearborn, Michigan.

A static site: one HTML page with its CSS inline, plus vanilla JavaScript, self-hosted fonts and images. There is no build step and nothing to install.

## Run it locally

Serve the folder over HTTP (opening the file directly blocks the fonts):

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Put it online with GitHub Pages

1. In the repository on GitHub, open **Settings → Pages**.
2. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
3. Choose the `main` branch and the `/ (root)` folder, then **Save**.

The site appears at `https://<your-username>.github.io/313-prints-website/` after a minute or two. The empty `.nojekyll` file tells GitHub to serve the files as they are.

## Before launch

The page marks everything the owner still has to supply with a dashed orange placeholder. Search `index.html` for `class="ph"` to find them all.

- **Contact details:** phone, email, business hours and street address.
- **About:** the real story (who runs 313 Prints, how it started, where in Dearborn it is).
- **Services:** confirm which of the six categories 313 Prints offers. Remove any it doesn't, and take the "Example category" tag off the ones it does.
- **Pictures:** every image in `assets/img/` is a concept render made for this page, not a photo of a real job. Replace them with photos of finished 313 Prints work (with each customer's permission) and update the captions and alt text.
- **Quote form:** the form doesn't send anything yet. It checks the fields and gives the visitor a summary to copy and send. To make it send, connect a form service or backend, then change the "Prepare my request" button and the note under it.

## Files

| Path | What it is |
| --- | --- |
| `index.html` | The page, with all CSS inline |
| `assets/js/site.js` | Menu, quote form, gallery viewer and scroll motion |
| `assets/js/gsap.min.js`, `ScrollTrigger.min.js`, `ScrollSmoother.min.js` | GSAP 3.15.1 animation library |
| `assets/fonts/` | Big Shoulders (headings) and Schibsted Grotesk (text), both under the SIL Open Font License (license files alongside) |
| `assets/img/` | Concept renders, in WebP |
| `docs/DESIGN.md` | Colors, type, layout, components and motion |
| `docs/PRODUCT.md` | Who the site is for and what it must and must not claim |

## Motion and accessibility

Scroll motion uses GSAP. Smooth scrolling runs only on desktop with a mouse or trackpad; phones and tablets keep normal scrolling. Visitors who turn on "reduce motion", and browsers without JavaScript, get the full page laid out with no animation.

GSAP is used under its standard no-charge license: https://gsap.com/standard-license

## Claude Code skills

`.claude/skills/` holds the Claude Code skills used on this project. They load automatically when you open the repository in Claude Code.

- **Marketing:** 27 skills from [Corey Haines' marketingskills](https://github.com/coreyhaines31/marketingskills), picked for a local business: copywriting, copy-editing, SEO, schema, social, emails, ads, competitors, offers, referrals and more.
- **Writing:** [Humanizer](https://github.com/blader/humanizer), which takes AI tells out of text.
- **Research:** [Last 30 days](https://github.com/mvanhorn/last30days-skill). Its demo images were left out. It works best with the optional API keys its README lists.
- **Anthropic:** canvas-design, theme-factory, doc-coauthoring, webapp-testing, algorithmic-art and web-artifacts-builder from [anthropics/skills](https://github.com/anthropics/skills).
- **Workflow:** all 15 skills from [Superpowers](https://github.com/obra/superpowers), without its startup hook.

Each set keeps its license: the Anthropic skills carry their own `LICENSE.txt`, and the others are in `.claude/skill-licenses/`. These are copies; to update one, copy the newer version from its repository.
