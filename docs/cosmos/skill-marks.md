# Skill panel marks

The logos identify tools used in projects. All trademarks remain with their owners. The portfolio claims no sponsorship, certification or partnership. Keep the visible text labels. The marks are decorative for screen readers.

## Local sources

- [Devicon v2.17.0](https://github.com/devicons/devicon/tree/v2.17.0/icons) supplies the original SVG variants for python, javascript, typescript, html5, css3, dart, mysql, react, flask, fastapi, flutter, git, github, npm, vitejs, vitest, pytest and playwright. These sources follow the path icons/NAME/NAME-original.svg. Bootstrap and SQLite use the flat NAME-plain.svg variants for small sizes. [MIT notice](https://github.com/devicons/devicon/blob/v2.17.0/LICENSE).
- [LobeHub icons](https://github.com/lobehub/lobe-icons/tree/c71762f85b4eb965f369de91a1063cd5cebbd623/packages/static-svg/icons) supplies openai.svg for ChatGPT, codex-color.svg and ollama.svg. [MIT notice](https://github.com/lobehub/lobe-icons/blob/c71762f85b4eb965f369de91a1063cd5cebbd623/LICENSE). Use a plain monochrome OpenAI mark with clear space and no effects, subordinate to the portfolio identity. See the [OpenAI design guidelines](https://openai.com/brand/).
- [Phaser Studio](https://www.phaser.io/download/logo) supplies the separate, unchanged [2D vector](https://cdn.phaser.io/images/logo/phaser-logo.svg) for identifying work built with Phaser. Preserve its proportions and follow the [Phaser trademark policy](https://www.phaser.io/download/trademark). The two MIT notices do not apply to Phaser artwork.
- Original line symbols represent SQL, Tkinter, CustomTkinter, AI-assisted project development, AI automation and cloud computing. The toolkit windows are illustrative, not official marks.

## Packaging

Both MIT notices are embedded in public/skills/marks.svg. Preserve them when optimizing. The sprite retains view boxes and path data, replaces the outer SVG elements with symbols, removes redundant sizing, titles and layout styles and prefixes internal IDs to prevent gradient collisions. The panel loads the sprite and eight separate Frameworks SVGs from the same origin. None includes scripts or external asset references. The seven marks extracted from the sprite keep their original paths and view boxes. Bootstrap retains its purple fill in the SVG. Each extracted Devicon file carries its own license notice. On load, the browser makes a small proportional canvas preview for every Frameworks mark, using the SVG directly until the preview is ready or when a canvas context is unavailable. Copyright licenses for the icon collections do not transfer trademark rights.
