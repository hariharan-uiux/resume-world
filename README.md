# HariHaran.D — Interactive Field

A three.js world built from HariHaran's resume. Instead of a page you scroll, the
resume is a small solar system you can fly through: the career is four orbits, the
projects are satellites above the plane, the skills are constellations below it.

Static site, no build step, no server code.

## Run it

```bash
python3 -m http.server 8099
# open http://127.0.0.1:8099
```

Three.js and the two fonts load from CDNs, so the machine needs network access.
There is no bundler and nothing to install.

## The map

![Overview](docs/overview.png)

| Body | Meaning |
| :--- | :--- |
| :--- | :--- |
| Core | The person: name, role, summary |
| Orbit rings | Employers, inner = earliest, outer = current |
| Octahedra | Featured projects; `LIVE` ones are emerald |
| Constellations | Skill clusters: product, systems, engineering + AI |
| Wire cube | Education |

## Controls

- Drag to orbit, scroll or pinch to zoom, click a body to open its panel.
- `1`–`4` switch views: all, work, projects, skills.
- `Esc` closes the panel; `Reset` returns the camera home.
- Deep links: `#work`, `#projects`, `#skills`, or a body id such as `#protekk`.

## Files

- `index.html` — the page shell, HUD and panel markup.
- `src/main.js` — scene, bodies, camera, picking, panel.
- `src/data.js` — every word on screen, taken from the resume.
- `src/style.css` — Monolith Technical Grid styling.

## Design

Monolith Technical Grid: `#09090b` ground, 1px `#27272a` hairlines, zero radius,
monospace telemetry, emerald reserved for status. The 3D layer is graphite and
wireframe; colour only marks what is live or current.

## Content source

Built from `resume_hariharan_d.pdf` (Lead UX/UI & AI Product Designer). Roles,
dates, bullets and skills are copied from it, not invented.
