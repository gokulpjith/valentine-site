import * as THREE from 'three'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { BG_VERT, BG_FRAG } from './shaders.js'

/** Per-phase look. The scene eases toward these values when the phase changes. */
const PHASES = {
  1: { pos: [0, 0.1, -1.5], scale: 1.5, beat: 0.8, spin: 0.15, ring: 0.3, lantern: 0, gem: 0, petal: 1, bloom: 0.55, camZ: 7.5, auto: 0,
       heart: '#b3153f', glow: '#3a0412', bgA: '#12060f', bgB: '#2a1030', bgC: '#e8c566' },
  2: { pos: [0, 0.1, -1.2], scale: 1.75, beat: 1.4, spin: 0.25, ring: 0.7, lantern: 0.3, gem: 0, petal: 1.3, bloom: 0.7, camZ: 7, auto: 0,
       heart: '#d11a4a', glow: '#55061c', bgA: '#160611', bgB: '#38122f', bgC: '#ff7aa8' },
  3: { pos: [0, 0.1, -1.4], scale: 1.6, beat: 1.0, spin: 0.35, ring: 1.0, lantern: 1, gem: 0.5, petal: 1.1, bloom: 0.8, camZ: 7.4, auto: 0,
       heart: '#a8123a', glow: '#3d0a1a', bgA: '#14060f', bgB: '#2f1230', bgC: '#e8c566' },
  4: { pos: [0, 0.1, -1.6], scale: 1.5, beat: 1.2, spin: 0.5, ring: 1.6, lantern: 1, gem: 0.7, petal: 2, bloom: 0.9, camZ: 7.6, auto: 0,
       heart: '#e0245a', glow: '#5e0a26', bgA: '#180613', bgB: '#421538', bgC: '#ff9ac1' },
  5: { pos: [0, 0.2, -2.2], scale: 2.1, beat: 1.1, spin: 0.7, ring: 2.2, lantern: 1, gem: 1, petal: 2.4, bloom: 1.05, camZ: 8, auto: 1,
       heart: '#e8315f', glow: '#7a1230', bgA: '#1a0813', bgB: '#4a1a3a', bgC: '#ffd479' },
}

const NUM_KEYS = ['scale', 'beat', 'spin', 'ring', 'lantern', 'gem', 'petal', 'bloom', 'camZ']
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt))
const rand = (a, b) => a + Math.random() * (b - a)

function heartShape() {
  const pts = []
  const n = 160
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2
    const x = 16 * Math.sin(t) ** 3
    const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)
    pts.push(new THREE.Vector2(x / 16, y / 16))
  }
  return new THREE.Shape(pts)
}

function petalGeometry() {
  const s = new THREE.Shape()
  s.moveTo(0, 0)
  s.bezierCurveTo(0.25, 0.1, 0.3, 0.5, 0, 0.8)
  s.bezierCurveTo(-0.3, 0.5, -0.25, 0.1, 0, 0)
  const g = new THREE.ShapeGeometry(s, 8)
  g.scale(0.32, 0.32, 0.32)
  g.translate(0, -0.13, 0)
  return g
}

function spriteTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const ctx = c.getContext('2d')
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
  g.addColorStop(0, 'rgba(255,255,255,1)')
  g.addColorStop(0.3, 'rgba(255,255,255,0.5)')
  g.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 64, 64)
  return new THREE.CanvasTexture(c)
}

export function createScene(container, { reducedMotion = false } = {}) {
  let w = window.innerWidth
  let h = window.innerHeight
  const dpr = Math.min(window.devicePixelRatio || 1, 1.75)
  const timeScale = reducedMotion ? 0.35 : 1

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(dpr)
  renderer.setSize(w, h)
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  container.appendChild(renderer.domElement)

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(50, w / h, 0.1, 200)
  camera.position.set(0, 0, 7.5)

  // Image-based lighting for glossy reflections on the heart
  const pmrem = new THREE.PMREMGenerator(renderer)
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environment = envTex
  scene.environmentIntensity = 0.55

  scene.add(new THREE.AmbientLight('#ffd6e6', 0.25))
  const pinkLight = new THREE.PointLight('#ff6f9f', 45, 24)
  pinkLight.position.set(-3, 2.5, 4)
  const goldLight = new THREE.PointLight('#ffd479', 35, 24)
  goldLight.position.set(3.5, -1.5, 3)
  scene.add(pinkLight, goldLight)

  // ---------- Background (GLSL aurora dome) ----------
  const bgUniforms = {
    uTime: { value: 0 },
    uA: { value: new THREE.Color(PHASES[1].bgA) },
    uB: { value: new THREE.Color(PHASES[1].bgB) },
    uC: { value: new THREE.Color(PHASES[1].bgC) },
  }
  const bg = new THREE.Mesh(
    new THREE.SphereGeometry(60, 32, 32),
    new THREE.ShaderMaterial({
      uniforms: bgUniforms,
      vertexShader: BG_VERT,
      fragmentShader: BG_FRAG,
      side: THREE.BackSide,
      depthWrite: false,
    }),
  )
  bg.renderOrder = -1
  scene.add(bg)

  // ---------- Heart + rings + gem ----------
  const heartGroup = new THREE.Group()
  scene.add(heartGroup)

  const heartGeo = new THREE.ExtrudeGeometry(heartShape(), {
    depth: 0.35,
    bevelEnabled: true,
    bevelThickness: 0.2,
    bevelSize: 0.12,
    bevelSegments: 10,
    curveSegments: 1,
    steps: 1,
  })
  heartGeo.center()
  heartGeo.computeVertexNormals()
  const heartMat = new THREE.MeshPhysicalMaterial({
    color: PHASES[1].heart,
    roughness: 0.18,
    metalness: 0.05,
    clearcoat: 1,
    clearcoatRoughness: 0.1,
    sheen: 1,
    sheenColor: new THREE.Color('#ff9ab8'),
    emissive: PHASES[1].glow,
    emissiveIntensity: 0.9,
  })
  const heart = new THREE.Mesh(heartGeo, heartMat)
  heartGroup.add(heart)

  const goldMat = new THREE.MeshStandardMaterial({ color: '#e8c566', metalness: 1, roughness: 0.25, emissive: '#6b4d10', emissiveIntensity: 0.6 })
  const ringGeo = new THREE.TorusGeometry(2.3, 0.02, 16, 200)
  const orbGeo = new THREE.SphereGeometry(0.07, 16, 16)
  const spinners = []
  ;[
    { tilt: [Math.PI / 2.4, 0.2, 0], speed: 1 },
    { tilt: [Math.PI / 3, -0.9, 0.4], speed: -0.7 },
    { tilt: [0.3, 0.6, 1.1], speed: 0.5 },
  ].forEach(({ tilt, speed }, i) => {
    const tiltGroup = new THREE.Group()
    tiltGroup.rotation.set(...tilt)
    const spin = new THREE.Group()
    const ring = new THREE.Mesh(ringGeo, goldMat)
    ring.scale.setScalar(1 + i * 0.18)
    const orb = new THREE.Mesh(orbGeo, goldMat)
    orb.position.x = 2.3 * (1 + i * 0.18)
    spin.add(ring, orb)
    tiltGroup.add(spin)
    heartGroup.add(tiltGroup)
    spinners.push({ spin, speed })
  })

  const gemMat = new THREE.MeshBasicMaterial({ color: '#e8c566', wireframe: true, transparent: true, opacity: 0 })
  const gem = new THREE.Mesh(new THREE.IcosahedronGeometry(3.1, 1), gemMat)
  heartGroup.add(gem)

  // ---------- Lanterns ----------
  const lanternBodyGeo = new THREE.SphereGeometry(0.34, 24, 24)
  const lanternCapGeo = new THREE.CylinderGeometry(0.17, 0.17, 0.06, 16)
  const tasselGeo = new THREE.CylinderGeometry(0.012, 0.012, 0.35, 6)
  const lanternMat = new THREE.MeshStandardMaterial({ color: '#a3182f', emissive: '#ff3b3b', emissiveIntensity: 1.7, roughness: 0.5 })
  const lanterns = []
  const lanternGroup = new THREE.Group()
  scene.add(lanternGroup)
  for (let i = 0; i < 9; i++) {
    const g = new THREE.Group()
    const body = new THREE.Mesh(lanternBodyGeo, lanternMat)
    body.scale.set(1, 1.3, 1)
    const top = new THREE.Mesh(lanternCapGeo, goldMat)
    top.position.y = 0.44
    const bottom = new THREE.Mesh(lanternCapGeo, goldMat)
    bottom.position.y = -0.44
    const tassel = new THREE.Mesh(tasselGeo, goldMat)
    tassel.position.y = -0.64
    g.add(body, top, bottom, tassel)
    lanternGroup.add(g)
    lanterns.push({ g, a: (i / 9) * Math.PI * 2, r: rand(4.2, 6.2), y: rand(-2.6, 2.6), z: rand(-4.5, -1.5), ph: rand(0, 6.28), sp: rand(0.4, 0.9) })
  }

  // ---------- Petals (instanced) ----------
  const PETALS = reducedMotion ? 60 : 150
  const petalMat = new THREE.MeshStandardMaterial({ color: '#ffffff', side: THREE.DoubleSide, roughness: 0.6, emissive: '#7a3552', emissiveIntensity: 0.35 })
  const petalMesh = new THREE.InstancedMesh(petalGeometry(), petalMat, PETALS)
  petalMesh.frustumCulled = false
  const pinks = ['#fbcce7', '#ffd9ec', '#ffffff', '#f7a8cf', '#ffc2dd']
  const petals = []
  for (let i = 0; i < PETALS; i++) {
    petalMesh.setColorAt(i, new THREE.Color(pinks[i % pinks.length]))
    petals.push({
      x: rand(-1, 1), y: rand(-5.5, 5.5), z: rand(-3.5, 3.5),
      rx: rand(0, 6.28), ry: rand(0, 6.28), rz: rand(0, 6.28),
      sx: rand(-1.2, 1.2), sy: rand(-1.2, 1.2), sz: rand(-1.2, 1.2),
      fall: rand(0.25, 0.7), sway: rand(0.4, 1.1), ph: rand(0, 6.28), s: rand(0.7, 1.4),
    })
  }
  scene.add(petalMesh)
  let xRange = Math.max(3.2, 3.6 * (w / h) * 1.7)

  // ---------- Sparkle field ----------
  const sprite = spriteTexture()
  const SPARKS = 450
  const sparkPos = new Float32Array(SPARKS * 3)
  for (let i = 0; i < SPARKS; i++) {
    sparkPos[i * 3] = rand(-14, 14)
    sparkPos[i * 3 + 1] = rand(-8, 8)
    sparkPos[i * 3 + 2] = rand(-12, 3)
  }
  const sparkGeo = new THREE.BufferGeometry()
  sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3))
  const sparkMat = new THREE.PointsMaterial({ size: 0.12, map: sprite, color: '#ffe9b8', transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending })
  const sparks = new THREE.Points(sparkGeo, sparkMat)
  scene.add(sparks)

  // ---------- Burst particle pool ----------
  const POOL = 500
  const bPos = new Float32Array(POOL * 3)
  const bCol = new Float32Array(POOL * 3)
  const bVel = new Float32Array(POOL * 3)
  const bLife = new Float32Array(POOL)
  const bBase = new Float32Array(POOL * 3)
  for (let i = 0; i < POOL; i++) bPos[i * 3 + 2] = -100
  const burstGeo = new THREE.BufferGeometry()
  burstGeo.setAttribute('position', new THREE.BufferAttribute(bPos, 3))
  burstGeo.setAttribute('color', new THREE.BufferAttribute(bCol, 3))
  const burstMat = new THREE.PointsMaterial({ size: 0.2, map: sprite, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })
  const bursts = new THREE.Points(burstGeo, burstMat)
  bursts.frustumCulled = false
  scene.add(bursts)
  let burstCursor = 0
  const burstPalette = ['#ffd479', '#ff9ac1', '#ffffff', '#ff6f9f'].map((c) => new THREE.Color(c))

  const tmpV = new THREE.Vector3()
  function screenToWorld(nx, ny, z = 0) {
    tmpV.set(nx * 2 - 1, -(ny * 2 - 1), 0.5).unproject(camera)
    const dir = tmpV.sub(camera.position).normalize()
    const d = (z - camera.position.z) / dir.z
    return camera.position.clone().add(dir.multiplyScalar(d))
  }

  function burst(nx = 0.5, ny = 0.5, count = 46) {
    if (reducedMotion) return
    const o = screenToWorld(nx, ny, 0.5)
    for (let n = 0; n < count; n++) {
      const i = burstCursor++ % POOL
      const a = rand(0, Math.PI * 2)
      const b = rand(-0.6, 0.6)
      const sp = rand(1.5, 4.2)
      bPos.set([o.x, o.y, o.z], i * 3)
      bVel.set([Math.cos(a) * sp, Math.sin(a) * sp + 0.8, b * sp], i * 3)
      const c = burstPalette[(Math.random() * burstPalette.length) | 0]
      bBase.set([c.r, c.g, c.b], i * 3)
      bLife[i] = rand(0.9, 1.5)
    }
  }

  // ---------- State ----------
  const cur = { hx: 0, hy: 0.1, hz: -1.5 }
  NUM_KEYS.forEach((k) => (cur[k] = PHASES[1][k]))
  const heartColor = new THREE.Color(PHASES[1].heart)
  const glowColor = new THREE.Color(PHASES[1].glow)
  let target = PHASES[1]
  let phase = 1
  let impulse = 0
  let yaw = 0
  let time = 0
  let autoTimer = 0
  const pointer = { x: 0, y: 0, sx: 0, sy: 0 }
  const dummy = new THREE.Object3D()
  const tmpColor = new THREE.Color()

  function setPhase(n, immediate = false) {
    if (n === phase && !immediate) return
    phase = n
    target = PHASES[n] || PHASES[1]
    if (!immediate) impulse = 0.4
    if (immediate) {
      NUM_KEYS.forEach((k) => (cur[k] = target[k]))
      cur.hx = target.pos[0]; cur.hy = target.pos[1]; cur.hz = target.pos[2]
      heartColor.set(target.heart); glowColor.set(target.glow)
      bgUniforms.uA.value.set(target.bgA); bgUniforms.uB.value.set(target.bgB); bgUniforms.uC.value.set(target.bgC)
    }
  }

  function onPointerMove(e) {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1
    pointer.y = -((e.clientY / window.innerHeight) * 2 - 1)
  }
  window.addEventListener('pointermove', onPointerMove, { passive: true })

  function onResize() {
    w = window.innerWidth
    h = window.innerHeight
    renderer.setSize(w, h)
    composer.setSize(w, h)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    xRange = Math.max(3.2, 3.6 * (w / h) * 1.7)
  }
  window.addEventListener('resize', onResize)

  // ---------- Post-processing ----------
  const composer = new EffectComposer(renderer)
  composer.setPixelRatio(dpr)
  composer.setSize(w, h)
  composer.addPass(new RenderPass(scene, camera))
  const bloom = new UnrealBloomPass(new THREE.Vector2(w, h), 0.6, 0.7, 0.2)
  composer.addPass(bloom)
  composer.addPass(new OutputPass())

  // ---------- Loop ----------
  let raf = 0
  let last = performance.now()
  function frame(now) {
    raf = requestAnimationFrame(frame)
    const dt = Math.min((now - last) / 1000, 0.05) * timeScale
    last = now
    time += dt
    update(dt)
    composer.render()
  }

  function update(dt) {
    NUM_KEYS.forEach((k) => (cur[k] = damp(cur[k], target[k], 2.2, dt)))
    cur.hx = damp(cur.hx, target.pos[0], 2.2, dt)
    cur.hy = damp(cur.hy, target.pos[1], 2.2, dt)
    cur.hz = damp(cur.hz, target.pos[2], 2.2, dt)
    const k = 1 - Math.exp(-2 * dt)
    heartColor.lerp(tmpColor.set(target.heart), k)
    glowColor.lerp(tmpColor.set(target.glow), k)
    bgUniforms.uA.value.lerp(tmpColor.set(target.bgA), k)
    bgUniforms.uB.value.lerp(tmpColor.set(target.bgB), k)
    bgUniforms.uC.value.lerp(tmpColor.set(target.bgC), k)
    bgUniforms.uTime.value = time

    heartMat.color.copy(heartColor)
    heartMat.emissive.copy(glowColor)
    bloom.strength = cur.bloom

    impulse = damp(impulse, 0, 3, dt)
    const beat = Math.pow(Math.max(0, Math.sin(time * cur.beat * Math.PI * 2)), 14) * 0.09
    heartGroup.position.set(cur.hx, cur.hy + Math.sin(time * 0.8) * 0.12, cur.hz)
    heartGroup.scale.setScalar(cur.scale * (1 + beat + impulse))
    yaw += dt * cur.spin
    pointer.sx = damp(pointer.sx, pointer.x, 3, dt)
    pointer.sy = damp(pointer.sy, pointer.y, 3, dt)
    heartGroup.rotation.set(-0.08 - pointer.sy * 0.25, yaw + pointer.sx * 0.3, Math.sin(time * 0.6) * 0.05)

    spinners.forEach((s) => (s.spin.rotation.z += dt * cur.ring * s.speed))
    gem.rotation.y -= dt * 0.25
    gem.rotation.x += dt * 0.12
    gemMat.opacity = cur.gem * 0.22

    lanternGroup.visible = cur.lantern > 0.02
    lanterns.forEach((l) => {
      const a = l.a + time * 0.05 * l.sp
      l.g.position.set(Math.cos(a) * l.r, l.y + Math.sin(time * l.sp + l.ph) * 0.35, l.z + Math.sin(a) * 1.2)
      l.g.rotation.z = Math.sin(time * l.sp + l.ph) * 0.12
      l.g.scale.setScalar(Math.max(0.001, cur.lantern))
    })

    for (let i = 0; i < PETALS; i++) {
      const p = petals[i]
      p.y -= p.fall * dt * cur.petal
      if (p.y < -5.8) {
        p.y = 5.8
        p.x = rand(-1, 1)
      }
      dummy.position.set(p.x * xRange + Math.sin(time * p.sway + p.ph) * 0.6, p.y, p.z)
      dummy.rotation.set(p.rx + time * p.sx, p.ry + time * p.sy, p.rz + time * p.sz)
      dummy.scale.setScalar(p.s)
      dummy.updateMatrix()
      petalMesh.setMatrixAt(i, dummy.matrix)
    }
    petalMesh.instanceMatrix.needsUpdate = true

    sparks.rotation.y = time * 0.012
    sparks.rotation.z = time * 0.006

    for (let i = 0; i < POOL; i++) {
      if (bLife[i] <= 0) {
        bCol[i * 3] = bCol[i * 3 + 1] = bCol[i * 3 + 2] = 0
        continue
      }
      bLife[i] -= dt
      const j = i * 3
      bVel[j + 1] -= dt * 1.6
      bPos[j] += bVel[j] * dt
      bPos[j + 1] += bVel[j + 1] * dt
      bPos[j + 2] += bVel[j + 2] * dt
      const f = Math.max(0, Math.min(1, bLife[i]))
      bCol[j] = bBase[j] * f
      bCol[j + 1] = bBase[j + 1] * f
      bCol[j + 2] = bBase[j + 2] * f
    }
    burstGeo.attributes.position.needsUpdate = true
    burstGeo.attributes.color.needsUpdate = true

    if (target.auto && !reducedMotion) {
      autoTimer -= dt
      if (autoTimer <= 0) {
        burst(rand(0.1, 0.9), rand(0.1, 0.7), 36)
        autoTimer = rand(0.7, 1.4)
      }
    }

    camera.position.x = damp(camera.position.x, pointer.x * 0.6, 2.5, dt)
    camera.position.y = damp(camera.position.y, pointer.y * 0.4, 2.5, dt)
    camera.position.z = cur.camZ
    camera.lookAt(0, 0, 0)
  }

  raf = requestAnimationFrame(frame)

  function dispose() {
    cancelAnimationFrame(raf)
    window.removeEventListener('pointermove', onPointerMove)
    window.removeEventListener('resize', onResize)
    scene.traverse((o) => {
      if (o.geometry) o.geometry.dispose()
      if (o.material) o.material.dispose()
    })
    sprite.dispose()
    envTex.dispose()
    pmrem.dispose()
    if (composer.dispose) composer.dispose()
    renderer.dispose()
    renderer.forceContextLoss()
    renderer.domElement.remove()
  }

  return { setPhase, burst, dispose }
}
