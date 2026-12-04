import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { person, companies, projects, skillGroups, toolkit, education } from "./data.js";

const $ = (id) => document.getElementById(id);
const canvas = $("scene");

const EMERALD = 0x34d399;
const AMBER = 0xfbbf24;

/* ------------------------------------------------------------------ *
 * scene
 * ------------------------------------------------------------------ */

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight, false);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x09090b);
scene.fog = new THREE.FogExp2(0x09090b, 0.013);

const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 220);
camera.position.set(0, 8.8, 22).multiplyScalar(window.innerWidth >= window.innerHeight ? 1 : Math.min(1.7, 0.95 / (window.innerWidth / window.innerHeight)));

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.rotateSpeed = 0.55;
controls.zoomSpeed = 0.7;
controls.minDistance = 5;
controls.maxDistance = 48;
controls.maxPolarAngle = Math.PI * 0.86;
controls.target.set(0, 1.0, 0);
controls.autoRotate = true;
controls.autoRotateSpeed = 0.28;

const composer = new EffectComposer(renderer);
composer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
composer.setSize(window.innerWidth, window.innerHeight);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.34, 0.5, 0.55);
composer.addPass(bloom);
composer.addPass(new OutputPass());

scene.add(new THREE.AmbientLight(0xffffff, 0.4));

const key = new THREE.DirectionalLight(0xdfe9ff, 0.95);
key.position.set(6, 12, 8);
scene.add(key);

const rim = new THREE.PointLight(EMERALD, 22, 55, 2);
rim.position.set(-10, 6, -12);
scene.add(rim);

const warm = new THREE.PointLight(0xf59e0b, 10, 40, 2);
warm.position.set(9, -4, 8);
scene.add(warm);

/* ------------------------------------------------------------------ *
 * labels
 * ------------------------------------------------------------------ */

function makeLabel(text, { color = "#a1a1aa", height = 0.5, weight = 700 } = {}) {
  const font = `${weight} 40px "JetBrains Mono", ui-monospace, monospace`;
  const measure = document.createElement("canvas").getContext("2d");
  measure.font = font;
  const width = Math.ceil(measure.measureText(text).width) + 36;

  const canvas2 = document.createElement("canvas");
  canvas2.width = width;
  canvas2.height = 64;
  const ctx = canvas2.getContext("2d");
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textBaseline = "middle";
  ctx.fillText(text, 18, 34);

  const texture = new THREE.CanvasTexture(canvas2);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;

  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false, fog: false })
  );
  sprite.scale.set((width / 64) * height, height, 1);
  return sprite;
}

/* ------------------------------------------------------------------ *
 * world
 * ------------------------------------------------------------------ */

const world = new THREE.Group();
scene.add(world);

function dollyForChrome() {
  world.position.x = window.innerWidth > 1080 ? 1.15 : 0;
}
dollyForChrome();

const hitTargets = [];
const bodies = [];
const tethers = [];

function addStars() {
  const count = 1600;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const r = 34 + Math.random() * 46;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.cos(phi) * 0.55;
    positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const material = new THREE.PointsMaterial({
    color: 0x52525b,
    size: 0.32,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.75,
    depthWrite: false,
    fog: false,
  });
  scene.add(new THREE.Points(geometry, material));
}

function addFloor() {
  const grid = new THREE.GridHelper(96, 48, 0x27272a, 0x1b1b1f);
  grid.position.y = -7.4;
  grid.material.transparent = true;
  grid.material.opacity = 0.32;
  grid.material.depthWrite = false;
  scene.add(grid);
}

function buildCore() {
  const group = new THREE.Group();
  group.position.y = 1.4;

  const glowCanvas = document.createElement("canvas");
  glowCanvas.width = glowCanvas.height = 256;
  const g = glowCanvas.getContext("2d");
  const radial = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  radial.addColorStop(0, "rgba(52,211,153,0.34)");
  radial.addColorStop(0.35, "rgba(16,185,129,0.12)");
  radial.addColorStop(1, "rgba(9,9,11,0)");
  g.fillStyle = radial;
  g.fillRect(0, 0, 256, 256);
  const glowTexture = new THREE.CanvasTexture(glowCanvas);
  glowTexture.colorSpace = THREE.SRGBColorSpace;
  const glow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTexture,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
    })
  );
  glow.scale.set(9.5, 9.5, 1);
  group.add(glow);

  const shell = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.3, 1),
    new THREE.MeshBasicMaterial({ color: EMERALD, wireframe: true, transparent: true, opacity: 0.45 })
  );
  group.add(shell);

  const core = new THREE.Mesh(
    new THREE.SphereGeometry(0.94, 48, 32),
    new THREE.MeshStandardMaterial({
      color: 0x0b1411,
      emissive: 0x0e6b4f,
      emissiveIntensity: 0.8,
      roughness: 0.3,
      metalness: 0.4,
    })
  );
  group.add(core);

  const equator = new THREE.Mesh(
    new THREE.TorusGeometry(1.78, 0.007, 3, 160),
    new THREE.MeshBasicMaterial({ color: EMERALD, transparent: true, opacity: 0.55 })
  );
  equator.rotation.x = Math.PI / 2;
  group.add(equator);

  world.add(group);
  return { group, shell, core, equator };
}

function circlePoints(radius, segments = 220) {
  const points = [];
  for (let i = 0; i <= segments; i++) {
    const a = (i / segments) * Math.PI * 2;
    points.push(new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius));
  }
  return points;
}

function buildCompany(company, index) {
  const orbitGroup = new THREE.Group();
  world.add(orbitGroup);

  const group = new THREE.Group();
  group.position.set(
    Math.cos(company.angle) * company.orbit,
    0.55,
    Math.sin(company.angle) * company.orbit
  );
  orbitGroup.add(group);

  const isCurrent = company.status === "CURRENT";
  const accent = isCurrent ? EMERALD : 0x52525b;

  const ring = new THREE.LineLoop(
    new THREE.BufferGeometry().setFromPoints(circlePoints(company.orbit)),
    new THREE.LineBasicMaterial({
      color: isCurrent ? 0x2f6b58 : 0x232327,
      transparent: true,
      opacity: 0.45,
    })
  );
  orbitGroup.add(ring);

  const body = new THREE.Mesh(
    new THREE.SphereGeometry(company.size, 40, 28),
    new THREE.MeshStandardMaterial({
      color: 0x0d0d11,
      emissive: accent,
      emissiveIntensity: isCurrent ? 0.3 : 0.1,
      roughness: 0.35,
      metalness: 0.55,
    })
  );
  group.add(body);

  const wire = new THREE.Mesh(
    new THREE.SphereGeometry(company.size * 1.02, 18, 12),
    new THREE.MeshBasicMaterial({ color: accent, wireframe: true, transparent: true, opacity: 0.22 })
  );
  group.add(wire);

  const halo = new THREE.Mesh(
    new THREE.RingGeometry(company.size * 1.5, company.size * 1.56, 96),
    new THREE.MeshBasicMaterial({
      color: accent,
      transparent: true,
      opacity: isCurrent ? 0.45 : 0.2,
      side: THREE.DoubleSide,
    })
  );
  halo.rotation.x = -Math.PI / 2;
  group.add(halo);

  const label = makeLabel(`${String(index + 1).padStart(2, "0")} ${company.name.toUpperCase()}`, {
    color: isCurrent ? "#34d399" : "#d4d4d8",
    height: 0.26,
  });
  label.position.set(0, company.size + 0.72, 0);
  group.add(label);

  if (isCurrent) {
    const marker = makeLabel("CURRENT", { color: "#34d399", height: 0.26, weight: 400 });
    marker.position.set(0, company.size + 0.36, 0);
    group.add(marker);
  }

  body.userData = { kind: "company", key: company.id, group };
  wire.userData = body.userData;
  halo.userData = body.userData;
  hitTargets.push(body, wire, halo);

  bodies.push({ kind: "company", data: company, group, orbitGroup, speed: 0.05 / Math.sqrt(company.orbit) });
  return group;
}

function buildProject(project, index) {
  const group = new THREE.Group();
  const live = project.status === "LIVE";
  const accent = live ? EMERALD : 0x71717a;

  const core = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.46, 0),
    new THREE.MeshStandardMaterial({
      color: 0x0c0c10,
      emissive: accent,
      emissiveIntensity: live ? 0.4 : 0.16,
      roughness: 0.3,
      metalness: 0.6,
    })
  );
  group.add(core);

  const cage = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.66, 0),
    new THREE.MeshBasicMaterial({ color: accent, wireframe: true, transparent: true, opacity: live ? 0.5 : 0.28 })
  );
  group.add(cage);

  const label = makeLabel(project.name.toUpperCase(), {
    color: live ? "#ecfdf5" : "#e4e4e7",
    height: 0.26,
  });
  label.position.set(0, 0.86, 0);
  group.add(label);

  const status = makeLabel(project.status, {
    color: live ? "#34d399" : "#52525b",
    height: 0.19,
    weight: 400,
  });
  status.position.set(0, -0.82, 0);
  group.add(status);

  const tether = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]),
    new THREE.LineDashedMaterial({ color: 0x3a3a42, dashSize: 0.16, gapSize: 0.14, transparent: true, opacity: 0.8 })
  );
  world.add(tether);

  core.userData = { kind: "project", key: project.id, group };
  cage.userData = core.userData;
  hitTargets.push(core, cage);

  group.position.set(project.x, project.y, project.z);
  world.add(group);
  bodies.push({ kind: "project", data: project, group, tether, x: project.x, z: project.z, base: project.y, phase: index });
  return group;
}

function buildSkills(group, index) {
  const node = new THREE.Group();
  const cluster = new THREE.Group();
  cluster.position.set(Math.cos(group.angle) * group.radius, -2.9, Math.sin(group.angle) * group.radius);

  const points = [];
  group.items.forEach((_, i) => {
    const a = (i / group.items.length) * Math.PI * 2 + index;
    const r = 0.7 + (i % 3) * 0.2;
    points.push(
      new THREE.Vector3(Math.cos(a) * r, Math.sin(a * 1.7) * 0.34, Math.sin(a) * r)
    );
  });

  const geometry = new THREE.BufferGeometry().setFromPoints(points);
  const material = new THREE.PointsMaterial({
    color: 0x8b8b95,
    size: 0.2,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.95,
    depthWrite: false,
  });
  const clouds = new THREE.Points(geometry, material);
  cluster.add(clouds);

  const spokes = [];
  points.forEach((p) => {
    spokes.push(new THREE.Vector3(0, 0, 0), p.clone());
  });
  points.forEach((p, i) => {
    const next = points[(i + 1) % points.length];
    spokes.push(p.clone(), next.clone());
  });
  const lines = new THREE.LineSegments(
    new THREE.BufferGeometry().setFromPoints(spokes),
    new THREE.LineBasicMaterial({ color: 0x27272a, transparent: true, opacity: 0.55 })
  );
  cluster.add(lines);

  const anchor = new THREE.Mesh(
    new THREE.SphereGeometry(1.05, 12, 10),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  anchor.userData = { kind: "skill", key: group.id, cluster };
  cluster.add(anchor);
  hitTargets.push(anchor);

  const label = makeLabel(group.name.toUpperCase(), { color: "#b0b0b8", height: 0.3, weight: 400 });
  label.position.set(0, 1.0, 0);
  cluster.add(label);

  node.add(cluster);
  world.add(node);
  bodies.push({ kind: "skill", data: group, group: cluster, points: material, spin: 0.05 + index * 0.015 });
  return cluster;
}

function buildEducation() {
  const group = new THREE.Group();
  group.position.set(0, -5.5, 0);

  const box = new THREE.Mesh(
    new THREE.BoxGeometry(1.0, 1.0, 1.0),
    new THREE.MeshBasicMaterial({ color: 0x52525b, wireframe: true, transparent: true, opacity: 0.55 })
  );
  group.add(box);

  const label = makeLabel(education.school.toUpperCase(), { color: "#8a8a93", height: 0.26, weight: 400 });
  label.position.set(0, -0.85, 0);
  group.add(label);

  box.userData = { kind: "education", key: "edu" };
  hitTargets.push(box);

  world.add(group);
  bodies.push({ kind: "education", data: education, group });
}

/* ------------------------------------------------------------------ *
 * panel
 * ------------------------------------------------------------------ */

const panel = $("panel");

function shiftForPanel() {
  const wide = window.innerWidth > 720;
  if (!panel.classList.contains("is-open")) {
    camera.clearViewOffset();
    camera.updateProjectionMatrix();
    return;
  }
  if (!wide) {
    camera.clearViewOffset();
    camera.updateProjectionMatrix();
    return;
  }
  camera.setViewOffset(window.innerWidth, window.innerHeight, 186, 0, window.innerWidth, window.innerHeight);
  camera.updateProjectionMatrix();
}

function panelOpen({ kicker, title, meta, bullets = [], tags = [], rows = [] }) {
  $("panelKicker").textContent = kicker;
  $("panelTitle").textContent = title;
  $("panelMeta").textContent = meta;

  const body = $("panelBody");
  body.innerHTML = "";

  if (rows.length) {
    rows.forEach((row) => {
      const button = document.createElement("button");
      button.className = "row";
      button.innerHTML = `<span>${row.label}</span><span>${row.meta}</span>`;
      button.addEventListener("click", row.onClick);
      body.appendChild(button);
    });
  }

  if (bullets.length) {
    const list = document.createElement("ul");
    bullets.forEach((text) => {
      const item = document.createElement("li");
      item.textContent = text;
      list.appendChild(item);
    });
    body.appendChild(list);
  }

  const foot = $("panelFoot");
  foot.innerHTML = "";
  tags.forEach((tag) => {
    const span = document.createElement("span");
    span.className = "tag";
    span.textContent = tag;
    foot.appendChild(span);
  });
  foot.style.display = tags.length ? "flex" : "none";

  panel.classList.add("is-open");
  document.body.classList.add("panel-open");
  panel.setAttribute("aria-hidden", "false");
  shiftForPanel();
}

function panelClose() {
  if (!panel.classList.contains("is-open")) return;
  panel.classList.remove("is-open");
  document.body.classList.remove("panel-open");
  panel.setAttribute("aria-hidden", "true");
  camera.clearViewOffset();
  camera.updateProjectionMatrix();
}

/* ------------------------------------------------------------------ *
 * camera focus
 * ------------------------------------------------------------------ */

let frameScaleAtLastResize = window.innerWidth / window.innerHeight >= 1 ? 1 : Math.min(1.7, 0.95 / (window.innerWidth / window.innerHeight));

const tween = { active: false, t: 0, duration: 1.05, fromPos: new THREE.Vector3(), toPos: new THREE.Vector3(), fromTarget: new THREE.Vector3(), toTarget: new THREE.Vector3() };

function flyTo(position, target, duration = 1.05) {
  tween.fromPos.copy(camera.position);
  tween.toPos.copy(position);
  tween.fromTarget.copy(controls.target);
  tween.toTarget.copy(target);
  tween.duration = duration;
  tween.t = 0;
  tween.active = true;
  controls.autoRotate = false;
}

function focusBody(body) {
  const position = body.group.getWorldPosition(new THREE.Vector3());
  const direction = position.clone().setY(0);
  if (direction.lengthSq() < 0.01) direction.set(0, 0, 1);
  direction.normalize();
  const distance = body.kind === "company" ? 5 + body.data.size * 2 : 4.4;
  const view = position.clone().add(direction.multiplyScalar(distance)).add(new THREE.Vector3(0, 2.1, 0));
  flyTo(view, position.clone());
}

const VIEWS = {
  all: { pos: new THREE.Vector3(0, 8.8, 22), target: new THREE.Vector3(0, 1.0, 0) },
  work: { pos: new THREE.Vector3(-4.2, 7.4, 19.5), target: new THREE.Vector3(0.5, 0.4, 0) },
  projects: { pos: new THREE.Vector3(3.6, 11.6, 16.2), target: new THREE.Vector3(0.8, 4.0, 0) },
  skills: { pos: new THREE.Vector3(0, -3.2, 17.5), target: new THREE.Vector3(0.4, -2.6, 0) },
};

function openCompany(company) {
  const index = companies.indexOf(company);
  panelOpen({
    kicker: `EXPERIENCE / ${String(index + 1).padStart(2, "0")}`,
    title: company.name,
    meta: `${company.title} · ${company.period} · ${company.place}`,
    bullets: company.bullets,
    tags: [company.status, company.place.toUpperCase()],
  });
}

function openProject(project) {
  panelOpen({
    kicker: "PROJECT",
    title: project.name,
    meta: project.kind,
    bullets: [project.note, ...project.bullets],
    tags: [project.status],
  });
}

function openSkills(skill) {
  panelOpen({
    kicker: "SKILL CLUSTER",
    title: skill.name,
    meta: `${skill.items.length} CAPABILITIES`,
    bullets: skill.items,
    tags: ["CAPABILITY"],
  });
}

function openEducation() {
  panelOpen({
    kicker: "EDUCATION",
    title: education.school,
    meta: `${education.place} · ${education.period}`,
    bullets: [education.extra, "English (Professional) · Tamil (Native)"],
    tags: ["2019 — 2023"],
  });
}

function frameScale() {
  const aspect = window.innerWidth / window.innerHeight;
  return aspect >= 1 ? 1 : Math.min(1.7, 0.95 / aspect);
}

function openView(name) {
  if (name === "reset") {
    panelClose();
    flyTo(VIEWS.all.pos.clone().multiplyScalar(frameScale()), VIEWS.all.target.clone());
    controls.autoRotate = true;
    document.querySelectorAll(".chip").forEach((chip) => {
      chip.classList.remove("is-on");
      if (chip.dataset.view === "all") chip.classList.add("is-on");
    });
    return;
  }

  if (name === "all") {
    const view = { pos: VIEWS.all.pos.clone().multiplyScalar(frameScale()), target: VIEWS.all.target.clone() };
    flyTo(view.pos, view.target);
    panelOpen({
      kicker: "OVERVIEW",
      title: person.name,
      meta: person.role,
      bullets: [person.summary],
      tags: [`${companies.length} ROLES`, `${projects.length} PROJECTS`, `${skillGroups.length} CLUSTERS`],
      rows: [
        { label: "Experience", meta: "04 BODIES", onClick: () => openView("work") },
        { label: "Projects", meta: "04 BODIES", onClick: () => openView("projects") },
        { label: "Skills", meta: "03 CLUSTERS", onClick: () => openView("skills") },
      ],
    });
  } else if (name === "work") {
    const view = { pos: VIEWS.work.pos.clone().multiplyScalar(frameScale()), target: VIEWS.work.target.clone() };
    flyTo(view.pos, view.target);
    panelOpen({
      kicker: "EXPERIENCE",
      title: "Career orbit",
      meta: `${companies.length} ROLES · 2020 — NOW`,
      rows: companies.map((company) => ({
        label: company.name,
        meta: company.period.toUpperCase(),
        onClick: () => {
          focusBody(bodies.find((b) => b.kind === "company" && b.data.id === company.id));
          openCompany(company);
        },
      })),
      tags: ["PROTEKK", "KREATIVE TEK", "TOOLFE", "FREELANCE"],
    });
  } else if (name === "projects") {
    const view = { pos: VIEWS.projects.pos.clone().multiplyScalar(frameScale()), target: VIEWS.projects.target.clone() };
    flyTo(view.pos, view.target);
    panelOpen({
      kicker: "PROJECTS",
      title: "Satellite layer",
      meta: `${projects.length} BUILDS · 2026`,
      rows: projects.map((project) => ({
        label: project.name,
        meta: project.status,
        onClick: () => {
          focusBody(bodies.find((b) => b.kind === "project" && b.data.id === project.id));
          openProject(project);
        },
      })),
      tags: toolkit,
    });
  } else if (name === "skills") {
    const view = { pos: VIEWS.skills.pos.clone().multiplyScalar(frameScale()), target: VIEWS.skills.target.clone() };
    flyTo(view.pos, view.target);
    panelOpen({
      kicker: "SKILLS",
      title: "Capability clusters",
      meta: `${skillGroups.reduce((n, g) => n + g.items.length, 0)} CAPABILITIES`,
      rows: skillGroups.map((skill) => ({
        label: skill.name,
        meta: `${skill.items.length}`,
        onClick: () => openSkills(skill),
      })),
      tags: toolkit,
    });
  }

  document.querySelectorAll(".chip").forEach((chip) => {
    chip.classList.remove("is-on");
    if (chip.dataset.view === name) chip.classList.add("is-on");
  });
}

/* ------------------------------------------------------------------ *
 * picking
 * ------------------------------------------------------------------ */

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let hovered = null;

function setPointer(event) {
  const rect = canvas.getBoundingClientRect();
  pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
}

function pick() {
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(hitTargets, false);
  return hits.length ? hits[0].object.userData : null;
}

canvas.addEventListener("pointermove", (event) => {
  setPointer(event);
  const hit = pick();
  canvas.classList.toggle("is-hit", Boolean(hit));
  hovered = hit;
});

let down = null;
canvas.addEventListener("pointerdown", (event) => {
  down = { x: event.clientX, y: event.clientY };
  tween.active = false;
});

canvas.addEventListener("pointerup", (event) => {
  if (!down) return;
  const moved = Math.hypot(event.clientX - down.x, event.clientY - down.y);
  down = null;
  if (moved > 6) return;

  setPointer(event);
  const hit = pick();
  if (!hit) {
    panelClose();
    return;
  }
  if (hit.kind === "company") {
    const company = companies.find((c) => c.id === hit.key);
    focusBody(bodies.find((b) => b.kind === "company" && b.data.id === hit.key));
    openCompany(company);
  } else if (hit.kind === "project") {
    const project = projects.find((p) => p.id === hit.key);
    focusBody(bodies.find((b) => b.kind === "project" && b.data.id === hit.key));
    openProject(project);
  } else if (hit.kind === "skill") {
    const skill = skillGroups.find((s) => s.id === hit.key);
    const body = bodies.find((b) => b.kind === "skill" && b.data.id === hit.key);
    focusBody(body);
    openSkills(skill);
  } else if (hit.kind === "education") {
    const body = bodies.find((b) => b.kind === "education");
    focusBody(body);
    openEducation();
  }
});

/* ------------------------------------------------------------------ *
 * chrome
 * ------------------------------------------------------------------ */

$("brief").textContent = person.summary;
$("mail").textContent = person.email;
$("mail").href = `mailto:${person.email}`;
$("site").textContent = person.site;
$("tools").textContent = toolkit.join("  ·  ");
$("panelClose").addEventListener("click", panelClose);

document.querySelectorAll(".chip").forEach((chip) => {
  chip.addEventListener("click", () => openView(chip.dataset.view));
});

window.addEventListener("keydown", (event) => {
  if (event.key === "Escape") panelClose();
  const map = { 1: "all", 2: "work", 3: "projects", 4: "skills" };
  if (map[event.key]) openView(map[event.key]);
});

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  composer.setSize(window.innerWidth, window.innerHeight);
  const scale = frameScale();
  camera.position.multiplyScalar(frameScaleAtLastResize ? scale / frameScaleAtLastResize : 1);
  frameScaleAtLastResize = scale;
  dollyForChrome();
  shiftForPanel();
});

/* ------------------------------------------------------------------ *
 * build + loop
 * ------------------------------------------------------------------ */

const core = buildCore();
addStars();
addFloor();
companies.forEach(buildCompany);
projects.forEach(buildProject);
skillGroups.forEach(buildSkills);
buildEducation();

$("bodies").textContent = String(bodies.length);

const clock = new THREE.Clock();
let frames = 0;
let fpsTime = 0;
let firstFrame = true;

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const time = clock.elapsedTime;

  core.shell.rotation.y += dt * 0.18;
  core.shell.rotation.x += dt * 0.06;
  core.equator.rotation.z += dt * 0.12;

  bodies.forEach((body) => {
    if (body.kind === "company") {
      body.orbitGroup.rotation.y += body.speed * dt;
      body.group.rotation.y += dt * 0.22;
    } else if (body.kind === "project") {
      const y = body.base + Math.sin(time * 0.7 + body.phase) * 0.16;
      body.group.position.y = y;
      body.group.rotation.y += dt * 0.5;
      body.group.rotation.x = Math.sin(time * 0.4 + body.phase) * 0.12;

      const position = body.tether.geometry.attributes.position;
      position.setXYZ(0, 0, 1.4, 0);
      position.setXYZ(1, body.x, y, body.z);
      position.needsUpdate = true;
      body.tether.geometry.computeBoundingSphere();
      body.tether.computeLineDistances();
    } else if (body.kind === "skill") {
      body.group.rotation.y += dt * body.spin;
      body.group.position.y = -2.9 + Math.sin(time * 0.8) * 0.06;
    } else if (body.kind === "education") {
      body.group.rotation.y += dt * 0.2;
    }
  });

  if (tween.active) {
    tween.t = Math.min(1, tween.t + dt / tween.duration);
    const eased = 1 - Math.pow(1 - tween.t, 3);
    camera.position.lerpVectors(tween.fromPos, tween.toPos, eased);
    controls.target.lerpVectors(tween.fromTarget, tween.toTarget, eased);
    if (tween.t >= 1) tween.active = false;
  }

  bodies.forEach((body) => {
    if (!body.group || !body.group.scale) return;
    const isHovered = hovered && body.data && (body.data.id === hovered.key);
    const goal = isHovered ? 1.08 : 1;
    body.group.scale.lerp(new THREE.Vector3(goal, goal, goal), 0.14);
  });

  controls.update();
  composer.render();

  frames++;
  fpsTime += dt;
  if (fpsTime > 0.5) {
    $("fps").textContent = String(Math.round(frames / fpsTime));
    frames = 0;
    fpsTime = 0;
  }

  if (firstFrame) {
    firstFrame = false;
    $("boot").classList.add("is-done");
    window.__world = { scene, camera, bodies, openView };
  }
}

animate();

const start = location.hash.replace("#", "");
if (VIEWS[start]) {
  setTimeout(() => openView(start), 500);
} else if (start) {
  setTimeout(() => {
    const company = companies.find((c) => c.id === start);
    const project = projects.find((p) => p.id === start);
    const skill = skillGroups.find((g) => g.id === start);
    const body = bodies.find((b) => b.data && b.data.id === start);
    if (body) focusBody(body);
    if (company) openCompany(company);
    else if (project) openProject(project);
    else if (skill) openSkills(skill);
  }, 500);
}
