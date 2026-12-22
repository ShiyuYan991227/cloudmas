import { festival } from './festival.js'
// Player models share the residents' articulated rig.
import * as Aurora from './aurora/walk.js'
import * as T from './three.module.min.js'
const touchMode = matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0 || innerWidth <= 760
let renderQuality = touchMode ? 1 : 1.42
let lastFrameTime=0, slowFrames=0, frameRequest=0, failedRendering=false
function renderer() {
  const canvas = document.createElement('canvas')
  try {
  const context =
    new URLSearchParams(location.search).get('mode') === 'soft'
      ? null
      : canvas.getContext('webgl2', { antialias: !touchMode, powerPreference: 'high-performance' })
  return context ? new T.WebGLRenderer({ canvas, context, antialias: !touchMode }) : fallback() } catch(e) { return fallback() }
}
const $ = (id) => document.getElementById(id),
  R = renderer(),
  native = !!R.isWebGLRenderer,
  S = new T.Scene(),
  C = new T.PerspectiveCamera(60, 1, 0.045, 378),
  pi = Math.PI,
  { sin, cos, random: r } = Math
R.domElement.id='world-canvas'
document.body.prepend(R.domElement)
function resizeWorld() {
  const w=Math.max(1,innerWidth), h=Math.max(1,innerHeight)
  const pixelBudget=touchMode?900000:2400000
  const ratio=Math.min(devicePixelRatio||1, renderQuality, Math.sqrt(pixelBudget/(w*h)))
  R.setPixelRatio(ratio)
  R.setSize(w,h)
  C.aspect=w/h
  C.updateProjectionMatrix()
}
addEventListener('resize',resizeWorld)
addEventListener('orientationchange',()=>setTimeout(resizeWorld,200))
resizeWorld()
function useCompatibleRenderer(){
  if(failedRendering)return
  failedRendering=true
  cancelAnimationFrame(frameRequest)
  const link=new URL(location.href)
  if(link.searchParams.get('mode')==='soft'){
    const n=document.createElement('div');n.id='loading';n.textContent='场景暂时无法渲染，请刷新后重试';document.body.append(n);return
  }
  link.searchParams.set('mode','soft')
  location.replace(link)
}
if(native)R.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();useCompatibleRenderer()})

S.fog = new T.FogExp2(0x9985ce, 0.0079)
S.add(new T.HemisphereLight(0xffefff, 0x8487e6, 1.45))
let sun = new T.DirectionalLight(0xffd6b0, 1.83)
sun.position.set(-6, 10, 5)
S.add(sun)
function paint(w, h, f) {
  let a = document.createElement('canvas')
  a.width = w
  a.height = h
  f(a.getContext('2d'))
  let t = new T.CanvasTexture(a)
  t.colorSpace = T.SRGBColorSpace
  return t
}
function wash(a, x, y, d, col, alpha = 1) {
  let g = a.createRadialGradient(x, y, 0, x, y, d)
  g.addColorStop(0, col)
  g.addColorStop(1, col + '00')
  a.save()
  a.globalAlpha *= alpha
  a.fillStyle = g
  a.fillRect(x - d, y - d, 2 * d, 2 * d)
  a.restore()
}
function dot(a, x, y, d, c, h = d) {
  a.fillStyle = c
  a.beginPath()
  a.ellipse(x, y, d, h, 0, 0, pi * 2)
  a.fill()
}
function shine(a, x, y, d, c) {
  a.fillStyle = c
  a.beginPath()
  for (let j = 0; j < 8; j++) {
    let q = d * (j % 2 ? 0.14 : 1)
    a.lineTo(x + sin((j * pi) / 4) * q * 0.7, y + cos((j * pi) / 4) * q)
  }
  a.fill()
}
const dome = { material: { color: new T.Color('white') } }
let halo = paint(128, 128, (a) => {
  let g = a.createRadialGradient(64, 64, 0, 64, 64, 64)
  ;['#fff', '#ffffff55', '#ffffff16', '#ffffff00'].forEach((v, i) => g.addColorStop([0, 0.15, 0.5, 1][i], v))
  a.fillStyle = g
  a.fillRect(0, 0, 128, 128)
})
function glow(p, x, y, z, d, c) {
  let o = new T.Sprite(
    new T.SpriteMaterial({
      map: halo,
      color: c,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  )
  o.scale.set(d, d, 1)
  return put(p, o, x, y, z)
}
function put(p, o, x, y, z) {
  o.position.set(x, y, z)
  p.add(o)
  return o
}
const group = (p, x, y, z) => put(p, new T.Group(), x, y, z),
  B = new T.BoxGeometry(),
  O = new T.SphereGeometry(1, 14, 10),
  K = new T.ConeGeometry(1, 1, 12),
  D = new T.CylinderGeometry(1, 1, 1, 16),
  mats = {},
  snow = 0xdad9fc,
  wood = 0x6a3040,
  red = 0xb4273c,
  gold = '#ffda72',
  light = '#fff1b8',
  green = 0x096051,
  black = 0x23162b
function obj(p, g, x, y, z, w, h, d, c) {
  let m = (mats[c] ??=
      typeof c == 'string'
        ? new T.MeshBasicMaterial({ color: c })
        : new T.MeshStandardMaterial({ color: c, roughness: 0.72 })),
    o = put(p, new T.Mesh(g, m), x, y, z)
  o.scale.set(w, h, d)
  return o
}
const box = (p, x, y, z, w, h, d, c) => obj(p, B, x, y, z, w, h, d, c),
  ball = (p, x, y, z, w, c, h = w, d = w) => obj(p, O, x, y, z, w, h, d, c),
  cone = (p, x, y, z, w, h, c) => obj(p, K, x, y, z, w, h, w, c)
let world = group(S, 0, 0, 0),
  walls = [],
  spots = [],
  colors = [red, 0xe79621, 0x168c87, 0xcf5899]
function shadow(p, x, z, w) {
  let o = new T.Mesh(
    new T.PlaneGeometry(w * 4, w * 3),
    new T.MeshBasicMaterial({
      map: halo,
      color: 0x413574,
      transparent: true,
      opacity: 0.75,
      depthWrite: false,
    }),
  )
  put(p, o, x, 0.016, z).rotation.x = -pi / 2
}
const lowSphere = new T.SphereGeometry(1, 8, 6)
const lights = [],
  pines = [],
  clouds = []
function lamp(p, x, y, z, d, c = '#ffab39') {
  let o = glow(p, x, y, z, d, c)
  lights.push(o)
  return o
}
function plane(p, x, y, z, w, h, map) {
  let o = put(
    p,
    new T.Mesh(
      new T.PlaneGeometry(1, 1),
      new T.MeshBasicMaterial({ map, transparent: true, alphaTest: 0.04, side: T.DoubleSide }),
    ),
    x,
    y,
    z,
  )
  o.scale.set(w, h, 1)
  return o
}
let ground = paint(2048, 2048, (a) => {
  a.fillStyle = '#919fda'
  a.fillRect(0, 0, 2048, 2048)
  for (let j = 0; j < 1600; j++)
    wash(a, r() * 2048, r() * 2048, r() * 120 + 5, j % 2 ? '#6b74c1' : '#eef4ff', 0.14)
  a.save()
  a.translate(1024, 1024)
  a.scale(36.57, 36.57)
  for (let j = 8; j > 0; j -= 0.25) {
    a.strokeStyle = '#e7eaff12'
    a.lineWidth = j
    a.lineCap = 'round'
    a.beginPath()
    a.arc(0, 0, 5, 0, 2 * pi)
    a.moveTo(0, 23)
    a.lineTo(0, 5)
    a.moveTo(-9, 6)
    a.lineTo(9, 6)
    a.moveTo(-8, -10)
    a.lineTo(0, -3)
    a.lineTo(8, -10)
    a.stroke()
  }
  for (let k of [-1, 1])
    for (let [x, z, d] of [
      [4.8, 10, 3.2],
      [5, 17, 3],
      [7, 7, 4.7],
      [6, -7, 5.3],
      [4, -3, 3.4],
      [5, -17, 3],
    ]) {
      wash(a, k * x, z, d, '#ffad62', 0.76)
      wash(a, k * x, z, d * 0.52, '#fff1b0', 0.97)
    }
  wash(a, 0, 0, 7, '#ffd387', 0.75)
  wash(a, 0, 0, 4, '#69548c', 0.92)
  a.restore()
  // Snow-dusted stone paths and light spilling from windows.
  for (let axis = 0; axis < 4; axis++) {
    a.save()
    a.translate(1024, 1024)
    a.rotate((axis * pi) / 2)
    for (let j = 0; j < 89; j++)
      for (let k = -7; k < 7; k++) {
        const X = 20 * k + (j % 2) * 10,
          Y = 135 + j * 10
        if (Math.abs(X) > 52 + r() * 78) continue
        a.fillStyle = r() > 0.5 ? '#504d8955' : '#5656885a'
        a.strokeStyle = '#fffafb66'
        a.lineWidth = 0.94
        a.beginPath()
        a.roundRect(X, Y, 19.5, 9.5, 2.5)
        a.fill()
        a.stroke()
      }
    a.restore()
  }
  for (let j = 0; j < 48000; j++) {
    let x = r() * 2048,
      y = r() * 2048
    dot(a, x, y, 0.22 + r() * 1.2, j % 2 ? '#ffffff66' : '#746db22a', 0.6)
    if (j % 64 == 0) shine(a, x, y, 3, '#fff')
  }
})
let floor = plane(world, 0, 0, 0, 56, 56, ground)
floor.rotation.x = -pi / 2
floor.material.transparent = false
floor.geometry = new T.CircleGeometry(0.5, 96)
obj(world, D, 0, -1.02, 0, 27.9, 2, 27.9, 0x919ad6)
const moon = null
function star(p, x, y, z, d) {
  let sh = new T.Shape()
  for (let i = 0; i < 10; i++) {
    let u = i % 2 ? 0.45 : 1
    sh[i ? 'lineTo' : 'moveTo'](sin((i * pi) / 5) * u, cos((i * pi) / 5) * u)
  }
  let o = obj(
    p,
    new T.ExtrudeGeometry(sh, { depth: 0.12, bevelThickness: 0.055, bevelSize: 0.042 }),
    x,
    y,
    z,
    d,
    d,
    d,
    gold,
  )
  lamp(p, x, y, z + 0.16, d * 6)
  return o
}
function puff(p, x, z, s = 1) {
  ball(p, x, 0.018, z, s, 0xdbe2ff, s * (0.16 + r() * 0.23), s * 0.65)
}
function tree(p, x, z, h, f = false) {
  let q = group(p, x, 0, z)
  shadow(q, 0, 0, h * 0.28)
  pines.push({ q, h, f })
}
tree(world, 0, 0, 12.56, true)
const topper = star(world, 0, 12.59, 0, 0.64)
for (let i = 0; i < 72; i++) {
  let a = i * 2.4,
    d = 30 + r() * 9
  if (Math.min(Math.abs(cos(a)), Math.abs(sin(a))) < 0.22) continue
  ball(world, d * cos(a), -2.2 + r() * 1.3, d * sin(a), 3 + r() * 4, 0xb8b5eb, 1.6 + r() * 2)
  if (i % 3 && sin(a) < 0.78) tree(world, 25 * cos(a), 25 * sin(a), 3 + r() * 6)
  puff(world, 23 * cos(a), 23 * sin(a), 1.4 + r() * 1.8)
}
function island(x, y, z, scale) {
  let p = group(S, x, y, z)
  p.scale.setScalar(scale)
  clouds.push([p, y])
  for (let i = 0; i < 12; i++)
    ball(p, 3 * cos(i * 0.524), -0.4 + r() * 0.55, 2 * sin(i * 0.524), 1.4 + r(), 0xd7cdff, 1 + r())
  ball(p, 0, -1.3, 0, 3, 0x9285cb, 1.5)
  box(p, 0, 2, 0, 2.5, 2.5, 2.2, 0x873455)
  for (let k of [-1, 1]) {
    box(p, k * 0.75, 3.68, 0, 2.29, 0.35, 3, snow).rotation.z = -k * 0.64
    box(p, k * 0.57, 2.2, 1.14, 0.54, 0.72, 0.1, light)
    tree(p, k * 2.48, 0, k > 0 ? 4 : 3)
  }
  lamp(p, 0, 2.5, 1.53, 6)
  box(p, 0.8, 4, 0, 0.43, 1.6, 0.5, wood)
}
island(13, 11, -23, 0.83)
island(-21, 8, -32, 1)
island(39, 13, 27, 1.3)
island(-31, 11, 13, 1.35)
island(-27, 14, 42, 1.5)
const sled = group(S, 0, 16, -16)
box(sled, -1, 0, 0, 2, 0.52, 0.95, red)
box(sled, -1.84, 0.46, 0, 0.23, 0.94, 0.95, red)
for (let k of [-1, 1]) {
  box(sled, -1, -0.43, k * 0.45, 2.55, 0.085, 0.1, gold)
  ball(sled, 0.21, -0.25, k * 0.45, 0.08, gold, 0.21, 0.08)
}
for (let i = 0; i < 2; i++) {
  let q = group(sled, i * 2.15 + 1.5, 0.34 + i * 0.4, 0)
  ball(q, 0, 0, 0, 0.62, 0x894336, 0.31, 0.25)
  ball(q, 0.32, 0.18, 0, 0.279, 0x9f5239, 0.328, 0.232).rotation.z = -0.48
  ball(q, 0.397, 0.255, 0, 0.278, red, 0.103, 0.259).rotation.z = -0.48
  ball(q, -0.561, 0.086, 0, 0.146, 0xffe4bd, 0.101, 0.126)
  ball(q, 0.55, 0.39, 0, 0.28, 0xaa5742)
  for (const side of [-1, 1]) {
    ball(q, 0.38, 0.56, side * 0.192, 0.091, 0x9d563d, 0.135, 0.081).rotation.x = 0.75 * side
    ball(q, 0.646, 0.453, side * 0.238, 0.038, black)
    ball(q, 0.384, 0.196, side * 0.264, 0.056, gold)
    for (let spot = 0; spot < 3; spot++) ball(q, -0.26 + 0.125 * spot, 0.16, side * 0.182, 0.032, 0xffd79b)
  }
  ball(q, 0.82, 0.42, 0, 0.1, '#ff5265')
  glow(q, 0.82, 0.42, 0, 0.75, '#ff4122')
  for (let k of [-1, 1]) {
    box(q, 0.45, 0.85, k * 0.13, 0.063, 0.58, 0.09, wood).rotation.z = 0.5
    box(q, 0.5, 0.84, k * 0.13, 0.06, 0.23, 0.08, wood).rotation.z = -0.36
    box(q, 0.47 * k, -0.3, 0, 0.095, 0.6, 0.15, wood).rotation.z = k * 0.64
  }
  box(q, -1, -0.14, 0, 1.6, 0.038, 0.04, gold).rotation.z = 0.21
}
for (let i = 0; i < 44; i++)
  ball(sled, -2 - i * 0.19, -0.3 + r() * 0.62 + sin(i * 0.12) * 0.4, r() - 0.5, 0.015 + 0.047 * r(), light)

function gift(p, x, y, z, c, ribbon = gold) {
  let g = group(p, x, y, z)
  box(g, 0, 0.31, 0, 0.69, 0.62, 0.69, c)
  box(g, 0, 0.6, 0, 0.74, 0.135, 0.74, c)
  for (let a of [-1, 1]) ball(g, a * 0.114, 0.749, 0, 0.134, ribbon, 0.07, 0.065).rotation.z = a * 0.42
  box(g, 0, 0.34, 0, 0.1, 0.69, 0.754, ribbon)
  box(g, 0, 0.34, 0, 0.754, 0.69, 0.1, ribbon)
  return g
}
for (let i = 0; i < 27; i++) {
  let g = gift(world, 3.14 * sin(i * 2.4), i > 17 ? 0.68 : 0, 3.14 * cos(i * 2.4), colors[i % 4])
  g.rotation.y = i
  g.scale.setScalar(i > 17 ? 0.68 : 1)
}
// The two renderers share pivots, contours and spline paths.
function shell(parent, profile, color, depth = 1) {
  const shape = new T.SplineCurve(profile.map(([u, v]) => new T.Vector2(u, v))).getPoints(24)
  const g = new T.LatheGeometry(shape, 32)
  const o = obj(parent, g, 0, 0, 0, 1, 1, depth, color)
  o.userData.profile = shape
  o.material.side = T.DoubleSide
  return o
}
function braid(p, points, radius, color) {
  const curve = new T.CatmullRomCurve3(points.map((v) => new T.Vector3(...v)))
  const g = new T.TubeGeometry(curve, Math.max(8, points.length * 3), radius, 7, false)
  const o = obj(p, g, 0, 0, 0, 1, 1, 1, color)
  o.userData.path = curve.getPoints(12)
  o.userData.width = radius
  return o
}
const cast = []
function doll(x, z, type, c, a = 0) {
  const p = group(S, x, 0, z),
    q = group(p, 0, 0, 0),
    girl = type === 'girl',
    deer = type === 'deer',
    ice = type === 'snow',
    santa = type === 'santa',
    rabbit = type === 'rabbit',
    bear = type === 'bear'
  const skin = girl ? 0xffcfaf : santa ? 0xffbb94 : deer ? 0xbd6737 : c,
    cream = 0xffefd0,
    fur = 0xfff5e1,
    hair = 0x55253a,
    coat = ({fox:0x186c59,cat:0x663887,panda:0xae173a,dog:0x347999})[type] ?? (girl ? 0xca1839 : santa ? 0xb8112f : rabbit ? 0x9c4271 : deer ? 0x1d6865 : 0x215472),
    scarf = girl ? 0xf5be50 : deer || ice ? 0xd61b36 : rabbit ? 0x59cbb3 : 0xed902c
  p.rotation.y = a
  shadow(p, 0, 0, 0.73)
  const head = group(q, 0, girl ? 1.65 : santa ? 1.52 : 1.428, 0),
    arms = [],
    feet = [],
    eyes = [],
    tails = []
  if (ice) ball(q, 0, 0.561, 0, 0.57, snow, 0.588, 0.53)
  else {
    let w = santa ? 1.19 : girl ? 0.86 : 1
    let body = group(q, 0, girl ? 0.177 : 0, 0)
    body.scale.x = w
    shell(
      body,
      [
        [0, 0.398],
        [0.36, 0.394],
        [0.451, 0.426],
        [0.407, 0.66],
        [0.349, 0.925],
        [0.242, 1.089],
        [0, 1.11],
      ],
      coat,
      0.84,
    )
    shell(
      body,
      [
        [0.392, 0.391],
        [0.453, 0.409],
        [0.454, 0.472],
        [0.434, 0.48],
      ],
      santa || girl ? cream : 0x142843,
      0.85,
    )
    if (santa) {
      shell(
        body,
        [
          [0.429, 0.573],
          [0.432, 0.634],
          [0.417, 0.68],
        ],
        0x392433,
        0.86,
      )
      box(body, 0, 0.622, 0.375, 0.183, 0.121, 0.033, gold)
      box(body, 0, 0.622, 0.398, 0.104, 0.061, 0.019, wood)
    }
    if (rabbit || bear) {
      shell(
        body,
        [
          [0.458, 0.501],
          [0.413, 0.712],
          [0.362, 0.898],
        ],
        rabbit ? 0x57314c : 0x273347,
        0.85,
      )
      for (let k of [-1, 1])
        braid(
          body,
          [
            [0.135 * k, 1.02, 0.186],
            [0.156 * k, 0.884, 0.291],
            [0.214 * k, 0.714, 0.312],
          ],
          0.025,
          0x9c5032,
        )
    }
    for (let j = 0; j < 3; j++)
      if (!santa || j !== 1) ball(body, 0, 0.537 + j * 0.148, 0.382 - j * 0.027, 0.031, gold)
    if (girl) {
      ball(body, 0, 0.79, -0.334, 0.283, 0x733229, 0.288, 0.135)
      ball(body, 0, 0.887, -0.417, 0.267, 0xb55a2f, 0.141, 0.089)
      box(body, 0, 0.793, -0.519, 0.072, 0.107, 0.021, gold)
      for (let k of [-1, 1])
        braid(
          body,
          [
            [0.21 * k, 0.582, -0.338],
            [0.299 * k, 0.921, -0.154],
            [0.188 * k, 1.036, 0.183],
            [0.187 * k, 0.786, 0.284],
          ],
          0.022,
          0x854126,
        )
    }
  }
  // Chubby cheeks on a tapered chin, with an inset muzzle and separate eyelids.
  shell(
    head,
    [
      [0, -0.393],
      [0.251, -0.368],
      [0.434, -0.251],
      [0.474, -0.062],
      [0.423, 0.199],
      [0.297, 0.33],
      [0, 0.387],
    ],
    skin,
    0.93,
  )
  for (let k of [-1, 1]) {
    let eye = group(head, k * 0.172, -0.046, 0.417)
    eyes.push(eye)
    ball(eye, 0, 0, 0, 0.057, 0x2a1223, 0.081, 0.034)
    ball(eye, 0, -0.032, 0.027, 0.039, 0x794234, 0.032, 0.014)
    ball(eye, -0.014, 0.026, 0.034, 0.019, '#fffdf7')
    ball(eye, 0.022, -0.025, 0.042, 0.009, light)
    if (girl || rabbit)
      braid(
        eye,
        [
          [-k * 0.047, 0.032, 0.017],
          [k * 0.01, 0.082, 0.01],
          [k * 0.08, 0.075, 0],
        ],
        0.01,
        black,
      )
    if (!ice)
      braid(
        head,
        [
          [k * 0.112, 0.108, 0.394],
          [k * 0.18, 0.142, 0.372],
          [k * 0.239, 0.118, 0.347],
        ],
        santa ? 0.029 : 0.012,
        santa ? fur : hair,
      )
    ball(head, k * 0.279, -0.152, 0.345, 0.081, ice ? 0xffac9b : 0xff887e, 0.042, 0.027)
    if(type==='fox'||type==='cat'){
      const ear=group(head,k*.28,.333,-.02)
      ear.rotation.z=-k*.32
      const len=type==='fox'?.455:.343
      cone(ear,0,.03,0,.179,len,skin).scale.z=.114
      cone(ear,0,.024,.048,.118,len*.7,0xffac99).scale.z=.088
      if(type==='cat'){
        for(let l of [-1,1]) braid(head,[[k*.13,-.17,.472],[k*.32,-.16+l*.03,.406],[k*.53,-.16+l*.068,.36]],.007,wood)
        ball(head,k*.083,.216,.354,.025,0x535377,.08,.037)
      }else ball(head,k*.236,-.207,.307,.19,cream,.098,.088).rotation.z=k*.34
    }
    if(type==='panda'){
      ball(head,k*.325,.27,0,.163,black,.158,.102)
      ball(head,k*.182,-.049,.382,.121,black,.154,.038).rotation.z=-k*.5
    }
    if(type==='dog'){
      ball(head,k*.437,.008,.038,.127,0x804632,.292,.172).rotation.z=k*.22
      ball(head,k*.41,.16,.08,.136,0x99512e,.134,.119)
      if(k===1)ball(head,.18,-.035,.379,.135,0xb46940,.148,.038)
    }
    if (deer || bear || rabbit) {
      let ear = group(head, k * 0.333, 0.239, -0.038)
      ear.rotation.z = -k * (deer ? 1.04 : rabbit ? 0.27 : 0.61)
      let length = rabbit ? 0.333 : deer ? 0.202 : 0.149
      ball(ear, 0, length * 0.73, 0, 0.135, skin, length, 0.086)
      ball(ear, 0, length * 0.746, 0.066, 0.082, 0xffafa0, length * 0.74, 0.035)
      if (deer) {
        braid(
          head,
          [
            [k * 0.18, 0.226, -0.035],
            [k * 0.24, 0.47, -0.035],
            [k * 0.455, 0.606, 0],
            [k * 0.486, 0.819, 0.033],
          ],
          0.044,
          0x6e352a,
        )
        braid(
          head,
          [
            [k * 0.376, 0.549, 0.005],
            [k * 0.335, 0.658, 0],
            [k * 0.341, 0.742, 0.025],
          ],
          0.031,
          0x6e352a,
        )
        braid(
          head,
          [
            [k * 0.444, 0.596, 0.01],
            [k * 0.615, 0.691, 0.025],
            [k * 0.66, 0.782, 0.021],
          ],
          0.034,
          0x6e352a,
        )
        for (let j = 0; j < 3; j++)
          ball(head, k * (0.29 + j * 0.047), 0.049 - 0.049 * j, 0.322 - 0.048 * j, 0.023, cream)
      }
    }
    if (girl) {
      ball(head, k * 0.441, -0.049, -0.006, 0.093, cream, 0.145, 0.163)
      let pony = group(head, k * 0.367, -0.17, -0.206)
      tails.push(pony)
      for (let j = 0; j < 5; j++)
        ball(pony, k * 0.032 * cos(j * pi), -0.088 * j, -0.045 * j, 0.109 - 0.009 * j, hair, 0.112, 0.099)
      ball(pony, 0, -0.411, -0.207, 0.088, red, 0.052, 0.083)
      ball(pony, 0, -0.526, -0.231, 0.089, hair, 0.119, 0.082)
    }
    if (ice) {
      braid(
        q,
        [
          [0.38 * k, 0.716, 0],
          [k * 0.67, 0.911, 0],
          [k * 0.824, 1.107, 0],
        ],
        0.034,
        wood,
      )
      braid(
        q,
        [
          [k * 0.68, 0.908, 0],
          [k * 0.806, 0.951, 0],
          [k * 0.898, 1.015, 0],
        ],
        0.025,
        wood,
      )
    } else {
      let arm = group(q, (santa ? 0.358 : 0.308) * k, girl ? 1.12 : 0.933, 0)
      arms.push(arm)
      arm.rotation.z = k * 0.28
      ball(arm, 0, -0.181, 0, 0.122, coat, 0.245, 0.125)
      ball(arm, 0, -0.357, 0, 0.119, cream, 0.066, 0.115)
      ball(arm, 0, -0.452, 0.018, 0.106, girl ? green : santa ? 0x4f2133 : skin, 0.122, 0.11)
      ball(arm, -k * 0.059, -0.443, 0.087, 0.051, girl ? green : skin)
      let leg = group(p, k * 0.166, girl ? 0.607 : 0.455, 0)
      feet.push(leg)
      let L = leg.position.y
      ball(leg, 0, -L * 0.4, 0, 0.113, girl ? 0x452841 : 0x243246, L * 0.516, 0.121)
      ball(leg, 0, -L + 0.183, 0, 0.129, 0x622e34, 0.164, 0.143)
      ball(leg, 0, -L + 0.111, 0.063, 0.145, 0x53202e, 0.1, 0.209)
      ball(leg, 0, -L + 0.051, 0.063, 0.147, 0x301e33, 0.055, 0.211)
      ball(leg, 0, -L + 0.281, 0, 0.142, girl ? cream : 0x995036, 0.049, 0.144)
    }
  }
  if (!girl && !ice && !santa) {
    for (let k of [-1, 1]) ball(head, 0.074 * k, -0.187, 0.419, 0.119, cream, 0.102, 0.085)
    ball(head, 0, -0.134, 0.498, deer ? 0.091 : 0.066, deer ? 0xe12d32 : 0x321625, 0.058, 0.056)
    ball(head, -0.019, -0.111, 0.547, 0.014, light)
    braid(
      head,
      [
        [-0.059, -0.245, 0.496],
        [0, -0.274, 0.479],
        [0.059, -0.245, 0.496],
      ],
      0.009,
      wood,
    )
  } else if (ice) {
    cone(head, 0, -0.131, 0.521, 0.078, 0.287, 0xef7023).rotation.x = pi / 2
    for (let j = -2; j <= 2; j++) ball(head, j * 0.067, -0.253 + j * j * 0.015, 0.412, 0.018, black)
    for (let j = 0; j < 3; j++) ball(q, 0, 0.35 + 0.17 * j, 0.525, 0.036, black)
    shell(
      head,
      [
        [0.04, 0.286],
        [0.548, 0.297],
        [0.537, 0.351],
        [0.346, 0.365],
        [0.356, 0.727],
        [0.38, 0.792],
        [0, 0.809],
      ],
      0x172444,
    )
    shell(
      head,
      [
        [0.35, 0.367],
        [0.36, 0.449],
        [0.355, 0.473],
      ],
      red,
    )
    ball(head, 0, 0.808, 0, 0.368, snow, 0.047)
  } else if (santa) {
    for (let j = -3; j <= 3; j++)
      ball(
        head,
        0.102 * j,
        -0.34 + 0.024 * j * j,
        0.389 - 0.016 * j * j,
        0.119,
        fur,
        0.298 - 0.018 * j * j,
        0.139,
      )
    for (let k of [-1, 1]) {
      ball(head, k * 0.14, -0.228, 0.487, 0.199, cream, 0.089, 0.075).rotation.z = -k * 0.357
      const lens = []
      for (let j = 0; j <= 20; j++)
        lens.push([k * 0.174 + 0.111 * cos((j * pi) / 10), -0.079 + 0.103 * sin((j * pi) / 10), 0.468])
      braid(head, lens, 0.009, gold)
    }
    ball(head, 0, -0.144, 0.509, 0.099, 0xef8867, 0.08, 0.082)
  } else {
    ball(head, 0, -0.053, -0.128, 0.478, hair, 0.39, 0.353)
    ball(head, -0.158, 0.19, 0.338, 0.261, hair, 0.111, 0.081).rotation.z = 0.315
    ball(head, 0.212, 0.175, 0.315, 0.192, hair, 0.091, 0.082).rotation.z = -0.562
    for (let k of [-1, 1])
      ball(head, k * 0.392, 0.011, 0.208, 0.083, hair, 0.232, 0.086).rotation.z = k * 0.137
    for (let u of [-0.36, -0.286]) ball(head, u, 0.163, 0.397, 0.027, gold, 0.071, 0.019).rotation.z = 0.461
    braid(
      head,
      [
        [-0.068, -0.199, 0.402],
        [0, -0.23, 0.411],
        [0.068, -0.199, 0.402],
      ],
      0.011,
      0x9b3940,
    )
  }
  if (girl || santa) {
    shell(
      head,
      [
        [0.394, 0.234],
        [0.486, 0.271],
        [0.436, 0.486],
        [0.335, 0.618],
        [0.185, 0.696],
        [0, 0.711],
      ],
      red,
    )
    shell(
      head,
      [
        [0.438, 0.194],
        [0.49, 0.199],
        [0.505, 0.266],
        [0.491, 0.33],
        [0.454, 0.344],
      ],
      cream,
    )
    if (girl) {
      ball(head, 0, 0.754, 0, 0.127, cream)
      for (let j = 0; j < 20; j++) {
        let t = (j * pi) / 10
        ball(head, 0.434 * cos(t), 0.412, 0.434 * sin(t), 0.024, cream, 0.031, 0.028)
      }
    } else {
      ball(head, 0.31, 0.544, 0, 0.284, red, 0.139, 0.155).rotation.z = -0.57
      ball(head, 0.539, 0.379, 0, 0.131, cream)
    }
  }
  if (!santa) {
    let s = group(q, 0, girl ? 1.239 : 1.038, 0)
    shell(
      s,
      [
        [0.297, -0.096],
        [0.403, -0.068],
        [0.414, 0.038],
        [0.376, 0.096],
        [0.281, 0.1],
      ],
      scarf,
      0.961,
    )
    shell(
      s,
      [
        [0.411, -0.046],
        [0.416, -0.017],
      ],
      cream,
      0.965,
    )
    let tail = group(s, 0.216, -0.023, 0.33)
    tail.rotation.z = 0.29
    for (let j = 0; j < 7; j++)
      ball(tail, 0, -j * 0.05, j * 0.009, 0.084, j == 4 || j == 6 ? cream : scarf, 0.052, 0.054)
    if (deer) ball(s, 0, -0.103, 0.405, 0.079, gold)
  }
  if(type==='fox'||type==='cat'||type==='dog'){
    const tail=group(q,0,.49,-.29)
    tails.push(tail)
    const fox=type==='fox'
    for(let i=0;i<10;i++){
      const u=i/9
      ball(tail,.38*sin(2*u),.47*u,-.12-.29*sin(2.6*u),fox?.084+.084*sin(pi*u):.069,i>6?cream:skin)
    }
  }
  cast.push({ p, q, head, eyes, arms, feet, tails, type })
  return p
}
function animateCast(t, walking) {
  for (let [i, o] of cast.entries()) {
    let { p, q, head, eyes, arms, feet, tails } = o
    if (p !== girl) {
      let w = p.getWorldPosition(new T.Vector3())
      let distance = w.distanceTo(C.position)
      p.visible = distance < 42
      if (!p.visible) continue
    }
    if (o.npc?.shop != null) {
      const pack = o.npc.shop === 2
      arms.forEach((arm, j) => {
        arm.rotation.x = -1.34 + Math.sin(3.5 * t + j * pi) * 0.21
        arm.rotation.z = (j ? 1 : -1) * (0.42 + 0.24 * sin(t * 2.6))
      })
      head.rotation.x = 0.12 + 0.11 * cos(t * 2.6)
      q.position.y = 0.023 * sin(t * 3.2)
      eyes.forEach(
        (b) => (b.scale.y = Math.max(0.06, Math.min(1, Math.abs(((t + i * 0.36) % 4.1) - 2) * 12))),
      )
      if (pack) q.rotation.y = 0.25 * sin(t * 1.5)
      const tray = spots[o.npc.shop].tray
      tray.position.x = 0.23 * sin(t * 2.4)
      tray.rotation.y = 0.22 * sin(t * 2.4)
      tray.position.y = 1.074 + (o.npc.shop === 1 ? 0.12 * (1 + sin(t * 3)) : 0)
      if (o.npc.shop === 1) tray.rotation.z = 0.36 * sin(t * 3.76)
      continue
    }
    if (o.npc && !p.userData.walk && p !== courier) {
      o.home ??= p.rotation.y
      const dx = x - p.position.x,
        dz = z - p.position.z
      const target = Math.hypot(dx, dz) < 5.5 ? Math.atan2(dx, dz) : o.home
      p.rotation.y += angleDelta(p.rotation.y, target) * 0.14
    }
    let moving = p === girl ? walking : p === courier || p.userData.walk
    let step = moving ? sin(t * (p === girl ? 10 : 5)) : 0
    q.position.y = 0.012 + Math.abs(step) * 0.045 + 0.012 * sin(t * 2 + i)
    head.rotation.z = 0.046 * sin(t * 1.7 + i)
    head.rotation.y = 0.092 * sin(t * 0.92 + i * 2)
    eyes.forEach((b) => (b.scale.y = Math.max(0.07, Math.min(1, Math.abs(((t + i * 1.3) % 4.21) - 2) * 12))))
    feet.forEach((b, j) => (b.rotation.x = step * (j ? 1 : -1) * 0.509))
    tails.forEach((b, j) => (b.rotation.x = 0.14 + step * 0.22 * (j ? 1 : -1)))
    arms.forEach((b, j) => {
      b.rotation.x = p === courier ? -1.11 : step * (j ? -1 : 1) * 0.514 + 0.055 * sin(t * 2.4 + i)
      b.rotation.z =
        (j ? 1 : -1) * (0.24 + (!moving && j === 1 && sin(t * 0.7 + i) > 0.69 ? 1.34 + 0.37 * sin(7 * t) : 0))
    })
  }
}

const names = ['姜饼屋', '极光酒吧', '礼物工厂', '愿望邮局'],
  themes = [0x914847, 0x534278, 0x913b53, 0x28686a]
let girl, choice = 0, entering = true
const roles = [['赤狐','fox',0xe77435,'🦊'],['雪兔','rabbit',snow,'🐰'],['驯鹿','deer',0,'🦌'],['雪人','snow',snow,'⛄'],['棕熊','bear',0xb97854,'🐻'],['银灰猫','cat',0x9ca5c5,'🐱'],['熊猫','panda',0xfff4db,'🐼'],['垂耳犬','dog',0xffcf91,'🐶']]
function choose(i){
  if(girl){
    const idx=cast.findIndex(o=>o.p===girl)
    if(idx>=0) cast.splice(idx,1)
    S.remove(girl)
  }
  choice=(i+roles.length)%roles.length
  const [label,type,color,emoji]=roles[choice]
  girl=doll(0,50,type,color)
  $('portrait').style.background='#fff1d2'
  $('portrait').textContent=emoji
  $('who').textContent=label
  $('return').textContent=entering?'进入小镇':'继续漫游'
  portraitAngle=targetAngle=0
}
const girlShadow = new T.Mesh(
  new T.PlaneGeometry(1.43, 0.99),
  new T.MeshBasicMaterial({
    color: 0x36233d,
    map: halo,
    transparent: true,
    opacity: 0.87,
    depthWrite: false,
  }),
)
girlShadow.rotation.x = -pi / 2
S.add(girlShadow)
function sign(p, name) {
  let t = paint(512, 128, (a) => {
    a.fillStyle = '#461e35'
    a.beginPath()
    a.roundRect(0, 0, 512, 128, 36)
    a.fill()
    a.strokeStyle = a.fillStyle = '#ffe79a'
    a.lineWidth = 7
    a.beginPath()
    a.roundRect(6, 6, 500, 116, 32)
    a.stroke()
    for (let u of [46, 466]) shine(a, u, 64, 21, '#ffd481')
    a.font = 'bold 71px serif'
    a.textAlign = 'center'
    a.fillText(name, 256, 90)
  })
  put(
    p,
    new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: t, transparent: true })),
    0,
    3.51,
    3.62,
  ).scale.set(3.1, 0.76, 1)
}
function shop(x, z, a, i) {
  let p = group(world, x, 0, z),
    c = themes[i]
  p.rotation.y = a
  function wall(X, Z, w, d, h = 4, color = c) {
    box(p, X, h / 2, Z, w, h, d, color)
    walls.push({ x, z, a, X, Z, w, d })
  }
  wall(0, -3, 8, 0.3)
  wall(0, -0.85, 6, 0.85, 1, wood)
  box(p, 0, 1, -0.85, 6.2, 0.12, 1, 0xefad69)
  for (let k of [-1, 1]) {
    wall(k * 3.9, 0, 0.25, 6)
    wall(k * 2.55, 3, 2.9, 0.28)
    box(p, k * 2.55, 1.96, 3.14, 2.54, 2.62, 0.1, wood)
    for (let b of [-1, 1]) box(p, k * 2.55 + b * 1.23, 1.95, 3.22, 0.1, 2.6, 0.14, wood)
    box(p, k * 2.55, 0.66, 3.23, 2.68, 0.14, 0.43, snow)
    for (let j = -4; j <= 4; j++) {
      box(p, k * 2.55 + j * 0.284, 3.34, 3.47, 0.288, 0.13, 0.68, j % 2 ? themes[i] : 0xffe3b4).rotation.x =
        0.19
      if (j % 2) lamp(p, k * 2.55 + j * 0.284, 3.19, 3.77, 0.57)
    }
    glow(p, k * 2.55, 2, 3.5, 5, '#ff962e')
    for (let j = 0; j < 16; j++)
      obj(p, D, k * 1.14, 0.125 + j * 0.25, 3.22, 0.135, 0.25, 0.135, j % 2 ? snow : red)
    box(p, k * 2.08, 5.16, 0, 5.65, 0.52, 7.6, wood).rotation.z = -k * 0.56
    box(p, k * 2.08, 5.47, 0, 5.84, 0.44, 7.88, snow).rotation.z = -k * 0.56
    for (let j = 0; j < 18; j++) {
      let u = j * 0.26
      ball(p, k * u, 6.78 - u * 0.63, 3.91, 0.21, snow, 0.22 + r() * 0.24)
      ball(p, k * u, 6.2 - u * 0.63, 3.9, 0.078, j % 2 ? gold : light)
    }
    tree(p, k * 4.48, 3.56, 3.7)
    shadow(p, k * 2.4, 3, 2)
  }
  box(p, 0, 3.95, 0, 7.95, 0.32, 6.1, c)
  for (let j = 0; j < 18; j++) box(p, 0, 4.1 + j * 0.14, 0, 8 - j * 0.44, 0.15, 6, c)
  ball(p, 0, 5, 3.05, 0.68, light, 0.68, 0.1)
  box(p, 0, 5, 3.18, 0.09, 1.4, 0.08, wood)
  box(p, 0, 5, 3.18, 1.4, 0.09, 0.08, wood)
  box(p, 2.6, 5.7, -1, 0.97, 2, 0.91, wood)
  box(p, 2.6, 6.72, -1, 1.17, 0.29, 1.12, snow)
  sign(p, names[i])
  decor(p, i)
  stock(p, i)
  gift(p, -2, 1.06, -0.8, colors[i])
  glow(p, 0, 2.75, -1, 4, gold)
  let worker = doll(0, 0, ['rabbit', 'bear', 'bear', 'rabbit'][i], i % 2 ? 0xb97854 : snow)
  p.add(worker)
  worker.traverse((o) => (o.userData.live = true))
  worker.position.set(0, 0.237, -1.85)
  const tray = group(p, 0, 1.074, -0.75)
  if (i === 2) gift(tray, 0, 0, 0, red).scale.setScalar(0.68)
  if (i === 1) bottles(tray, 0, 0, 0, '#ff83ce', 0.93)
  if (i === 0) {
    obj(tray, D, 0, 0.04, 0, 0.274, 0.075, 0.274, 0xbf633d)
    box(tray, 0, 0.129, 0, 0.66, 0.102, 0.118, 0xf3b36a)
  }
  if (i === 3) {
    box(tray, 0, 0.051, 0, 0.47, 0.084, 0.29, 0xffe8c2)
    ball(tray, 0, 0.1, 0, 0.072, red, 0.039, 0.07)
  }
  tray.traverse((o) => (o.userData.live = true))
  spots.push({ x, z, a, name: names[i], worker, tray })
}
function decor(p, i) {
  let accent = [0xab2433, 0x4574b4, 0x29765e, 0xc84968][i]
  for (let k of [-1, 1]) {
    for (let j = 0; j < 12; j++) {
      let x = k * (1.35 + j * 0.216),
        y = 3.18 - 0.34 * sin((j * pi) / 11)
      ball(p, x, y, 3.385, 0.198, j % 2 ? 0x085347 : 0x10715a, 0.153, 0.133)
      ball(p, x, y, 3.524, 0.054, j % 3 ? light : red)
      if (j % 3 == 1) lamp(p, x, y, 3.58, 0.84)
    }
    for (let j = 0; j < 4; j++) puff(p, k * (1.8 + j * 0.71), 3.39, 0.86)
    box(p, k * 2.53, 0.766, 3.278, 2.47, 0.134, 0.37, wood)
    ball(p, k * 2.53, 0.847, 3.36, 1.218, snow, 0.093, 0.219)
    for (let j = 0; j < 5; j++)
      box(p, k * (1.59 + j * 0.464), 1.182, 3.247, 0.222, 0.454, 0.08, j % 2 ? accent : wood)
    for (let j = 0; j < 6; j++)
      box(p, k * (1.394 + j * 0.44), 2.66, 3.246, 0.408, 0.357, 0.12, j % 2 ? accent : 0xffebce)
    for (let j = 0; j < 10; j++) box(p, k * 2.58, 0.18 + j * 0.379, 3.146, 2.807, 0.027, 0.016, wood)
    box(p, k * 3.88, 2, 3.189, 0.205, 4, 0.244, wood)
    for (let j = 0; j < 7; j++)
      ball(p, k * (0.31 + j * 0.613), 5.98 - j * 0.386, 3.864, 0.055, light, 0.145 + r() * 0.189)
    for (let j = 0; j < 7; j++) box(p, k * 3.23, 0.47 + j * 0.427, -2.58, 0.26, 0.37, 0.28, accent)
    obj(p, D, k * 2.12, 3.46, -0.75, 0.024, 1, 0.024, wood)
    cone(p, k * 2.12, 3.043, -0.75, 0.386, 0.319, accent)
    ball(p, k * 2.12, 2.9, -0.75, 0.18, light)
    lamp(p, k * 2.12, 2.9, -0.75, 1.5)
  }
  for (let j = 0; j < 27; j++) {
    let a = (j * 2 * pi) / 27
    ball(p, 0.794 * sin(a), 5 + 0.794 * cos(a), 3.232, 0.16, j % 2 ? green : 0x10483a)
    if (j % 3 == 0) ball(p, 0.814 * sin(a), 5 + 0.814 * cos(a), 3.388, 0.083, j % 2 ? red : gold)
  }
  for (let k of [-1, 1]) ball(p, k * 0.18, 4.237, 3.415, 0.238, red, 0.15, 0.091).rotation.z = k * 0.42
  ball(p, 0, 4.233, 3.484, 0.13, gold)
  lamp(p, 0, 5, 3.28, 2.65)
  box(p, 0, 0.034, 0, 7.6, 0.06, 5.987, 0x80404a)
  box(p, 0, 0.072, 1.575, 2.106, 0.04, 2.85, accent)
  for (let k of [-1, 1]) box(p, k * 0.957, 0.103, 1.58, 0.045, 0.018, 2.85, gold)
  for (let j = -4; j <= 4; j++) box(p, j * 0.65, 0.49, -0.395, 0.54, 0.734, 0.04, accent)
  if (i == 0) for (let j = 0; j < 5; j++) ball(p, 0.8 + j * 0.32, 1.14, -0.631, 0.173, 0xcb753e, 0.081)
  if (i == 1)
    for (let j = 0; j < 4; j++) {
      let X = 0.82 + j * 0.49,
        col = ['#8ffffc', '#ffa5dd', '#ad8bff', '#ffbf58'][j]
      bottles(p, X, 1.067, -0.712, col, 1.13 + 0.28 * sin(j * 4))
      lamp(p, X, 1.356, -0.552, 0.789, col)
    }
  if (i == 2) for (let j = 0; j < 2; j++) gift(p, 1 + j * 0.874, 1.06, -0.735, colors[j])
  if (i == 3) {
    ball(p, 1.63, 1.553, -0.856, 0.411, 0x236b81)
    star(p, 1.63, 1.606, -0.42, 0.283)
  }
  if (native) {
    let l = new T.PointLight([0xffac5a, 0x9789ff, 0xff8051, 0x4dffd0][i], 13, 7)
    put(p, l, 2, 2.8, 0.2)
  }
}
shop(-10, 6, 0.82, 0)
shop(10, 6, -0.82, 1)
shop(-8, -10, 0.52, 2)
shop(8, -10, -0.52, 3)
for (let k of [-1, 1]) {
  for (let j of [-17, -3, 10, 18]) {
    let x = k * (j == 10 ? 4.24 : j == -3 ? 3.95 : 5)
    let post = group(world, x, 0, j)
    obj(post, D, 0, 1.55, 0, 0.068, 3.1, 0.068, black)
    for (let [y, w, h, c] of [
      [0.24, 0.191, 0.5, black],
      [0.52, 0.149, 0.095, gold],
      [2.732, 0.173, 0.102, gold],
      [2.805, 0.29, 0.091, black],
      [3.587, 0.289, 0.095, black],
    ])
      obj(post, D, 0, y, 0, w, h, w, c)
    obj(post, D, 0, 3.2, 0, 0.223, 0.723, 0.223, light)
    for (let u = 0; u < 5; u++)
      box(post, 0.22 * sin(u * 1.257), 3.2, 0.22 * cos(u * 1.257), 0.036, 0.76, 0.036, black)
    cone(post, 0, 3.78, 0, 0.411, 0.389, black)
    cone(post, 0, 3.85, 0, 0.371, 0.359, snow)
    ball(post, 0, 4.031, 0, 0.078, gold)
    lamp(post, 0, 3.2, 0.29, 3.78)
    lamp(post, 0, 3.2, 0.234, 1.3)
    for (let l of [-1, 1]) ball(post, l * 0.13, 2.526, 0.091, 0.18, red, 0.111, 0.081).rotation.z = l * 0.47
    puff(post, 0, 0, 0.54)
    shadow(post, 0, 0, 0.65)
  }
  for (let j = 0; j < 39; j++) {
    let x = k * (2.393 + j * 0.248),
      y = 6.05 + 0.091 * (Math.abs(x) - 7) ** 2
    ball(world, x, y, 11, 0.061, j % 2 ? light : gold)
    if (j % 2 == 1) lamp(world, x, y, 11, 0.81)
    box(world, x, y + 0.128, 11, 0.34, 0.022, 0.023, wood).rotation.z = k * (Math.abs(x) - 7) * 0.18
    if (j % 8 == 0) star(world, x, y - 0.284, 11, 0.13)
  }
  for (let j = 0; j < 7; j++) if (j !== 3) tree(world, k * (16 + r() * 4), -16 + j * 5, 4 + r() * 5)
  for (let j = 0; j < 10; j++) puff(world, k * (4.74 + r()), 9 + j * 0.99, 0.55 + r() * 0.9)
  for (let j = 0; j < 6; j++) {
    let o = group(world, k * 5.19, 0, 11 + j * 1.2)
    box(o, 0, 0.48, 0, 0.146, 0.98, 0.146, wood)
    ball(o, 0, 0.99, 0, 0.16, snow, 0.118)
    for (let y of [0.48, 0.8]) box(o, 0, y, 0.59, 0.1, 0.116, 1.21, wood)
    ball(o, 0, 0.879, 0.59, 0.09, snow, 0.052, 0.662)
    lamp(o, 0, 0.82, 0, 0.622)
    ball(o, 0, 0.822, 0, 0.096, light)
  }
}
const snowman = doll(-2.87, 9.32, 'snow', snow, 0.24)
const deerGuide = doll(2.94, 9.09, 'deer', 0, -0.408)
const santaDoll = doll(-1.53, 5, 'santa', 0, 0.24)
const postRabbit = doll(4, -4, 'rabbit', snow)
let courier = doll(-3, 6.88, 'bear', 0xbb7343)
gift(courier, 0, 0.41, 0.6, green)
gift(sled, -1.56, 0.26, 0, green).scale.setScalar(0.58)
gift(sled, -0.39, 0.26, 0, red).scale.setScalar(0.72)

function bottles(p, X, Y, Z, col, d) {
  let g = group(p, X, Y, Z)
  g.scale.setScalar(d)
  let tint = new T.Color(col).multiplyScalar(0.69).getHex()
  ball(g, 0, 0.191, 0, 0.155, tint, 0.19, 0.15)
  obj(g, D, 0, 0.405, 0, 0.061, 0.169, 0.061, tint)
  obj(g, D, 0, 0.501, 0, 0.074, 0.065, 0.074, 0xc27f4d)
  obj(g, D, 0, 0.432, 0, 0.068, 0.022, 0.068, gold)
  ball(g, 0, 0.172, 0.043, 0.141, col, 0.109, 0.132)
  ball(g, -0.061, 0.249, 0.144, 0.024, '#fff9ec', 0.059, 0.015).rotation.z = -0.28
  ball(g, 0.061, 0.139, 0.174, 0.013, light)
}
function stock(p, i) {
  let juice = ['#ff6790', '#52f7ef', '#a679ff', '#ffb43b', '#769aff']
  for (let j = 0; j < 3; j++) {
    let y = 1 + j * 0.91
    box(p, 0, y, -2.7, 7, 0.132, 0.51, wood)
    box(p, 0, y + 0.035, -2.423, 7, 0.04, 0.04, gold)
    for (let t = -5; t <= 5; t++) {
      let x = t * 0.59,
        Q = group(p, x, y + 0.071, -2.565),
        k = Math.abs(t + j * 3),
        col = juice[k % 5]
      if (i == 1) {
        bottles(Q, 0, 0, 0, col, 0.8 + 0.64 * r())
        if (k % 3 == 0) lamp(Q, 0, 0.29, 0.23, 1.37, col)
      }
      if (i == 0) {
        obj(Q, D, 0, 0.028, 0, 0.252, 0.05, 0.252, 0xfff1d6)
        for (let l = 0; l < (k % 4) + 1; l++)
          obj(Q, D, 0, 0.106 + l * 0.094, 0, 0.179, 0.085, 0.179, l % 2 ? 0x9e452c : 0xe79842)
        ball(Q, 0, 0.167 + (k % 4) * 0.094, 0, 0.164, 0xffedc5, 0.056)
        ball(Q, 0, 0.24 + (k % 4) * 0.094, 0, 0.056, red)
      }
      if (i == 2) gift(Q, 0, 0, 0, colors[k % 4]).scale.setScalar(0.46 + r() * 0.266)
      if (i == 3) {
        box(Q, 0, 0.307, 0, 0.585, 0.635, 0.31, 0x703e38)
        box(Q, 0, 0.321, 0.159, 0.497, 0.486, 0.037, 0x381f31)
        for (let h = 0; h < (k % 4) + 1; h++)
          box(Q, 0, 0.15 + h * 0.076, 0.22, 0.412, 0.062, 0.247, h % 2 ? 0xffebcf : 0xfffbec)
        box(Q, 0, 0.593, 0.19, 0.226, 0.061, 0.051, gold)
      }
    }
  }
  for (let j = 0; j < 30; j++) {
    let x = j * 0.22 - 3.2,
      y = 3.64 + 0.141 * cos(x * 3)
    ball(p, x, y, -2.371, 0.084, green)
    if (j % 2) {
      ball(p, x, y - 0.094, -2.29, 0.04, light)
      lamp(p, x, y - 0.095, -2.28, 0.55)
    }
  }
  for (let j = 0; j < 4; j++) box(p, 0, 3.695, -2.36 + j * 1.46, 7.69, 0.26, 0.183, wood)
}
let carouselRoot,
  horseSeats,
  clockRoot,
  horseAngle = 0
function fair() {
  let pavilion = group(world, 12, 0, 15),
    ride = group(S, 12, 0, 15)
  shadow(pavilion, 0, 0, 4)
  for (let [h, w, l, c] of [
    [0.13, 3.15, 0.26, wood],
    [0.29, 3, 0.115, gold],
    [0.4, 2.964, 0.16, red],
    [2.19, 0.433, 3.54, 0xd09b45],
    [3.88, 3.144, 0.42, red],
    [4.15, 3.28, 0.134, gold],
  ])
    obj(pavilion, D, 0, h, 0, w, l, w, c)
  cone(pavilion, 0, 5.064, 0, 3.48, 1.8, red)
  cone(pavilion, 0, 5.29, 0, 3.078, 1.696, snow)
  // The software renderer draws capped cylinders as ellipses, which occlude an interior camera.
  for (const mesh of pavilion.children) if (mesh.scale.x > 2.9) mesh.userData.fairShell = true
  star(pavilion, 0, 6.609, 0, 0.57)
  // Carved scalloped valance, brass ribs and pendant stars.
  for(let j=0;j<12;j++){
    const panel=group(pavilion,0,0,0)
    panel.rotation.y=j*pi/6
    const dye=j%2?0x12675e:0xb32245
    ball(panel,0,3.795,3.132,.861,0xd59748,.346,.113)
    ball(panel,0,3.831,3.175,.811,dye,.322,.102)
    star(panel,0,3.805,3.301,.174)
    for(let k of [-1,1]){
      ball(panel,k*.44,3.772,3.269,.056,light)
      ball(panel,k*.624,3.846,3.246,.04,gold)
    }
    const rib=group(panel,0,0,0)
    rib.rotation.y=pi/12
    braid(rib,[[0,4.16,3.49],[0,4.94,2.074],[0,5.67,.867],[0,6.14,0]],.04,0xe6b35a)
    obj(rib,D,0,3.59,3.146,.016,.47,.016,gold)
    ball(rib,0,3.339,3.146,.08,light,.122,.08)
    ball(panel,0,2.11,.426,.108,dye,1.42,.093)
    for(let y of [.72,3.48])ball(panel,0,y,.494,.084,gold)
  }
  obj(pavilion,D,0,6.246,0,.05,.68,.05,gold)
  ball(pavilion,0,6.114,0,.196,0xda9239)
  let mounts = []
  for (let j = 0; j < 36; j++) {
    let a = (j * pi) / 18,
      o = group(pavilion, 3.166 * cos(a), 3.88, 3.166 * sin(a))
    ball(o, 0, 0, 0, 0.091, light)
    if (j % 2 == 0) lamp(o, 0, 0, 0, 0.95)
    if (j % 6) continue
    let pole = group(ride, 2.11 * cos(a), 0, 2.11 * sin(a))
    pole.rotation.y = -a
    obj(pole, D, -0.288, 2.085, 0, 0.045, 3.25, 0.045, gold)
    let animal = group(pole, 0, 1.57, 0)
    mounts.push(animal)
    const n=(j/6)%3, hide=[0xffeed9,0xf5c38c,0xe5f5ff][n],
      mane=[0x982743,0x8a4434,0x317673][n], velvet=[0xd52049,0x29508e,0x109883][n]
    for(const y of [.54,.68,3.23,3.47,3.57])
      ball(pole,-.288,y,0,.082,y===3.47?velvet:gold,.063,.082)
    ball(animal,0,0,0,.275,hide,.313,.59)
    ball(animal,0,.352,.387,.199,hide,.45,.203).rotation.x=.31
    ball(animal,0,.631,.562,.212,hide,.237,.281)
    ball(animal,0,.521,.78,.175,0xffc7ac,.139,.166)
    ball(animal,0,.206,-.068,.304,0xd89a37,.158,.365)
    ball(animal,0,.235,-.068,.314,velvet,.146,.34)
    ball(animal,0,.331,-.085,.25,0x5d2435,.092,.271)
    for(let i=0;i<7;i++){
      const u=i/6
      ball(animal,0,.309+.52*u,.167+.24*u*u,.124,mane,.119,.122)
      ball(animal,0,.075-.496*u,-.48-.307*u-.058*sin(u*pi),.099+.041*sin(u*pi),mane,.118,.098)
    }
    ball(animal,0,.02,-.58,.128,gold,.04,.109)
    for(let k of [-1,1]){
      ball(animal,k*.182,.658,.664,.046,black,.055,.04)
      ball(animal,k*.207,.676,.686,.015,light)
      ball(animal,k*.081,.548,.918,.022,wood,.014,.014)
      ball(animal,k*.121,.861,.495,.061,hide,.137,.061).rotation.z=-k*.27
      ball(animal,k*.121,.867,.449,.039,0xee9793,.091,.022)
      ball(animal,k*.208,.594,.554,.044,gold)
      braid(animal,[[k*.192,.78,.524],[k*.212,.59,.56],[k*.17,.494,.766],[0,.66,.784]],.019,velvet)
      braid(animal,[[k*.178,.487,.755],[k*.25,.252,.35],[k*.21,.38,.082]],.014,wood)
      ball(animal,k*.279,.118,-.06,.044,velvet,.171,.224)
      ball(animal,k*.323,.11,-.06,.021,gold,.069,.069)
      for(let l of [-1,1]){
        const limb=group(animal,k*.147,-.103,l*.316)
        limb.rotation.x=-l*.74+k*.29
        ball(limb,0,-.116,0,.098,hide,.213,.108)
        const shin=group(limb,0,-.259,0)
        shin.rotation.x=.71
        ball(shin,0,-.12,0,.066,hide,.178,.073)
        ball(shin,0,-.223,0,.086,gold,.034,.086)
        ball(shin,0,-.286,.016,.09,wood,.069,.109)
      }
    }
  }
  let clock = group(world, -12, 0, 15)
  clock.rotation.y = 2.3
  box(clock, 0, 3.704, 0, 3, 7.42, 3, 0x643663)
  for (let j = 0; j < 4; j++) {
    let side = group(clock, 0, 0, 0)
    side.rotation.y = (j * pi) / 2
    ball(side, 0, 5.957, 1.52, 1.18, 0xbd7540, 1.18, 0.12)
    ball(side, 0, 5.957, 1.588, 1.003, light, 1.003, 0.11)
    for (let k = 0; k < 12; k++)
      ball(side, 0.809 * sin((k * pi) / 6), 5.957 + 0.809 * cos((k * pi) / 6), 1.725, 0.054, wood)
    box(side, 0.17, 6.22, 1.748, 0.082, 0.703, 0.069, black).rotation.z = -0.576
    box(side, -0.296, 6.084, 1.747, 0.704, 0.078, 0.072, black).rotation.z = -0.394
    for (let k of [-1, 1]) {
      box(side, k * 1.318, 3.65, 1.49, 0.155, 7.37, 0.173, 0xc6854d)
      for (let l of [1.23, 3.19]) box(side, k * 0.644, l, 1.51, 0.589, 1.17, 0.048, light)
    }
    lamp(side, 0, 5.911, 1.805, 4)
  }
  for (let j of [0, 2.23, 4.37, 7.53]) box(clock, 0, j, 0, 3.49, 0.245, 3.49, snow)
  cone(clock, 0, 9.647, 0, 2.57, 4.31, 0x21426a)
  cone(clock, 0, 10.12, 0, 2.21, 3.888, snow)
  star(clock, 0, 12.397, 0, 0.591)
  carouselRoot = ride
  horseSeats = mounts
  clockRoot = clock
  return (t, dt) => {
    horseAngle -= dt * (riding === 5 ? (fastHorse ? 0.77 : 0.412) : 0.28)
    ride.rotation.y = horseAngle
    mounts.forEach((o, i) => (o.position.y = 1.692 + 0.241 * sin(-horseAngle * 5.3 + i)))
  }
}
const turnFair = fair()
// Local x runs along the width of the island, -z points away from town.
const areas = [
  { name: '星愿广场', x: 0, z: 0, h: 0, r: 28, a: 0 },
  { name: '星愿城堡', x: 0, z: -76, h: 15, r: 24, a: 0, tint: '#ffcf8d', verb: '点亮星愿穹顶' },
  { name: '冰湖乐园', x: 76, z: 0, h: -5, r: 24, a: -pi / 2, tint: '#8dfaff', verb: '乘坐极光摩天轮' },
  { name: '月光车站', x: 0, z: 76, h: 4.08, r: 24, a: pi, tint: '#fdb695', verb: '搭乘环岛列车' },
  { name: '姜饼风车村', x: -76, z: 0, h: 7, r: 24, a: pi / 2, tint: '#ffb9c6', verb: '让糖霜飘满村庄' },
]
const bridges = [],
  blocks = [],
  spinners = [],
  towns = []

const localXZ = (i, u, v) => {
  let A = areas[i]
  return [A.x + u * cos(A.a) + v * sin(A.a), A.z - u * sin(A.a) + v * cos(A.a)]
}
function obstacle(i, u, v, w, d) {
  let [x, z] = localXZ(i, u, v)
  blocks.push({ x, z, w: i % 2 ? w : d, d: i % 2 ? d : w })
}
function slope(t) {
  return Math.min(1, Math.max(0, (t - 28) / 24))
}
function landscape(x, z) {
  let m = Math.max(Math.abs(x), Math.abs(z)),
    n = Math.min(Math.abs(x), Math.abs(z))
  let i = Math.abs(x) > Math.abs(z) ? (x > 0 ? 2 : 4) : z < 0 ? 1 : 3
  if (Math.hypot(x, z) < 27.62) return 0
  if (Math.hypot(m - 76, n) < 23.68) return areas[i].h
  if (n <= 2.61 && m < 53.5) return areas[i].h * slope(m)
  return null
}
function district(x, z) {
  return areas.findIndex((a) => Math.hypot(x - a.x, z - a.z) < a.r)
}
function localPos(i, u, v) {
  let [x, z] = localXZ(i, u, v)
  return new T.Vector3(x, areas[i].h, z)
}
function post(p, x, y, z, high = false) {
  let h = high ? 3.24 : 1.22
  obj(p, D, x, y + h * 0.5, z, 0.093, h, 0.093, 0x392039)
  obj(p, D, x, y + h - 0.17, z, 0.132, 0.072, 0.132, gold)
  ball(p, x, y + h + 0.08, z, high ? 0.236 : 0.148, light, high ? 0.333 : 0.142)
  if (high) {
    cone(p, x, y + h + 0.542, z, 0.379, 0.36, 0x36233c)
    ball(p, x, y + h + 0.791, z, 0.079, gold)
  }
  lamp(p, x, y + h + 0.091, z, high ? 3.59 : 1.63)
}
function causeway(i) {
  Aurora.deck(i, areas[i].a, areas[i].h)
}
function pine(p, x, z, h) {
  tree(p, x, z, h)
}
function chalet(parent, x, z, a, scale, tint, roofCol) {
  let p = group(parent, x, 0, z)
  p.rotation.y = a
  p.scale.setScalar(scale)
  box(p, 0, 2.41, 0, 4.1, 4.82, 3.67, tint)
  for (let k of [-1, 1]) {
    box(p, k * 1.166, 5.51, 0, 3.32, 0.482, 4.454, roofCol).rotation.z = -k * 0.724
    box(p, k * 1.166, 5.778, 0, 3.43, 0.244, 4.535, snow).rotation.z = -k * 0.724
    box(p, k * 1.867, 2.365, 1.893, 0.164, 4.73, 0.186, wood)
    for (let j = 0; j < 7; j++) {
      let u = j * 0.367
      ball(p, k * u, 6.31 - u * 0.883, 2.236, 0.077, light)
    }
    for (let j of [1.26, 3.512]) {
      box(p, k * 1.206, j, 1.923, 0.812, 1.23, 0.109, 0x754454)
      const at = p.localToWorld(new T.Vector3(k * 1.206, j, 2.09))

      const facing = Math.atan2(
        new T.Vector3(0, 0, 1).transformDirection(p.matrixWorld).x,
        new T.Vector3(0, 0, 1).transformDirection(p.matrixWorld).z,
      )
      Aurora.shopfront(at.x, at.y, at.z, facing, 0.83 * scale, 1.25 * scale, 'pane')
      lamp(p, k * 1.206, j, 2.14, 2.21, '#f59b42')
      box(p, k * 1.206, j, 2.007, 0.074, 1.228, 0.056, wood)
      box(p, k * 1.206, j, 2.016, 0.815, 0.066, 0.056, wood)
      box(p, k * 1.206, j - 0.65, 2.005, 1.007, 0.132, 0.291, snow)
    }
    box(p, k * 2.066, 2.93, 0, 0.108, 1.283, 1.395, light)
    box(p, k * 1.195, 2.968, -1.87, 0.901, 1.314, 0.109, light)
    box(p, k * 1.195, 2.968, -1.966, 0.083, 1.332, 0.083, wood)
    box(p, k * 1.195, 2.968, -1.972, 0.924, 0.097, 0.087, wood)
  }
  box(p, 0, 2.42, 1.91, 4.16, 0.183, 0.224, wood)
  box(p, 0, 1.118, 1.879, 1.095, 2.236, 0.197, wood)
  ball(p, 0, 1.616, 1.99, 0.314, gold, 0.314, 0.059)
  ball(p, 0, 5, 1.87, 0.472, light, 0.472, 0.091)
  box(p, 1.307, 6.252, -0.66, 0.552, 2.136, 0.708, wood)
  box(p, 1.307, 7.328, -0.66, 0.76, 0.176, 0.904, snow)
  lamp(p, 0, 3.358, 2.33, 4.217)
}
function makeBase(i) {
  let A = areas[i],
    p = group(world, A.x, A.h, A.z)
  p.rotation.y = A.a
  towns[i] = p
  let o = obj(p, D, 0, -1.22, 0, A.r, 2.44, A.r, 0xb9c6ee)
  o.geometry = new T.CylinderGeometry(1, 0.879, 1, 80)
  o.userData.ground = true
  let snowcap = plane(p, 0, 0.008, 0, A.r * 2, A.r * 2, ground)
  snowcap.rotation.x = -pi / 2
  snowcap.geometry = floor.geometry
  snowcap.material.transparent = false
  snowcap.userData.ground = true
  for (let j = 0; j < 32; j++) {
    let a = (j * pi) / 16,
      w = A.r - 0.5
    if (Math.min(j, 32 - j) > 1)
      ball(p, w * sin(a), -2.49, w * cos(a), 2.98 + 1.6 * r(), 0xb2b9ef, 1.891 + 1.38 * r()).userData.rim =
        true
    if (j && j % 3 === 1 && j !== 16) pine(p, 21 * sin(a), 21 * cos(a), 5 + r() * 6)
  }
  const theme = [
    [],
    [0x5a568e, 0x434990, 0x467199],
    [0x226d89, 0x4875a8, 0x466194],
    [0x934135, 0x9a3045, 0x175e52],
    [0xb65342, 0xab465c, 0xbb752e],
  ][i]
  for (let k of [-1, 1]) {
    for (let n = 0; n < 3; n++) {
      let u = k * (9.5 + n * 2.33),
        v = 15 - n * 6.55,
        scale = 1 + n * 0.122
      chalet(p, u, v, -k * 1.135, scale, theme[n], i === 4 ? 0x9e3247 : 0x452358)
      obstacle(i, u, v, 4.36 * scale, 5 * scale)
    }
    for (let v of [16, 8, 0, -8]) post(p, k * 4.96, 0, v, true)
    for (let n = 0; n < 3; n++) pine(p, k * (6.54 + n * 2), 11.68 - n * 6.6, 4 + n * 0.928)
  }
  causeway(i)
}
for (let i = 1; i <= 4; i++) makeBase(i)
const beacons = []

function masonry(mill) {
  return paint(1536, 1024, (a) => {
    const g = a.createLinearGradient(0, 0, 0, 1024)
    g.addColorStop(0, mill ? '#853a29' : '#544273')
    g.addColorStop(0.32, mill ? '#b7643d' : '#ad82a1')
    g.addColorStop(0.72, mill ? '#9a3c27' : '#8268a4')
    g.addColorStop(1, mill ? '#7d2629' : '#443d74')
    a.fillStyle = g
    a.fillRect(0, 0, 1536, 1024)
    for (let j = 0; j < 48; j++)
      for (let i = -1; i < 25; i++) {
        a.fillStyle = j % 2 ? '#ffffff12' : '#3116311a'
        a.fillRect(i * 64 + (j % 2) * 32, j * 21.333, 62, 19)
      }
    for (let i = 0; i < 12; i++) {
      const x = 64 + i * 128
      for (let y of [12, 85, 387, 707, 957]) {
        a.fillStyle = '#40224e'
        a.fillRect(x - 65, y, 130, 23)
        a.fillStyle = '#cd945d'
        a.fillRect(x - 65, y, 130, 10)
        a.fillStyle = '#ffe5ad'
        a.fillRect(x - 65, y, 130, 3)
        sparkleTrim(a, x, y + 5, 8)
      }
      a.fillStyle = '#28183550'
      a.fillRect(x - 62, 0, 12, 1024)
      a.fillStyle = '#ffdba946'
      a.fillRect(x - 62, 0, 4, 1024)
      for (let y of [232, 554, 842]) {
        if (mill && y === 842) continue
        wash(a, x, y, 129, '#ff9859', 0.54)
        for (const [w, h, c] of [
          [37, 111, '#facc8c'],
          [33, 106, '#492544'],
          [26, 95, '#ffab48'],
          [21, 88, '#fff7bc'],
        ]) {
          a.fillStyle = c
          a.beginPath()
          a.moveTo(x - w, y + h)
          a.lineTo(x - w, y - h * 0.47)
          a.quadraticCurveTo(x - w, y - h * 0.78, x, y - h)
          a.quadraticCurveTo(x + w, y - h * 0.78, x + w, y - h * 0.47)
          a.lineTo(x + w, y + h)
          a.fill()
        }
        a.fillStyle = '#9c5339'
        a.fillRect(x - 2, y - 81, 4, 175)
        a.fillRect(x - 28, y - 26, 56, 5)
        a.fillRect(x - 28, y + 35, 56, 5)
        a.fillStyle = '#fff2eb'
        a.fillRect(x - 44, y + 103, 88, 8)
        sparkleTrim(a, x, y - 121, 12)
      }
    }
  })
}
function sparkleTrim(a, x, y, d) {
  a.fillStyle = '#fff4bd'
  a.beginPath()
  a.moveTo(x, y - d)
  a.lineTo(x + d * 0.54, y)
  a.lineTo(x, y + d)
  a.lineTo(x - d * 0.54, y)
  a.fill()
}
const bricks = masonry(false),
  ginger = masonry(true)
function towerWall(q, y, r, height, mat) {
  const wall = obj(q, D, 0, y, 0, r, height, r, 0xffffff)
  wall.material = new T.MeshBasicMaterial({ map: mat })
  wall.userData.masonry = true
  return wall
}
function turret(p, x, z, h, r, c) {
  const q = group(p, x, 0, z)
  towerWall(q, h / 2, r, h, bricks)
  for (let y of [0.04, 0.97, 1]) obj(q, D, 0, h * y, 0, r * 1.09, 0.22, r * 1.09, y === 1 ? snow : 0xce9d61)
  for (let j = 0; j < 4; j++) {
    let y = h * (1 + j * 0.097),
      w = r * (1.31 - j * 0.285)
    cone(q, 0, y + h * 0.195, 0, w, h * 0.408, j % 2 ? 0x485497 : 0x36407e)
    obj(q, D, 0, y, 0, w, 0.105, w, j % 2 ? 0xe6add0 : 0xffc883)
  }
  for (let k = 0; k < 12; k++) {
    const v = (k * pi) / 6
    ball(q, 1.25 * r * sin(v), h + 0.03, 1.25 * r * cos(v), 0.088, light)
  }
  star(q, 0, h * 1.69, 0, r * 0.186)
  beacons.push(lamp(q, 0, h * 0.77, r + 0.27, 5, '#ffb659'))
}
function castle(p) {
  for (let k of [-1, 1]) {
    turret(p, 9.64 * k, -7, 10.87, 2.16, 0x7870b0)
    turret(p, 5.72 * k, -12, 16.16, 2.31, 0x74629a)
    turret(p, 4.79 * k, -4, 8.85, 1.68, 0x9589c5)
    box(p, 6.62 * k, 2.64, -8, 8.113, 5.28, 2.96, 0x65568d)
    box(p, 6.62 * k, 5.28, -8, 8.22, 0.289, 3.24, snow)
    for (let j = 0; j < 7; j++) box(p, k * (3.43 + j), 5.82, -7.03, 0.54, 1.108, 0.753, 0x8079a6)
    obstacle(1, k * 7.37, -8.83, 9, 11.8)
  }
  turret(p, 0, -13.784, 21, 3.145, 0x64578a)
  obstacle(1, 0, -13, 6.44, 7.9)
  box(p, 0, 6.458, -6.711, 7.75, 2.18, 3.88, 0x73689d)
  box(p, 0, 7.69, -6.711, 8.38, 0.313, 4.02, snow)
  for (let j = -8; j <= 8; j++) ball(p, j * 0.33, 5.61 - j * j * 0.028, -4.727, 0.121, gold)
  let globe = group(p, 0, 2.23, 1.27)
  obj(p, D, 0, 0.326, 1.27, 1.746, 0.652, 1.746, 0x755485)
  star(globe, 0, 0, 0, 0.83)
  for (let j = 0; j < 3; j++) {
    let hoop = group(globe, 0, 0, 0)
    hoop.rotation.z = (j * pi) / 3
    for (let l = 0; l < 44; l++)
      ball(
        hoop,
        1.586 * sin((l * pi) / 22),
        1.586 * cos((l * pi) / 22),
        0,
        l % 6 ? 0.046 : 0.127,
        j % 2 ? light : gold,
      )
    hoop.traverse((o) => (o.userData.live = true))
    spinners.push((t) => (hoop.rotation.y = t * 0.568 + j))
  }
  obstacle(1, 0, 1.27, 3.337, 3.337)
}
castle(towns[1])
function mill(p, x, z, s) {
  let q = group(p, x, 0, z)
  q.scale.setScalar(s)
  towerWall(q, 4, 2.214, 8, ginger)
  for (let j = 0; j < 5; j++) obj(q, D, 0, 1 + j * 1.64, 0, 2.247, 0.182, 2.247, creamColor)
  cone(q, 0, 9.36, 0, 3.177, 3.584, red)
  cone(q, 0, 9.76, 0, 2.86, 3.366, snow)
  box(q, 0, 1.47, 2.214, 1.48, 2.94, 0.137, wood)
  ball(q, 0, 2.132, 2.311, 0.49, light, 0.49, 0.07)
  let g = group(q, 0, 7.432, 2.778)
  for (let j = 0; j < 4; j++) {
    let b = group(g, 0, 0, 0)
    b.rotation.z = (j * pi) / 2
    box(b, 0, 2.556, 0, 0.167, 5.11, 0.156, wood)
    box(b, 0.47, 3.227, 0, 0.82, 3.675, 0.12, 0xffdd96)
    for (let k = 0; k < 6; k++) box(b, 0.47, 1.697 + 0.601 * k, 0.095, 0.935, 0.125, 0.097, red)
  }
  ball(g, 0, 0, 0.138, 0.417, gold)
  g.traverse((o) => (o.userData.live = true))
  spinners.push((t) => (g.rotation.z = -t * 0.386))
  obstacle(4, x, z, 4.58 * s, 4.632 * s)
}
const creamColor = 0xffedc2
mill(towns[4], 0, -9, 1.53)
mill(towns[4], -12, -7, 0.89)
mill(towns[4], 12, -7, 0.89)
for (let k of [-1, 1])
  for (let j = 0; j < 6; j++) {
    let x = k * (3.83 + 0.343 * sin(j)),
      z = 12 - j * 2.69,
      g = group(towns[4], x, 0, z)
    for (let l = 0; l < 13; l++) obj(g, D, 0, 0.101 + l * 0.202, 0, 0.127, 0.203, 0.127, l % 2 ? red : snow)
    for (let l = 0; l <= 12; l++)
      ball(
        g,
        k * (0.439 - 0.439 * cos((l * pi) / 12)),
        2.627 + 0.439 * sin((l * pi) / 12),
        0,
        0.135,
        l % 2 ? red : snow,
      )
    lamp(g, 0, 2.684, 0, 1.498)
  }
const wheel = group(towns[2], 0, 10.6, -8),
  cabins = []
for (let k of [-1, 1])
  box(towns[2], k * 2.253, 5.314, -8.544, 0.51, 11.68, 0.669, 0x193972).rotation.z = k * 0.408
for (let j = 0; j < 14; j++) {
  let a = (j * pi) / 7,
    q = group(wheel, 0, 0, 0)
  q.rotation.z = a
  box(q, 0, 4.561, 0, 0.118, 9.174, 0.135, 0x364586)
  box(q, 2.006, 8.807, 0, 4.105, 0.163, 0.215, gold).rotation.z = -pi / 14
  for (let l = 0; l < 7; l++)
    ball(q, 9 * sin((l * pi) / 49), 9 * cos((l * pi) / 49), 0.167, 0.098, l % 2 ? light : '#8ffcff')
  box(q, 1.7, 7.55, -0.12, 3.52, 0.071, 0.08, 0xcf905b).rotation.z = -pi / 14
  lamp(q, 0, 7.7, 0.24, 1.38, '#4eddff')
  let car = group(q, 0, 9, 0.792)
  cabins.push(car)
  let tint = [0x285d96, red, 0x267977, 0xa459a8][j % 4]
  obj(car, D, 0, -0.718, 0, 0.821, 0.606, 0.821, tint)
  for (let k of [-1, 1]) box(car, k * 0.693, 0.053, 0, 0.065, 1.21, 0.077, wood)
  cone(car, 0, 0.823, 0, 0.986, 0.54, tint)
  obj(car, D, 0, -0.436, 0, 0.831, 0.063, 0.831, gold)
  obj(car, D, 0, -0.98, 0, 0.794, 0.065, 0.794, gold)
  cone(car, 0, 0.911, 0, 0.864, 0.511, snow)
  for (let j = -2; j <= 2; j++) ball(car, j * 0.274, -0.708, 0.8 - 0.055 * j * j, 0.059, light)
  ball(car, 0, 0.553, 0, 0.253, light)
  lamp(car, 0, 0.553, 0, 2.65)
}
star(wheel, 0, 0, 0.35, 1.12)
wheel.traverse((o) => (o.userData.live = true))
spinners.push((t) => {
  wheel.rotation.z = (riding === 2 ? rideTime : t) * 0.184
  cabins.forEach((c, i) => (c.rotation.z = -wheel.rotation.z - (i * pi) / 7))
})
obstacle(2, 0, -8, 10, 3.25)
const rink = obj(towns[2], D, 0, 0.024, 4.6, 7.44, 0.052, 7.44, 0x73d8ee)
rink.userData.rink = true
for (let j = 0; j < 52; j++)
  ball(
    towns[2],
    7.51 * cos((j * pi) / 26),
    0.078,
    4.6 + 7.51 * sin((j * pi) / 26),
    0.121,
    j % 2 ? light : '#91efff',
  )
// Elevated railway. The route clears the castle spires and returns to the platform.
function railPos(a) {
  return new T.Vector3(94 * sin(a), 4.52 + 41.6 * (1 - cos(a)), 94 * cos(a))
}
function beam(p, A, B1, width, h, c) {
  let v = B1.clone().sub(A),
    m = A.clone().lerp(B1, 0.5)
  let o = box(p, m.x, m.y, m.z, width, h, v.length() + 0.04, c)
  o.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), v.normalize())
  return o
}
for (let j = 0; j < 128; j++) {
  let a = (j * pi) / 64,
    b = ((j + 1) * pi) / 64,
    v = railPos(a)
  beam(world, v, railPos(b), 2.136, 0.349, 0x43284b)
  for (let k of [-1, 1])
    beam(
      world,
      v.clone().add(new T.Vector3(k * 0.746 * sin(a), 0.215, k * 0.746 * cos(a))),
      railPos(b).add(new T.Vector3(k * 0.746 * sin(b), 0.215, k * 0.746 * cos(b))),
      0.107,
      0.103,
      gold,
    )
  ball(world, v.x, v.y - 0.38, v.z, 0.28, light)
  if (j % 3 === 0) lamp(world, v.x, v.y - 0.48, v.z, 3.4)
  if (j % 8 === 0) {
    box(world, v.x, v.y - 1.051, v.z, 0.055, 1.83, 0.055, gold)
    star(world, v.x, v.y - 2.42, v.z, 0.643)
  }
}
for (let k of [-1, 1]) {
  chalet(towns[3], k * 10, -9, k * 0.189, 1.422, 0x853b42, 0x215548)
  obstacle(3, k * 10, -9, 6.64, 6.6)
  for (let n = -2; n <= 2; n++) box(towns[3], n * 3.585, 2.13, -11 + 2 * k, 0.206, 4.3, 0.206, 0x622444)
  box(towns[3], 0, 4.658, -11 + k * 1.333, 16.437, 0.37, 3.343, 0x146463).rotation.x = k * 0.39
  box(towns[3], 0, 4.92, -11 + k * 1.333, 16.462, 0.18, 3.37, snow).rotation.x = k * 0.39
}
const train = []
for (let j = 0; j < 5; j++) {
  let t = group(S, 0, 0, 0)
  train.push(t)
  box(t, 0, 0.776, 0, 3.897, 0.518, 2.078, 0x41243c)
  box(t, 0, 1.838, 0, 3.684, 1.936, 2, j % 2 ? 0x137265 : 0xb52238)
  box(t, 0, 2.946, 0, 3.959, 0.272, 2.295, 0x193249)
  box(t, 0, 3.126, 0, 4.026, 0.126, 2.337, snow)
  for (let k of [-1, 1]) {
    box(t, 0, 1.427, k * 1.009, 3.698, 0.097, 0.073, gold)
    for (let u = -1; u <= 1; u++) box(t, u * 1.123, 2.127, k * 1.013, 0.889, 0.886, 0.057, light)
    for (let u of [-1, 1]) ball(t, 1.17 * u, 0.624, k * 0.887, 0.349, black, 0.349, 0.123)
  }
  if (!j) {
    obj(t, D, 1.414, 3.515, 0, 0.297, 0.926, 0.297, black)
    ball(t, 1.898, 1.978, 0, 0.431, light)
    lamp(t, 2.126, 1.978, 0, 3.413)
  }
}
const passengers = []
for (let i = 1; i < 5; i++)
  for (let j = 0; j < 3; j++) {
    let d = doll(0, 0, ['rabbit', 'bear', 'deer', 'snow'][(i + j) % 4], (i + j) % 4 === 1 ? 0xb9754f : snow)
    d.scale.setScalar(0.86 + 0.085 * j)
    passengers.push([d, i, j])
  }
const greeter = doll(-1.927, 38.4, 'deer', 0, 0.43)
greeter.position.y = landscape(-1.927, 38.4)
const helper = doll(2.146, 36.813, 'rabbit', snow, -0.355)
helper.position.y = landscape(2.146, 36.813)
gift(helper, 0, 0.44, 0.54, red)
let boarding = 0,
  riding = 0,
  rideTime = 0,
  rideYaw = 0,
  wishOn = false,
  sugar = false,
  railAngle = 0
function visit(i) {
  let [u, v] = localXZ(i, 0, i === 0 ? 15.8 : i === 3 ? 5 : 16.7)
  x = u
  z = v
  yaw = areas[i].a
  pitch = i === 0 ? 0.132 : i === 1 ? 0.448 : i === 2 ? 0.277 : 0.154
  mode = 0
  riding = 0
  near = -1
  update()
  dlg.close()
}
function animateRegion(t, dt) {
  if (riding) rideTime = t - boarding
  turnFair(t, dt)
  spinners.forEach((fn) => fn(t))
  if (riding === 3) railAngle = (rideTime * pi) / 19
  else railAngle = (t * 0.053) % (2 * pi)
  train.forEach((p, i) => {
    let a = railAngle - 0.044 * i
    p.position.copy(railPos(a))
    p.rotation.y = a
  })
  beacons.forEach((l, j) => {
    l.scale.setScalar(wishOn ? 19 + 5 * sin(3 * t + j) : 5)
    l.material.color.set(wishOn ? '#ff77ff' : '#ffad56')
  })
  for (let [p, i, j] of passengers) {
    let u = (j - 1) * 4,
      v = 8 + j * 2
    if (i === 2) {
      let a = t * 0.51 + (j * 2 * pi) / 3
      u = 4.276 * cos(a)
      v = 4.6 + 4.276 * sin(a)
      p.rotation.y = areas[i].a - a
      p.userData.walk = true
    } else {
      v = 8 + 3.32 * sin(t * 0.44 + i + j * 2)
      p.rotation.y = areas[i].a + (cos(t * 0.44 + i + j * 2) > 0 ? 0 : pi)
      p.userData.walk = true
    }
    p.position.copy(localPos(i, u, v))
  }
  if (riding === 2) {
    let a = rideTime * 0.184
    C.position.copy(localPos(2, -9 * sin(a), -6.69))
    C.position.y += 10.963 - 9 * cos(a)
    C.rotation.set(-0.338 + 0.228 * cos(a) + pitch, pi / 2 + rideYaw, 0, 'YXZ')
  } else if (riding === 3) {
    let A = railAngle
    C.position.copy(railPos(A))
    C.position.add(new T.Vector3(14 * sin(A), 11.7, 14 * cos(A)))
    C.rotation.set(-0.286 + pitch, A - 0.15 + rideYaw, 0, 'YXZ')
  }
  if (riding === 5) {
    const horse = horseSeats[horseIndex],
      heading = carouselRoot.rotation.y + horse.parent.rotation.y
    horse.getWorldPosition(C.position)
    C.position.y += 1.324
    C.position.x -= 0.44 * sin(heading)
    C.position.z -= 0.44 * cos(heading)
    C.rotation.set(-0.184 + pitch, heading + pi + rideYaw, 0, 'YXZ')
  }
  animateGifts(t)
  if (riding === 6) {
    const u = Math.min(1, rideTime / 44)
    const at = flightPath.getPointAt(u),
      forward = flightPath.getTangentAt(u)
    updateDispatch(at)
    sled.position.copy(at)
    sled.rotation.set(0, Math.atan2(-forward.z, forward.x), Math.asin(forward.y), 'YXZ')
    girl.position.copy(at).addScaledVector(forward, -1)
    girl.position.y = at.y + 0.22
    girl.rotation.y = sled.rotation.y + pi / 2
    girl.scale.setScalar(0.78)
    girl.visible = true
    C.position.copy(at).addScaledVector(forward, -9.2)
    C.position.y = at.y + 7.5
    C.position.x += 4.5 * forward.z
    C.position.z -= 4.5 * forward.x
    const bearing = Math.atan2(C.position.x - at.x, C.position.z - at.z)
    C.rotation.set(-0.474 + pitch, bearing + rideYaw, 0, 'YXZ')
  }
  if (riding && rideTime >= { 2: (2 * pi) / 0.184, 3: 38, 5: 60, 6: 44 }[riding]) endRide()
}
function endRide() {
  if (!riding) return
  const last = riding
  riding = 0
  rideYaw = 0
  fastHorse = false
  keys = {}
  $('ridepanel').hidden = true
  dispatch.hidden = true
  if (beforeRide) {
    ;[x, z, yaw, pitch, mode] = beforeRide
    beforeRide = null
  }
  if (last === 6) {
    girl.scale.setScalar(1)
    sled.rotation.y = 0
    if(rideTime>=44 || delivered.size===4){
      story.award(11,story.state.best===4?'四岛金牌邮差':'星光邮差',true)
      story.ending(delivered.size)
    }
    else story.notify('雪橇已返回广场 · 本次送达 ' + delivered.size + ' / 4 岛')
  }
  update()
}
function activity(i) {
  if (riding) {
    endRide()
    return
  }
  if (i === 2 || i === 3) beginRide(i)
  else if (i === 1 || i === 4) story.island(i)
}
// The four outer islands each get one drop window per flight.
const route = [2, 1, 4, 3],
  delivered = new Set(),
  falling = [],
  dispatch = $('dispatch')
let dropZone = 0
function updateDispatch(at) {
  const nearby = route.find((id) => Math.hypot(at.x - areas[id].x, at.z - areas[id].z) < 37)
  dropZone = nearby && !delivered.has(nearby) ? nearby : 0
  const left = route.filter((id) => !delivered.has(id))
  const title = dropZone
    ? '投递到' + areas[dropZone].name + '  ·  空格'
    : !left.length
      ? '四岛已送达  ✦'
      : nearby
        ? '已送到' + areas[nearby].name
        : '飞向下一站…'
  const label = delivered.size + '/4　' + title
  dispatch.disabled = !dropZone
  if (dispatch.textContent !== label) dispatch.textContent = label
}
function dropGift() {
  if (riding !== 6 || !dropZone) return
  const i = dropZone,
    from = sled.position.clone()
  from.y += 0.65
  const box = gift(S, from.x, from.y, from.z, colors[i - 1])
  box.scale.setScalar(1.42)
  falling.push({ box, from, to: localPos(i, 1.8, 9), start: clock.elapsedTime })
  delivered.add(i)
  dropZone = 0
  story.state.best = Math.max(story.state.best || 0, delivered.size)
  story.save()
  story.notify(
    delivered.size === 4 ? '四岛送达！获得金牌邮差印章' : '✦  ' + areas[i].name + ' 收到了你的礼物',
  )
}
dispatch.onclick = dropGift
function animateGifts(t) {
  for (let i = falling.length - 1; i >= 0; i--) {
    const { from, to, box, start } = falling[i],
      u = Math.min(1, (t - start) / 2.6)
    box.position.lerpVectors(from, to, u)
    box.position.y += 12 * u * (1 - u)
    box.rotation.y = u * 2 * pi
    if (u >= 1) {
      falling.splice(i, 1)
      remember(gifts8, box, 13)
    }
  }
}

let beforeRide = null,
  horseIndex = 0,
  fastHorse = false
const flightPath = new T.CatmullRomCurve3(
  [
    [0, 16, 20],
    [30, 24, 34],
    [70, 26, 18],
    [92, 24, -9],
    [57, 28, -51],
    [12, 44, -82],
    [-35, 41, -76],
    [-77, 29, -22],
    [-83, 23, 9],
    [-53, 25, 59],
    [-16, 23, 84],
    [15, 21, 76],
    [5, 23, 45],
    [0, 16, 20],
  ].map((a) => new T.Vector3(...a)),
)
function beginRide(i, index = 0) {
  if (riding) endRide()
  beforeRide = [x, z, yaw, pitch, mode]
  riding = i
  rideTime = 0
  boarding = clock.elapsedTime
  keys = {}
  drag = null
  rideYaw = 0
  pitch = 0
  mode = 0
  horseIndex = index
  fastHorse = false
  $('ridepanel').hidden = i !== 5
  $('faster').textContent = '加速'
  if (i === 6) {
    story.state.deliveries++
    delivered.clear()
    dispatch.hidden = false
    dispatch.disabled = true
  }
  if(i!==6) story.award(
    { 2: 6, 3: 7, 5: 4, 6: 11 }[i],
    {
      2: '极光乘客',
      3: '云端旅客',
      5: ['冬莓号', '蜜糖号', '薄荷号'][index],
      6: story.state.best === 4 ? '四岛金牌邮差' : '星光邮差',
    }[i],
  )
  update()
}
function navigate() {
  if (riding) endRide()
  dlg.className = ''
  let dots = areas
    .map(
      (A, i) =>
        '<button class="dest d' +
        i +
        '" data-area="' +
        i +
        '" style="--ink:' +
        (A.tint || '#ffe6ac') +
        '"><strong>' +
        A.name +
        '</strong><sub>' +
        ['圣诞集市', '星光穹顶', '摩天轮', '环岛列车', '糖霜风车'][i] +
        '</sub></button>',
    )
    .join('')
  panel('云上群岛', '选择落点，或沿着四座灯桥步行。', [])
  let section = document.createElement('section')
  section.innerHTML =
    '<div class="chart">' +
    dots +
    '<em style="left:' +
    (50 + x * 0.45) +
    '%;top:' +
    (50 + z * 0.45) +
    '%"></em></div><div class="shops"></div>'
  dlg.insertBefore(section, dlg.lastChild)
  section.querySelectorAll('.dest').forEach((b, i) => (b.onclick = () => visit(i)))
  section.querySelector('.shops').innerHTML = spots.map((s) => '<button>' + s.name + '</button>').join('')
  section.querySelectorAll('.shops button').forEach(
    (b, i) =>
      (b.onclick = () => {
        riding = 0
        jump(i)
      }),
  )
  const bridge = document.createElement('button')
  bridge.textContent = '极光长桥'
  bridge.onclick = () => viewpoint(0)
  section.querySelector('.shops').append(bridge)
  for (const [label, fn] of [
    ['旋转木马', () => travel(4)],
    ['圣诞钟塔', () => travel(9)],
    ['圣诞老人', () => travel('santa')],
    ['找雪人', () => travel(10)],
    [
      '长桥向导',
      () => {
        viewpoint(0)
        z = 40.94
      },
    ],
    ['列车观景台', () => viewpoint(1)],
    ['姜饼橱窗', () => viewpoint(2)],
    ['星树广场', () => viewpoint(3)],
  ]) {
    let b = document.createElement('button')
    b.textContent = label
    b.onclick = fn
    section.querySelector('.shops').append(b)
  }
}
// Snowy firs provide a single silhouette throughout the archipelago.
world.updateMatrixWorld(true)
for (let { q, h, f } of pines) {
  const v = q.getWorldPosition(new T.Vector3())
  Aurora.fir(v.x, v.y, v.z, h * q.getWorldScale(new T.Vector3()).x, f)
}
// Add the same carved frames and illuminated glass used on the bridge.
for (let [i, s] of spots.entries()) {
  for (let k of [-1, 1]) {
    let u = k * 2.55,
      d = 3.34
    Aurora.shopfront(
      s.x + u * cos(s.a) + d * sin(s.a),
      1.96,
      s.z - u * sin(s.a) + d * cos(s.a),
      s.a,
      2.46,
      2.54,
      ['window', 'bar', 'parcel', 'post'][i],
    )
  }
}
for (let j = 0; j < 78; j++) {
  let v = j * 2.4,
    d = 33 + 94 * r()
  ball(world, d * cos(v), -17 - r() * 6, d * sin(v), 7 + r() * 14, 0xb0a7df, 4 + r() * 4)
}
world.updateMatrixWorld()
const backdrop = []
if (!native)
  world.traverse((o) => {
    if (!o.isMesh) return
    let e = o.matrixWorld.elements
    if (
      o.userData.rim ||
      (o.geometry === O && e[13] < -0.11 && o.scale.x > 2.56) ||
      (o.geometry === K && o.scale.x > 6)
    ) {
      o.visible = false
      if (o.geometry === O || o.scale.x > 9) backdrop.push(o)
    }
  })
let batches = new Map()
world.traverse((o) => {
  if (!native || o === topper || o.userData.live || !o.isMesh || o.material.transparent || o.material.map)
    return
  let el = o.matrixWorld.elements
  if (
    o.geometry === O &&
    (Math.max(...o.scale.toArray()) < 0.18 ||
      (el[0] ** 2 + el[1] ** 2 + el[2] ** 2 < 0.32 && Math.hypot(el[12], el[14]) > 14))
  )
    o.geometry = lowSphere
  let key = o.geometry.uuid + o.material.uuid
  if (!batches.has(key)) batches.set(key, [])
  batches.get(key).push(o)
})
for (let ar of batches.values()) {
  let o = new T.InstancedMesh(ar[0].geometry, ar[0].material, ar.length)
  ar.forEach((m, i) => {
    o.setMatrixAt(i, m.matrixWorld)
    m.removeFromParent()
  })
  S.add(o)
}
// Consolidate each moving island separately so its local animation stays intact.
if (native)
  for (let [root] of [...clouds, ...train.map((o) => [o]), ...cabins.map((o) => [o])]) {
    root.updateMatrixWorld(true)
    let inverse = root.matrixWorld.clone().invert(),
      table = new Map()
    root.traverse((o) => {
      if (!o.isMesh || o.material.transparent) return
      if (o.geometry === O && o.scale.x < 0.8) o.geometry = lowSphere
      let key = o.geometry.uuid + o.material.uuid
      if (!table.has(key)) table.set(key, [])
      table.get(key).push(o)
    })
    for (let list of table.values())
      if (list.length > 1) {
        let mesh = new T.InstancedMesh(list[0].geometry, list[0].material, list.length)
        list.forEach((o, i) => {
          mesh.setMatrixAt(i, inverse.clone().multiply(o.matrixWorld))
          o.removeFromParent()
        })
        root.add(mesh)
      }
  }
const animatedLods = []
if (native) {
  for (let root of [wheel, ...train]) {
    root.traverse((o) => {
      if (o.isMesh && o.geometry === O) o.geometry = lowSphere
    })
  }
  for (let o of lights) {
    o.updateWorldMatrix(true, false)
    animatedLods.push([o, o.getWorldPosition(new T.Vector3())])
  }
}
let flakes = new T.BufferGeometry(),
  pts = Float32Array.from({ length: touchMode ? 2700 : 7200 }, () => r() * 42 - 21)
flakes.setAttribute('position', new T.BufferAttribute(pts, 3))
let flurry = new T.Points(
  flakes,
  new T.PointsMaterial({ size: 0.085, color: 0xffffff, map: halo, transparent: true, depthWrite: false }),
)
S.add(flurry)
let mode = 0,
  yaw = 0,
  pitch = -0.038,
  x = 0,
  z = 46.25,
  keys = {},
  near = -1,
  steps = [],
  walk = 0,
  drag,
  dlg = $('dlg'),
  act = $('act')
function jump(i) {
  let s = spots[i]
  x = s ? s.x + sin(s.a) * 2 : 0
  z = s ? s.z + cos(s.a) * 2 : 18.35
  yaw = s ? s.a : 0
  pitch = s ? -0.064 : 0.132
  mode = 0
  near = i
  update()
  dlg.close()
}
function update() {
  $('view').textContent = ['第一人称', '第三人称', '鸟瞰', '角色'][mode]
  girl.visible = mode != 0
  $('model').hidden = mode !== 3
  document.body.classList.toggle('role-picker',mode===3)
  if(mode===3)resetTouch()
}
let portraitAngle = 0,
  targetAngle = 0,
  spinning = false,
  previousMode = 0
function portrait() {
  if (riding) endRide()
  keys = {}
  if (mode === 3) {
    const enteringTown=entering
    entering=false
    mode=previousMode
    const resume=enteringTown && story.canEnd() && !story.state.letter?.opened
    story.state.role=choice
    story.save()
    if(resume)story.ending()
  }
  else {
    $('return').textContent=entering?'进入小镇':'继续漫游'
    previousMode = mode
    mode = 3
    portraitAngle = targetAngle = 0
    spin(false)
    document.body.classList.remove('hide')
  }
  update()
}
$('portrait').onclick = $('return').onclick = portrait
function spin(on) {
  spinning = on
  targetAngle = portraitAngle
  $('turn').textContent = on ? '暂停' : '旋转'
  $('turn').setAttribute('aria-pressed', String(on))
}
function turnTo(angle) {
  spin(false)
  targetAngle = angle
  if (globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches) portraitAngle = angle
}
$('turn').onclick = () => spin(!spinning)
$('front').onclick = () => turnTo(0)
$('side').onclick = () => turnTo(-pi / 2)
$('back').onclick = () => turnTo(pi)
function angleDelta(from, to) {
  return Math.atan2(sin(to - from), cos(to - from))
}
$('switch').onclick = () => {
  if (mode === 3) {
    portrait()
    return
  }
  if (riding) endRide()
  mode = (mode + 1) % 3
  update()
}
function panel(title, body, opts) {
  keys = {}
  dlg.classList.remove('fete', 'talking')
  dlg.innerHTML = '<h2>' + title + '</h2><p>' + body + '</p>'
  for (let [label, fn] of [...opts, ['继续逛逛', () => dlg.close()]]) {
    let b = document.createElement('button')
    b.textContent = label
    b.onclick = fn
    dlg.append(b)
  }
  dlg.showModal()
}
$('map').onclick = navigate
// Scene residents retain their own identity, work animation and conversation.
const residents = [],
  signs = [],
  worldPoint = new T.Vector3()
const story = festival({
  pause() {
    keys = {}
    drag = null
  },
  go: travel,
  effect: festivalEffect,
  ride: beginRide,
  localMagic(i) {
    if (i === 1) wishOn = !wishOn
    else sugar = !sugar
  },
})
function resident(p, name, job, line, action, fn, extra) {
  const model = cast.find((a) => a.p === p)
  const n = { p, type: model.type, name, job, line, action, fn, extra }
  residents.push(n)
  model.npc = n
  marker(name, () => story.talk(n), p, model.type === 'deer' ? 2.65 : 2.34, 9.8)
  return n
}
function marker(title, click, target, h, range) {
  const node = document.createElement('button')
  node.className = 'tag'
  node.textContent = title
  node.hidden = true
  node.onclick = () => {
    if (!dlg.open && !riding && mode !== 3) click()
  }
  $('markers').append(node)
  signs.push({ node, target, h, range, click })
}
function markerPositions() {
  C.updateMatrixWorld()
  const occupied = []
  for (const s of signs) {
    const { target, h, node, range } = s
    if (mode > 1 || riding || dlg.open) {
      node.hidden = true
      continue
    }
    target.getWorldPosition(worldPoint)
    const d = Math.hypot(x - worldPoint.x, z - worldPoint.z)
    const indoors = spots.find((a) => a.worker === target)
    if (
      indoors &&
      ((x - indoors.x) * sin(indoors.a) + (z - indoors.z) * cos(indoors.a) < -0.22 ||
        Math.abs((x - indoors.x) * cos(indoors.a) - (z - indoors.z) * sin(indoors.a)) > 3.77)
    ) {
      node.hidden = true
      continue
    }
    if (d > range || Math.abs(worldPoint.y - landscape(x, z)) > 4) {
      node.hidden = true
      continue
    }
    worldPoint.y += h
    worldPoint.project(C)
    const u = (worldPoint.x + 1) * innerWidth * 0.5,
      v = (1 - worldPoint.y) * innerHeight * 0.5
    if (
      worldPoint.z > 1 ||
      worldPoint.z < -1 ||
      u < 45 ||
      u > innerWidth - 45 ||
      v < 52 ||
      v > innerHeight - 65 ||
      occupied.some(([a, b]) => Math.abs(a - u) < 102 && Math.abs(b - v) < 36)
    ) {
      node.hidden = true
      continue
    }
    occupied.push([u, v])
    node.hidden = false
    node.style.left = Math.round(u) + 'px'
    node.style.top = Math.round(v) + 'px'
  }
}
function travel(id) {
  if (riding) endRide()
  keys = {}
  drag = null
  if (id === 'map') {
    dlg.className = ''
    navigate()
    return
  }
  if (typeof id === 'number' && id < 4) {
    jump(id)
    return
  }
  if (id >= 5 && id <= 8) {
    visit(id - 4)
    return
  }
  mode = 0
  ;[x, z, yaw, pitch] =
    id === 4
      ? [12, 20.65, 0, 0.09]
      : id === 9
        ? [-12, 20.46, 0, 0.48]
        : id === 10
          ? [-2.87, 12.42, 0, -0.12]
          : [-1.53, 7.86, 0, -0.08]
  heading = yaw + pi
  update()
  dlg.close()
}
const jobLines = [
  ['糖豆', '姜饼师', '我是负责配方的兔子糖豆。姜粉和蜂蜜得一起放，最后那层糖霜就留给你画啦。', '一起烤姜饼'],
  [
    '蓝莓',
    '熊调饮师',
    '这里的杯子能装下一小片天空。选一种果汁，再滴三滴魔法水。最后一滴决定今晚下什么雪。',
    '调一杯魔法饮品',
  ],
  [
    '栗子',
    '礼物包装师',
    '这是我今天的第 ' + (story.state.orders + 1) + ' 张订单。你来对单、折纸、系缎带，我负责把礼物搬到树下。',
    '接包装订单',
  ],
  [
    '棉花',
    '星愿邮差',
    '桌上的玻璃球是愿望收集器。写一封信，装进五粒星光，圣诞树就会替你保管它。',
    '寄出星愿',
  ],
]
spots.forEach((s, i) => {
  const [name, role, line, action] = jobLines[i]
  const n = resident(
    s.worker,
    name,
    role,
    line,
    action,
    () => story.shop(i),
    i === 3 ? ['读星愿', story.archive] : null,
  )
  n.shop = i
})
const detailedShop = (i) => () => story.shop(i)
const meet = (i) => () => travel(i)
resident(
  snowman,
  '雪团',
  '初雪保管员',
  '云里漏下来的雪花到处乱跑。帮我接住六片，我让整座镇子下场大雪。',
  '帮忙接雪',
  story.snowGame,
)
resident(
  deerGuide,
  '赤铃',
  '领航麋鹿',
  '地球上的孩子以为礼物都是我们做的，其实我连蝴蝶结都系不好。要不要去看看熊师傅的手艺？',
  '去礼物工厂',
  meet(2),
  ['去旋转木马', meet(4)],
)
resident(santaDoll, '圣诞老人', '雪橇队长', '', '', null)
resident(
  postRabbit,
  '小满',
  '集市信差',
  '有个地球小朋友说，想看一场粉色的雪。酒吧里的晚霞花蜜正好能帮上忙。',
  '带我去酒吧',
  meet(1),
  ['去愿望邮局', meet(3)],
)
resident(
  courier,
  '松果',
  '运货员',
  '我把包好的礼物送到树下，这一箱还缺一个玩具。你能到工厂接一张订单吗？',
  '去工厂帮忙',
  meet(2),
  ['去看树下的礼物', meet('santa')],
)
resident(
  greeter,
  '北风',
  '长桥领路人',
  '欢迎你，远道而来的旅人！沿桥向前走，圣诞老人在大树前等你。他正找人帮忙送礼物。',
  '找圣诞老人',
  meet('santa'),
  ['打开手帐', story.journal],
)
resident(
  helper,
  '绒球',
  '工坊学徒',
  '猜猜礼盒里装了什么？这是我画了糖霜的小姜饼。兔子师傅正在等下一位学徒。',
  '带我去姜饼屋',
  meet(0),
  ['去旋转木马', meet(4)],
)
const folk = [
  [
    ['榛子', '守塔熊', '城堡上的五点星光睡着了，跟我把它们连起来吧。'],
    ['枝枝', '观星麋鹿', '听说地球上的愿望会顺着金色的雪往上飘。'],
    ['霜糖', '星星看守', '第一次点亮穹顶会升起金雪，再连一次星星就能关掉它。'],
  ],
  [
    ['追光', '冰湖麋鹿', '我的鹿角差一点就能碰到摩天轮啦。到最顶上看一眼极光吧。'],
    ['冰沙', '冰湖向导', '从最高处能看到雪桥的另一端。坐稳了就出发。'],
    ['团子', '冰上舞者', '我最喜欢沿着冰面转圈，累了就去摩天轮里听风。'],
  ],
  [
    ['雪松', '站台雪人', '铃声响了，环岛列车就要出发了。'],
    ['奶盖', '兔列车长', '这趟车带你看看云海上面的五座岛。车票我请！'],
    ['枕木', '检票熊', '别担心坐过站，环岛一圈就会回到这里。'],
  ],
  [
    ['肉桂', '糖霜学徒', '风车转起来就会撒下粉色糖霜。试着沿着风叶画圈吧。'],
    ['太妃', '风车师傅', '松开卡住的风车，我就有足够的糖霜给姜饼屋啦。'],
    ['鹿角糖', '糖果采购员', '我在等这场粉色的雪。再转一回风车就能让它停下。'],
  ],
]
for (const [p, i, j] of passengers) {
  const [name, job, line] = folk[i - 1][j]
  resident(
    p,
    name,
    job,
    line,
    areas[i].verb,
    () => activity(i),
    i === 4 ? ['去烤姜饼', meet(0)] : i === 1 ? ['去寄愿望', meet(3)] : ['去坐木马', meet(4)],
  )
}
marker('旋转木马', story.carousel, carouselRoot, 5.7, 15)
marker('圣诞钟塔', story.bells, clockRoot, 5.05, 14)
const fairKeeper = doll(8.36, 16.33, 'rabbit', snow, -0.7)
resident(
  fairKeeper,
  '铃兰',
  '木马管理员',
  '冬莓、蜜糖、薄荷都准备好啦。小马可以加速，也可以慢悠悠地看灯。',
  '挑选木马',
  story.carousel,
  ['去钟塔听歌', meet(9)],
)
function nearestResident() {
  let best = null,
    min = Infinity
  for (const n of residents) {
    if (n.shop != null) continue
    const pos = n.p.position,
      dx = pos.x - x,
      dz = pos.z - z,
      dist = Math.hypot(dx, dz)
    if (dist > 3.85 || Math.abs(pos.y - (landscape(x, z) ?? 0)) > 2.5) continue
    const facing = -(dx * sin(yaw) + dz * cos(yaw)) / Math.max(0.02, dist)
    if (facing < -0.36 && dist > 1.55) continue
    const rank =
      dist - facing * 1.65 + (n.p === courier ? 1.6 : 0) - (n.type === 'santa' && facing > 0.87 ? 1 : 0)
    if (rank < min) {
      best = n
      min = rank
    }
  }
  return best
}
// Keep a distinct crystalline silhouette for each magic-water finish.
const magicalFlakes = [0, 1, 2].map((kind) =>
  paint(64, 64, (c) => {
    c.fillStyle = c.strokeStyle = 'white'
    c.lineWidth = 4
    c.lineCap = 'round'
    c.translate(32, 32)
    if (kind === 0) {
      c.beginPath()
      for (let n = 0; n < 10; n++) {
        const radius = n % 2 ? 12 : 29
        c.lineTo(sin((n * pi) / 5) * radius, -cos((n * pi) / 5) * radius)
      }
      c.fill()
    } else if (kind === 1) {
      for (let j = 0; j < 6; j++) {
        c.rotate(pi / 3)
        c.beginPath()
        c.moveTo(0, 0)
        c.lineTo(0, -28)
        c.moveTo(-8, -22)
        c.lineTo(0, -15)
        c.lineTo(8, -22)
        c.stroke()
      }
    } else {
      for (let j = 0; j < 5; j++) {
        c.rotate((pi * 2) / 5)
        c.beginPath()
        c.ellipse(0, -13, 8, 15, 0, 0, pi * 2)
        c.fill()
      }
    }
  }),
)
let magic = -1
let encounter = null
function promptForPlayer(zone = district(x, z)) {
  near = spots.findIndex(
    (s) => Math.hypot(x - s.x, z - s.z) < 3.75 && (x - s.x) * sin(s.a) + (z - s.z) * cos(s.a) > -0.54,
  )

  region = zone > 0 && Math.hypot(x - areas[zone].x, z - areas[zone].z) < 18.2 ? zone : -1

  encounter = null
  if (mode === 3) return ''
  if (riding) return riding === 5 ? '离开木马' : riding === 6 ? '返回广场' : '结束乘坐'
  if (near >= 0) {
    encounter = detailedShop(near)
    return ['烤姜饼', '调制魔法饮品', '接包装订单', '写下愿望'][near]
  }
  if (Math.hypot(x - 12, z - 15) < 6.8) {
    encounter = story.carousel
    return '乘坐旋转木马'
  }
  if (Math.hypot(x + 12, z - 15) < 6.3) {
    encounter = story.bells
    return '敲响圣诞钟'
  }
  const who = nearestResident()
  if (who) {
    encounter = () => story.talk(who)
    return '和' + who.name + '说话'
  }
  if (region > 0) {
    encounter = () => activity(region)
    return areas[region].verb
  }
  return ''
}
function play() {
  if (dlg.open || mode === 3) return
  if (riding) {
    endRide()
    return
  }
  promptForPlayer()
  encounter?.()
}
act.onclick = play
const gifts8 = [],
  wishes8 = [],
  biscuits = []
function remember(list, item, max) {
  list.push(item)
  if (list.length > max) list.shift().removeFromParent()
}
function festivalEffect(kind, a = 0, b = 0, detail = null) {
  if (kind === 'clear') {
    magic = -1
    flurry.material.map = halo
    dome.material.color.set('white')
    normalSnow = 'white'
    flurry.material.size = 0.085
    wishOn = sugar = false
    return
  }
  if (kind === 'brew') {
    magic = b
    flurry.material.map = magicalFlakes[b]
    dome.material.color.set(['#ffafc2', '#8cffeb', '#bdabff'][a])
    flurry.material.size = [0.155, 0.206, 0.165][b]
    normalSnow = [gold, '#c6faff', '#ff9ad8'][b]
  } else if (kind === 'gift') {
    const angle = story.state.orders * 2.4
    const g = gift(
      S,
      3.91 * sin(angle),
      0.05,
      3.91 * cos(angle),
      [0x1b9367, 0xd53651, 0x3d719e][b],
      [gold, '#ddfaff', '#ff8aac'][detail] || gold,
    )
    g.rotation.y = angle
    remember(gifts8, g, 12)
  } else if (kind === 'cookie') {
    const s = spots[0],
      g = group(S, s.x - 0.66 * cos(s.a) - 0.6 * sin(s.a), 1.1, s.z + 0.66 * sin(s.a) - 0.6 * cos(s.a))
    g.rotation.y = s.a
    const tint = ['#fff1ce', '#ff88a7', '#71ffe0'][b]
    obj(g, D, 0, 0.013, 0, 0.319, 0.028, 0.319, creamPlate)
    if (a === 0) {
      const biscuit = star(g, 0, 0.06, 0, 0.26)
      biscuit.rotation.x = -pi / 2
      biscuit.material = mats[wood] || biscuit.material
    } else if (a === 1) {
      for (const [u, v] of [
        [0, 0],
        [0, -0.16],
        [-0.13, -0.06],
        [0.13, -0.06],
        [-0.09, 0.15],
        [0.09, 0.15],
      ])
        ball(g, u, 0.064, v, 0.102, 0xb86638, 0.039, 0.112)
    } else
      for (let j = 0; j < 3; j++)
        ball(g, 0, 0.068, j * 0.123 - 0.14, 0.112 + j * 0.06, 0xb86638, 0.039, 0.121)
    if (Array.isArray(detail) && detail.length) {
      for (let j = 0; j < detail.length; j += Math.ceil(detail.length / 65)) {
        const [x, y, c] = detail[j]
        ball(
          g,
          (x - 180) * 0.00231,
          0.119,
          (y - 166) * 0.00231,
          0.016,
          ['#fff0c9', '#ff7596', '#59e3d8'].includes(c) ? c : tint,
          0.013,
          0.016,
        )
      }
    } else for (let i = -1; i <= 1; i++) ball(g, 0, 0.113, i * 0.089, 0.032, tint, 0.017, 0.032)
    remember(biscuits, g, 1)
  } else if (kind === 'wish') {
    const k = (detail ?? story.state.wishes.length) * 2.4
    const g = group(S, 3.13 * sin(k), 2.6 + ((detail ?? story.state.wishes.length) % 5) * 0.72, 3.13 * cos(k))
    g.rotation.y = k
    glow(g, 0, 0, 0, 2.21, ['#ff82a8', '#96ffe6', '#deb3ff'][a])
    ball(g, 0, 0, 0, 0.156, gold)
    remember(wishes8, g, 24)
  } else if (kind === 'flurry') {
    magic = 1
    flurry.material.map = magicalFlakes[1]
    flurry.material.size = 0.195
    normalSnow = '#e6ffff'
  } else if (kind === 'bells') {
    normalSnow = gold
    flurry.material.size = 0.155
    Aurora.whistle(clock.elapsedTime)
  }
}
const creamPlate = 0xffffd7
if (Array.isArray(story.state.cookie)) festivalEffect('cookie', ...story.state.cookie)
if (Array.isArray(story.state.box)) festivalEffect('gift', ...story.state.box)
for (let i = 0; i < Math.min(24, story.state.wishes.length); i++)
  festivalEffect('wish', story.state.seal ?? 0, 0, i + 1)

$('faster').onclick = () => {
  fastHorse = !fastHorse
  $('faster').textContent = fastHorse ? '慢下来' : '加速'
}
$('changeHorse').onclick = () => {
  horseIndex = (horseIndex + 1) % 3
  story.notify(['冬莓号', '蜜糖号', '薄荷号'][horseIndex])
}
function viewpoint(i) {
  riding = 0
  mode = 0
  keys = {}
  near = -1
  ;[x, z, yaw, pitch] = [
    [0, 52, 0, -0.038],
    [1.24, 46.4, -0.43, 0.118],
    [-3.08, 8.89, 0.99, 0.067],
    [0.15, 14.72, 0.016, 0.279],
  ][i]
  if (i === 1) Aurora.whistle(clock.elapsedTime)
  update()
  dlg.close()
}
dlg.onclose = () => dlg.classList.remove('picture')
$('hide').onclick = $('show').onclick = () => document.body.classList.toggle('hide')
onkeydown = (e) => {
  if (dlg.open || e.repeat) return
  if (e.code == 'KeyP' || (e.code === 'Escape' && mode === 3)) {
    portrait()
    return
  }
  if (mode === 3) {
    if (e.code === 'ArrowLeft' || e.code === 'ArrowRight')
      turnTo(targetAngle + ((e.code === 'ArrowLeft' ? -1 : 1) * pi) / 8)
    return
  }
  keys[e.code] = 1
  if (e.code === 'Space' && riding === 6) {
    e.preventDefault()
    dropGift()
    return
  }
  if (e.code == 'Escape' && riding) endRide()
  if (e.code == 'KeyH') $('hide').click()
  if (e.code == 'KeyV') $('switch').click()
  if (e.code == 'KeyE') play()
  if (e.code == 'KeyM') $('map').click()
  if (e.code === 'KeyJ' && !riding) story.journal()
}
onkeyup = (e) => delete keys[e.code]
onblur = () => { resetTouch();keys={};drag=null }
let tapStart = null, lookPointer=null, maxDrag=0, touchRun=false
const heldPointers=new Map()
function resetTouch(){
  heldPointers.clear();document.querySelectorAll('#pad button').forEach(b=>{delete keys[b.dataset.key];b.classList.remove('pressed')});
  lookPointer=null;tapStart=null;drag=null;touchRun=false;$('run').setAttribute('aria-pressed','false');$('run').textContent='奔跑';
}
function releaseDirection(e){const b=heldPointers.get(e.pointerId);if(!b)return;heldPointers.delete(e.pointerId);if(![...heldPointers.values()].includes(b)){delete keys[b.dataset.key];b.classList.remove('pressed')}}
R.domElement.onpointerup = (e) => {
  if(e.pointerId!==lookPointer)return
  lookPointer=null;drag=null
  if (
    !tapStart ||
    mode > 1 ||
    riding ||
    dlg.open ||
    maxDrag > 9 || Math.hypot(e.clientX - tapStart.clientX, e.clientY - tapStart.clientY) > 9
  )
    return
  const point = new T.Vector3()
  let best = null,
    dist = Infinity
  for (const s of signs) {
    s.target.getWorldPosition(point)
    const d = point.distanceTo(C.position)
    if (d > s.range) continue
    const fixed = s.target === carouselRoot || s.target === clockRoot
    if (s.node.hidden && d > 3.7) continue
    point.y += fixed ? 2.12 : 1.21
    point.project(C)
    const delta = Math.hypot(
      ((point.x + 1) * innerWidth) / 2 - e.clientX,
      ((1 - point.y) * innerHeight) / 2 - e.clientY,
    )
    if (
      point.z < 1 &&
      point.z > 0 &&
      delta < Math.max(22, ((fixed ? 2 : 0.6) * innerHeight) / d) &&
      delta < dist
    ) {
      dist = delta
      best = s
    }
  }
  best?.click()
}
R.domElement.onpointerdown = (e) => {
  if(lookPointer!==null||dlg.open)return
  lookPointer=e.pointerId;maxDrag=0;drag=e;tapStart=e
  try{R.domElement.setPointerCapture(e.pointerId)}catch{}
}
R.domElement.onpointermove = (e) => {
  if (drag && e.pointerId===lookPointer) {
    maxDrag=Math.max(maxDrag,Math.hypot(e.clientX-tapStart.clientX,e.clientY-tapStart.clientY))
    if (mode === 3) {
      if (spinning) spin(false)
      portraitAngle += (e.clientX - drag.clientX) * 0.011
      targetAngle = portraitAngle
      drag = e
      return
    }
    if (riding) rideYaw -= (e.clientX - drag.clientX) * 0.005
    else yaw -= (e.clientX - drag.clientX) * 0.005
    pitch = Math.max(
      riding ? -0.81 : -1.395,
      Math.min(riding ? 0.8 : 1, pitch - (e.clientY - drag.clientY) * 0.005),
    )
    drag = e
  }
}
function releaseLook(e){if(e.pointerId===lookPointer){lookPointer=null;tapStart=null;drag=null}}
R.domElement.onlostpointercapture=releaseLook
R.domElement.onpointercancel=releaseLook
document.querySelectorAll('#pad button').forEach(b=>{
  b.onpointerdown=e=>{
    if(dlg.open||mode===3||riding)return
    e.preventDefault();heldPointers.set(e.pointerId,b);keys[b.dataset.key]=1;b.classList.add('pressed')
    try{b.setPointerCapture(e.pointerId)}catch{}
  }
  b.onpointerup=b.onpointercancel=b.onlostpointercapture=releaseDirection
})
addEventListener('pointerup',releaseDirection)
addEventListener('pointercancel',releaseDirection)
$('run').onclick=()=>{touchRun=!touchRun;$('run').setAttribute('aria-pressed',String(touchRun));$('run').textContent=touchRun?'慢走':'奔跑'}
$('lookHint').onclick=()=>story.notify('左下方向键移动 · 拖动场景环视 · 靠近居民后点击互动')

let audio
$('music').onclick = () => {
  if (audio) {
    audio.close()
    audio = null
    $('music').textContent = '♫'
    return
  }
  if(!(window.AudioContext||window.webkitAudioContext))return
  let a = (audio = new (window.AudioContext||window.webkitAudioContext)()),
    n = 0
  $('music').textContent = 'Ⅱ'
  function bell() {
    if (a != audio) return
    if(document.hidden){setTimeout(bell,1000);return}
    let o = a.createOscillator(),
      g = a.createGain()
    o.frequency.value =
      220 * 2 ** ([7, 12, 14, 16, 19, 16, 14, 12, 4, 9, 12, 16, 14, 11, 7, 2][n++ % 16] / 12)
    g.gain.setValueAtTime(0.07, a.currentTime)
    g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + 2)
    o.connect(g).connect(a.destination)
    o.start()
    o.stop(a.currentTime + 2)
    setTimeout(bell, 530)
  }
  bell()
}
function free(u, v) {
  return (
    landscape(u, v) !== null &&
    !blocks.some((b) => Math.abs(u - b.x) < b.w * 0.5 + 0.21 && Math.abs(v - b.z) < b.d * 0.5 + 0.21) &&
    Math.hypot(u - 12, v - 15) > 3.17 &&
    Math.hypot(u + 12, v - 15) > 2.14 &&
    Math.hypot(u, v) > 3.35 &&
    !walls.some(
      ({ x, z, a, X, Z, w, d }) =>
        Math.abs((u - x) * cos(a) - (v - z) * sin(a) - X) < w / 2 + 0.24 &&
        Math.abs((u - x) * sin(a) + (v - z) * cos(a) - Z) < d / 2 + 0.24,
    )
  )
}
let clock = new T.Clock()
// Two separate impressions from the toe and heel. Align the tread with each snow shelf.
const tread = [
  [
    [-0.065, -0.016],
    [-0.079, 0.051],
    [-0.075, 0.118],
    [-0.049, 0.151],
    [0, 0.164],
    [0.049, 0.151],
    [0.075, 0.118],
    [0.079, 0.051],
    [0.065, -0.016],
  ],
  [
    [-0.06, -0.042],
    [-0.064, -0.104],
    [-0.048, -0.137],
    [0, -0.148],
    [0.048, -0.137],
    [0.064, -0.104],
    [0.06, -0.042],
  ],
]
const sole = new T.ShapeGeometry(
  tread.map((points) => new T.Shape(points.map(([x, z]) => new T.Vector2(x, -z)))),
)
sole.rotateX(-pi / 2)
const printMat = new T.MeshBasicMaterial({
  color: 0x585890,
  transparent: true,
  depthWrite: false,
  side: T.DoubleSide,
  opacity: 0.29,
})
function slopeNormal(x, z) {
  const y = landscape(x, z) ?? 0
  return new T.Vector3(
    (landscape(x - 0.17, z) ?? y) - (landscape(x + 0.17, z) ?? y),
    0.34,
    (landscape(x, z - 0.17) ?? y) - (landscape(x, z + 0.17) ?? y),
  ).normalize()
}
const vertical = new T.Vector3(0, 1, 0)
function impression(x, z, height, direction) {
  const print = steps.length < 54 ? new T.Mesh(sole, printMat) : steps.shift()
  if (!print.parent) S.add(print)
  print.position.set(x, height + 0.034, z)
  print.quaternion.setFromUnitVectors(vertical, slopeNormal(x, z))
  print.rotateY(direction)
  steps.push(print)
}
let heading = pi
const lanterns = []
for (const k of [-1, 1]) {
  for (const offset of [-5, 3.65, 11.5, 19.35, 27.2, 35.05]) lanterns.push([k * 2.353, 52 - offset])
  for (const depth of [-17, -3, 10, 18])
    lanterns.push([k * (depth === 10 ? 4.24 : depth === -3 ? 3.95 : 5), depth])
}
function glowAt(x, z) {
  let sx = 0,
    sz = 0,
    total = 0
  for (const [lx, lz] of lanterns) {
    const dx = lx - x,
      dz = lz - z,
      d2 = dx * dx + dz * dz
    const w = 1 / (1 + d2 * 0.121) ** 2
    sx += w * dx
    sz += w * dz
    total += w
  }
  if (roof(x, z)) return [0.98, 0.62]
  return [Math.min(1.18, 0.23 + 1.19 * total), Math.atan2(sx + 0.14, sz + 0.145)]
}
const drift = Float32Array.from(pts)
for (let j = 1; j < pts.length; j += 3) pts[j] = r() * 18
function floatTown(t) {
  topper.rotation.y = 0.44 * sin(t * 0.85)
  clouds.forEach(([o, y], i) => (o.position.y = y + 0.38 * sin(t * 0.59 + i)))
  if (riding !== 6)
    sled.position.set(((t * 2.72 + 19) % 81) - 41, 15.55 + 1.05 * sin(t * 0.7), -16 + 2 * sin(t * 0.2))
  if (riding !== 6) sled.rotation.z = 0.08 * sin(t * 1.1)
  for (let [o, v] of animatedLods)
    o.visible = v.distanceToSquared(C.position) < (o.scale.x > 3 ? 11500 : 2150)
  lights.forEach((o, i) => (o.material.opacity = 0.78 + 0.22 * sin(t * 2 + i * 0.51)))
  for (let j = 0; j < pts.length; j += 3) pts[j] = drift[j] + sin(t * 0.54 + j) * 0.61
}
function roof(u, v) {
  return spots.some(
    ({ x, z, a }) =>
      Math.abs((u - x) * cos(a) - (v - z) * sin(a)) < 4 &&
      Math.abs((u - x) * sin(a) + (v - z) * cos(a)) < 3.21,
  )
}
let thirdZoom = 4.3
R.domElement.onwheel = (e) => {
  if (mode == 1) {
    e.preventDefault()
    thirdZoom = T.MathUtils.clamp(thirdZoom + e.deltaY * 0.004, 2.36, 6.2)
  }
}
let normalSnow = 'white',
  region = -1
function frame(now) {
  if(failedRendering||document.hidden)return
  if (dlg.open) {
    lastFrameTime=0;if(heldPointers.size||lookPointer!==null||touchRun)resetTouch();
    clock.getDelta()
    frameRequest=requestAnimationFrame(frame)
    return
  }
  if(now && lastFrameTime && touchMode){
    const elapsed=now-lastFrameTime
    if(elapsed<28){frameRequest=requestAnimationFrame(frame);return}
    slowFrames=elapsed>65?slowFrames+1:Math.max(0,slowFrames-1)
    if(slowFrames>30&&renderQuality>0.7){renderQuality=0.65;slowFrames=0;resizeWorld()}
  }
  if(now)lastFrameTime=now
  let dt = Math.min(0.183, clock.getDelta()),
    t = clock.elapsedTime,
    f = (keys.KeyW || keys.ArrowUp || 0) - (keys.KeyS || keys.ArrowDown || 0),
    l = (keys.KeyD || 0) - (keys.KeyA || 0),
    running = !!(keys.ShiftLeft || keys.ShiftRight || touchRun),
    fromX = x,
    fromZ = z,
    speed = riding || mode === 3 ? 0 : (dt * (running ? 6.2 : 3.08)) / Math.max(1, Math.hypot(f, l))
  if (!riding && mode !== 3) yaw += dt * 1.9 * ((keys.ArrowLeft || 0) - (keys.ArrowRight || 0))
  let u = x + (l * cos(yaw) - f * sin(yaw)) * speed,
    v = z - (f * cos(yaw) + l * sin(yaw)) * speed
  if (free(u, z)) x = u
  if (free(x, v)) z = v
  const altitude = landscape(x, z) ?? 0,
    zone = district(x, z)
  const dx = x - fromX,
    dz = z - fromZ,
    distanceWalked = Math.hypot(dx, dz),
    moving = distanceWalked > 0.00001
  if (mode === 3) {
    if (spinning) portraitAngle = targetAngle = (portraitAngle - dt * 0.553) % (2 * pi)
    else portraitAngle += angleDelta(portraitAngle, targetAngle) * (1 - Math.exp(-dt * 9))
  } else if (mode === 0) heading = yaw + pi
  else if (moving) heading += angleDelta(heading, Math.atan2(dx, dz)) * (1 - Math.exp(-dt * 13))
  if (moving) {
    const start = walk
    walk += distanceWalked / (running ? 1.085 : 0.758)
    if (!roof(x, z)) {
      const direction = Math.atan2(dx, dz)
      for (let step = Math.floor(start + 0.5) + 0.5; step <= walk; step++) {
        const side = Math.floor(step) % 2 ? -0.13 : 0.13,
          t = (step - start) / (walk - start)
        const fx = fromX + dx * t + side * cos(direction),
          fz = fromZ + dz * t - side * sin(direction)
        const height = landscape(fx, fz)
        if (height === null) continue
        impression(fx, fz, height, direction + side * 0.52)
      }
    }
  }
  girl.position.set(x, altitude, z)
  girl.rotation.y = heading
  animateCast(t, moving)
  courier.position.x = 4.6 * sin(t * 0.36)
  courier.rotation.y = cos(t * 0.36) > 0 ? pi / 2 : -pi / 2
  let d = mode == 2 ? 42 : mode ? thirdZoom : 0,
    h = mode == 2 ? 70 : mode ? 3.4 : 1.62 + (moving ? 0.018 * sin(walk * 2 * pi) : 0)
  let focus = mode == 2 ? 0.38 : 1
  if (mode == 1) {
    for (let depth = 0.31; depth <= thirdZoom; depth += 0.16)
      if (!free(x + depth * sin(yaw), z + depth * cos(yaw))) {
        d = Math.max(0.13, depth - 0.23)
        break
      }
    h = 1.39 + d * 0.41
    girl.visible = d > 0.92
  }
  C.position.set(x * focus + d * sin(yaw), h + altitude, z * focus + d * cos(yaw))
  C.rotation.set(mode == 2 ? -1.025 : mode ? pitch * 0.53 - 0.294 : pitch, yaw, 0, 'YXZ')
  if (mode === 3) {
    let distance = Math.max(3.65, 1.55 / C.aspect, 2.03 / (0.86 - 56 / Math.max(260, innerHeight)))
    C.position.set(0, landscape(0, 50) + 1.19, 50 + distance)
    C.rotation.set(0, 0, 0, 'YXZ')
    girl.position.set(0, landscape(0, 50) + 0.038, 50)
    girl.rotation.y = portraitAngle
  } else if (mode === 0 && !riding) {
    const n = Math.max(0, -pitch - 0.28) * 0.167
    C.position.x -= sin(yaw) * n
    C.position.z -= cos(yaw) * n
  }
  const [warmth, lightAngle] = mode === 3 ? [0.875, 0.85] : glowAt(x, z)
  const sx = sin(heading) * 0.35,
    sz = cos(heading) * 0.35
  const grade =
    mode === 3
      ? 0
      : Math.atan(((landscape(x + sx, z + sz) ?? altitude) - (landscape(x - sx, z - sz) ?? altitude)) / 0.7)
  if (riding) girl.visible = false
  girlShadow.position.copy(girl.position)
  girlShadow.position.y += 0.046
  girlShadow.quaternion.setFromUnitVectors(vertical, slopeNormal(girl.position.x, girl.position.z))
  girlShadow.rotateX(-pi / 2)
  girlShadow.visible = girl.visible && mode !== 0
  if (native) for (const print of steps) print.visible = mode !== 3
  animateRegion(t, dt)

  const label = promptForPlayer(zone)
  act.hidden = !label
  document.body.classList.toggle('ride-active',!!riding)
  if(riding&&heldPointers.size)resetTouch()
  $('book').hidden = !!riding
  markerPositions()
  if(label){const actionLabel=(touchMode?'':'E　')+label;if(act.textContent!==actionLabel)act.textContent=actionLabel}
  let title =
    mode === 3
      ? '雪夜旅人'
      : !riding && Math.abs(x) < 3.3 && z >= 27 && z < 54
        ? '极光长桥'
        : riding === 5
          ? '旋转木马'
          : riding === 6
            ? '星光雪橇'
            : riding === 2
              ? '极光摩天轮'
              : riding === 3
                ? '环岛列车'
                : spots.find((s) => Math.hypot(x - s.x, z - s.z) < 7)?.name ||
                  areas[zone]?.name ||
                  (z > 27 ? '极光长桥' : x > 28 ? '冰晶长桥' : x < -28 ? '糖霜长桥' : '星愿长桥')
  if ($('place').textContent !== title) $('place').textContent = title
  const special = (zone === 1 && wishOn) || (zone === 4 && sugar)
  flurry.material.color.set(special ? (zone === 1 ? '#ffcf42' : '#ff97bd') : normalSnow)

  for (let i = 1; i < pts.length; i += 3) {
    pts[i] -= dt * (zone === 1 && wishOn ? -1.5 : 1.38)
    if (pts[i] > 19) pts[i] -= 19
    if (pts[i] < 0) pts[i] += 19
  }
  flakes.attributes.position.needsUpdate = true
  flurry.position.set(
    mode === 3 ? 0 : riding ? C.position.x : x,
    mode === 3 ? girl.position.y : riding ? C.position.y - 2 : altitude,
    mode === 3 ? 50 : riding ? C.position.z : z,
  )
  flurry.visible = mode >= 2 || !roof(x, z)
  floatTown(t)
  try { if(native)renderWinter(t,renderQuality<0.7);else R.render(S,C) } catch(e){console.error(e);useCompatibleRenderer();return}
  frameRequest=requestAnimationFrame(frame)
}
const renderWinter = native ? Aurora.enable(R, S, C, dome.material.color, touchMode) : null
if (native)
  R.debug.onShaderError = () => {
    useCompatibleRenderer()
  }
$('prevRole').onclick=()=>choose(choice-1)
$('nextRole').onclick=()=>choose(choice+1)
choose(story.state.role||0)
portrait()
document.addEventListener('visibilitychange',()=>{
  cancelAnimationFrame(frameRequest);resetTouch();keys={}
  if(document.hidden){if(audio?.state==='running')audio.suspend().catch(()=>{});return}
  if(audio?.state==='suspended')audio.resume().catch(()=>{})
  clock.getDelta();lastFrameTime=0;frameRequest=requestAnimationFrame(frame)
})
frame()
$('loading').remove()
function fallback() {
  let el = document.createElement('canvas'),
    a = el.getContext('2d'),
    w,
    h,
    trees,
    lamps = {}
  function softLight(c) {
    return (lamps[c] ??= paint(128, 128, (b) => {
      wash(b, 64, 64, 63, c, 0.25)
      wash(b, 64, 64, 35, c, 0.36)
      wash(b, 64, 64, 17, c, 0.65)
    }).image)
  }
  return {
    domElement: el,
    setPixelRatio(v) { this.ratio=v },
    setSize(x,y) {const scale=Math.min(1,this.ratio||1,Math.sqrt((touchMode?480000:1800000)/(x*y)));el.width=w=Math.max(1,Math.round(x*scale));el.height=h=Math.max(1,Math.round(y*scale));el.style.width=x+'px';el.style.height=y+'px'},
    render() {
      let H = h * 0.8660254,
        F = C.rotation.x,
        Y = C.rotation.y,
        horizon = h / 2 + Math.tan(F) * H
      Aurora.panorama(a, w, h, H, C)
      if (dome.material.color.getHex() != 0xffffff) {
        a.fillStyle = dome.material.color.getStyle()
        a.globalAlpha = 0.24
        a.fillRect(0, 0, w, h)
        a.globalAlpha = 1
      }
      C.updateMatrixWorld()
      S.updateMatrixWorld()
      let m = C.matrixWorldInverse,
        queue = [],
        v = new T.Vector3()
      function project(x, y, z, mat) {
        v.set(x, y, z)
        if (mat) v.applyMatrix4(mat)
        v.applyMatrix4(m)
        let d = -v.z
        return [w / 2 + (H * v.x) / d, h / 2 - (H * v.y) / d, d]
      }
      let inside = mode != 2 && roof(C.position.x, C.position.z)
      if (inside && Math.abs(yaw - spots.find((s) => Math.hypot(x - s.x, z - s.z) < 5)?.a) < 1.15) {
        a.fillStyle = '#342046'
        a.fillRect(0, 0, w, h)
      }
      // Project the snow shelves and sloping walks in world space, clipped to the eye plane.
      function polygon(list, color) {
        let path = []
        for (let j = 0; j < list.length; j++) {
          let l = list[j],
            n = list[(j + 1) % list.length]
          if (l[2] > 0.045) path.push(l)
          if (l[2] > 0.045 != n[2] > 0.045) {
            let k = (0.045 - l[2]) / (n[2] - l[2])
            path.push([
              (l[0] * l[2] * (1 - k) + n[0] * n[2] * k) / 0.045,
              (l[1] * l[2] * (1 - k) + n[1] * n[2] * k) / 0.045,
            ])
          }
        }
        if (path.length < 3) return
        a.beginPath()
        for (let pt of path) a.lineTo(pt[0], pt[1])
        a.closePath()
        a.fillStyle = color
        a.fill()
      }
      let start = horizon
      const behind = []
      for (let land of backdrop) {
        let e = land.matrixWorld.elements,
          [u, v, d] = project(e[12], e[13], e[14]),
          s = H / d
        if (d < 1 || d > 229 || (mode !== 2 && C.position.y > land.matrixWorld.elements[13] + 14)) continue
        let X = s * land.scale.x,
          L = s * land.scale.y
        if (u + X < 0 || u - X > w || v + L < 0 || v - L > h) continue
        behind.push([
          d,
          () => {
            if (land.geometry === K) {
              a.globalAlpha = 0.63
              let g = a.createLinearGradient(u, v - L * 0.5, u, v + L * 0.5)
              g.addColorStop(0, '#dad4ff')
              g.addColorStop(0.2, '#8886ca')
              g.addColorStop(1, '#564f9a')
              a.fillStyle = g
              a.beginPath()
              a.moveTo(u - X, v + L / 2)
              a.lineTo(u, v - L / 2)
              a.lineTo(u + X, v + L / 2)
              a.fill()
              a.globalAlpha = 1
            } else {
              let g = a.createLinearGradient(u, v - L, u, v + L)
              g.addColorStop(0, '#e1d8ff')
              g.addColorStop(0.41, '#b1ace7')
              g.addColorStop(1, '#7064b1')
              dot(a, u, v, X, g, L)
            }
          },
        ])
      }
      for (let [, fn] of behind.sort((a, b) => b[0] - a[0])) fn()
      let groundG = a.createLinearGradient(0, Math.min(horizon, h * 0.7), 0, h)
      groundG.addColorStop(0, '#ada6df')
      groundG.addColorStop(0.36, '#e3e5ff')
      groundG.addColorStop(1, '#938ccb')
      for (let A of [...areas].sort((l, r) => Math.hypot(r.x - x, r.z - z) - Math.hypot(l.x - x, l.z - z))) {
        let pts = []
        for (let j = 0; j < 72; j++)
          pts.push(project(A.x + A.r * cos((j * pi) / 36), A.h, A.z + A.r * sin((j * pi) / 36)))
        polygon(pts, groundG)
      }
      Aurora.visibleSurfaces(
        a,
        w,
        h,
        H,
        C,
        queue,
        clock.elapsedTime,
        inside && near >= 0 && Math.cos(yaw - spots[near].a) > 0.65,
      )
      if (district(x, z) === 2 || mode === 2) {
        let poly = []
        for (let j = 0; j < 48; j++)
          poly.push(project(71.4 + 7.44 * cos((j * pi) / 24), -4.943, 7.44 * sin((j * pi) / 24)))
        polygon(poly, '#82dcef')
      }

      function patch(x, z, r, c, opacity = 0.65) {
        let [u, v, d] = project(x, (landscape(x, z) ?? 0) + 0.013, z)
        if (d < 0.45 || d > 46 || landscape(x, z) === null) return
        let width = (H * r) / d
        if (u + width < 0 || u - width > w || v - width > h) return
        a.save()
        a.translate(u, v)
        a.scale(width, width * Math.min(0.98, Math.abs(C.position.y - (landscape(x, z) ?? 0)) / d))
        wash(a, 0, 0, 1, c, opacity)
        a.restore()
      }
      for (let k of [-1, 1]) {
        for (let [x, z] of [
          [5, 17],
          [4.5, 10],
          [7, 7],
          [6, -7],
          [4, -3],
          [5, -17],
        ]) {
          patch(k * x, z, 4.2, '#ffad62')
          patch(k * x, z, 2.62, '#fff5ca', 0.85)
        }
        for (let i = 0; i < 9; i++) patch(k * 1.28, 4 + i * 2.33, 3.4, '#fff9ff', 0.24)
      }
      patch(0, 0, 7, '#ffd693')
      patch(0, 0, 4, '#534688')
      for (let j = 0; j < 2950; j++) {
        let [u, v, d] = project(19 * sin(j * 159.74), 0.01, 21 * cos(j * 32.7))
        if (d > 1 && u > 0 && u < w && v < h && v > start)
          j % 13
            ? dot(a, u, v, Math.min(2, 12 / d), j % 3 ? '#ffeef692' : '#7474bd50', 0.68)
            : shine(a, u, v, Math.min(5, 24 / d), '#ffffffee')
      }
      // Brush a winding cobblestone path onto each snow shelf.
      if (mode !== 2 && !inside)
        for (const area of areas) {
          if (Math.hypot(C.position.x - area.x, C.position.z - area.z) > 42) continue
          for (let arm = 0; arm < (area === areas[0] ? 4 : 1); arm++) {
            let angle = area.a + (arm * pi) / 2
            for (let j = 0; j < 53; j++) {
              let d = 3.6 + j * 0.282
              if (area === areas[2] && d < 12.1) continue
              let pt = (u, v) =>
                project(
                  area.x + u * cos(angle) + v * sin(angle),
                  area.h + 0.009,
                  area.z - u * sin(angle) + v * cos(angle),
                )
              let c = pt(0, d)
              if (
                c[2] < 0.15 ||
                c[2] > 29 ||
                c[1] > h + 200 ||
                c[0] < (-H * 3) / c[2] ||
                c[0] > w + (H * 3) / c[2]
              )
                continue
              for (let k = -4; k < 4; k++) {
                let u = k * 0.54 + (j % 2) * 0.27
                if (Math.abs(u) > 0.98 + 0.96 * Math.abs(sin(j * 43 + k * 67))) continue
                polygon(
                  [pt(u, d), pt(u + 0.507, d), pt(u + 0.507, d + 0.25), pt(u, d + 0.25)],
                  j % 3 ? '#55487937' : '#53446b47',
                )
              }
            }
          }
        }
      if (mode !== 3)
        for (const print of steps) {
          if (C.position.distanceToSquared(print.position) > 576) continue
          for (const points of tread) {
            const path = points.map(([x, z]) => project(x, 0, z, print.matrixWorld))
            if (path.every((p) => p[2] > 0.08)) polygon(path, '#4f518747')
          }
        }
      let faces = [
        [0, 1, 3, 2],
        [4, 5, 7, 6],
        [0, 4, 6, 2],
        [1, 5, 7, 3],
        [0, 1, 5, 4],
        [2, 3, 7, 6],
      ]
      S.traverseVisible((o) => {
        if (
          (riding === 5 && o.userData.fairShell) ||
          o.geometry === sole ||
          o.userData.traveller ||
          o.userData.ground ||
          o.userData.deck ||
          o.userData.rink ||
          (!o.isMesh && !o.isSprite) ||
          o === dome ||
          o === floor ||
          (o.geometry === D && o.scale.x > 20)
        )
          return
        let e = o.matrixWorld.elements,
          [u, v, d] = project(e[12], e[13], e[14]),
          s = H / d,
          g = o.geometry,
          b = o.material,
          c = b.color.getStyle(),
          X = s * Math.hypot(e[0], e[1], e[2]),
          L = s * Math.hypot(e[4], e[5], e[6])
        if (inside && d > 6 && near >= 0 && Math.cos(yaw - spots[near].a) > 0.65) return

        if (
          d < 0.07 ||
          d > 213 ||
          u + X * 2 < 0 ||
          u - X * 2 > w ||
          v + L * 2 < 0 ||
          v - L * 2 > h ||
          (Math.max(X, L) < (d > 60 ? 2.1 : d > 28 ? 1.44 : 0.46) && o.scale.z < 1.78)
        )
          return
        if (o.userData.profile || o.userData.path) {
          if (d > 60 || d < 0.15) return
          if (o.userData.path) {
            let points = o.userData.path.map((l) => project(l.x, l.y, l.z, o.matrixWorld))
            if (points.some((p) => p[2] < 0.04)) return
            queue.push([
              points.reduce((n, p) => n + p[2], 0) / points.length - 0.016,
              () => {
                a.beginPath()
                for (let [x, y] of points) a.lineTo(x, y)
                a.lineWidth = Math.max(0.62, 2 * o.userData.width * s)
                a.strokeStyle = c
                a.lineJoin = a.lineCap = 'round'
                a.stroke()
              },
            ])
          } else {
            let shape = o.userData.profile,
              rad = Math.max(...shape.map((p) => p.x))
            let width = rad * X
            queue.push([
              d - rad * 0.546,
              () => {
                let g = a.createLinearGradient(u - width, v, u + width, v)
                g.addColorStop(0, b.color.clone().multiplyScalar(0.48).getStyle())
                g.addColorStop(0.35, b.color.clone().lerp(new T.Color('#ffddbe'), 0.13).getStyle())
                g.addColorStop(0.62, c)
                g.addColorStop(1, b.color.clone().multiplyScalar(0.47).getStyle())
                a.fillStyle = g
                a.beginPath()
                for (let k of [-1, 1])
                  for (let j = 0; j < shape.length; j++) {
                    let P = shape[k == -1 ? j : shape.length - 1 - j],
                      b = project(0, P.y, 0, o.matrixWorld)
                    if (b[2] > 0.02) a.lineTo(b[0] + k * P.x * X, b[1])
                  }
                a.closePath()
                a.fill()
              },
            ])
          }
          return
        }

        if (o.userData.masonry) {
          const [xt, yt, td] = project(0, 0.5, 0, o.matrixWorld),
            [xb, yb, bd] = project(0, -0.5, 0, o.matrixWorld)
          if (td <= 0.01 || bd <= 0.01) return
          queue.push([
            d - (X / s) * 0.72,
            () => {
              const wt = (X * d) / td,
                wb = (X * d) / bd
              const left = Math.min(xt - wt, xb - wb),
                right = Math.max(xt + wt, xb + wb)
              a.save()
              a.beginPath()
              a.moveTo(xt - wt, yt)
              a.lineTo(xt + wt, yt)
              a.lineTo(xb + wb, yb)
              a.lineTo(xb - wb, yb)
              a.closePath()
              a.clip()
              const image = b.map.image
              a.drawImage(image, 0, 0, image.width * 0.46, image.height, left, yt, right - left, yb - yt)
              let gradient = a.createLinearGradient(left, 0, right, 0)
              gradient.addColorStop(0, '#261239af')
              gradient.addColorStop(0.32, '#ffecbb10')
              gradient.addColorStop(0.63, '#49214714')
              gradient.addColorStop(1, '#17132bbb')
              a.fillStyle = gradient
              a.fillRect(left, yt, right - left, yb - yt)
              a.restore()
            },
          ])
          return
        }
        if (g === D && Math.abs(e[5]) > (L / s) * 0.93 && X > 5) {
          const [aa, yy, d1] = project(0, 0.5, 0, o.matrixWorld),
            [ab, y2, d2] = project(0, -0.5, 0, o.matrixWorld)
          if (Math.min(d1, d2) > 0.06) {
            queue.push([
              d - (X / s) * 0.57,
              () => {
                let g = a.createLinearGradient(u - X, v, u + X, v)
                g.addColorStop(0, b.color.clone().multiplyScalar(0.47).getStyle())
                g.addColorStop(0.36, c)
                g.addColorStop(0.96, b.color.clone().multiplyScalar(0.61).getStyle())
                let r1 = X * Math.min(0.94, Math.abs(C.position.y - e[13]) / d)
                a.fillStyle = g
                a.fillRect(u - X, yy, 2 * X, y2 - yy)
                dot(a, u, y2, X, g, r1)
                dot(a, u, yy, X, C.position.y > e[13] ? c : g, r1)
              },
            ])
            return
          }
        }
        if (g === B || g === D) {
          if (d > 41 && Math.max(X, L) < 9 && o.scale.z < 1.79) {
            queue.push([
              d,
              () => {
                a.fillStyle = c
                a.fillRect(u - X * 0.5, v - L * 0.5, Math.max(1, X), Math.max(1, L))
              },
            ])
            return
          }
          let ps = Array.from({ length: 8 }, (_, k) =>
            project(
              ((k & 1) - 0.5) * (g === D ? 2 : 1),
              ((k >> 1) & 1) - 0.5,
              ((k >> 2) - 0.5) * (g === D ? 2 : 1),
              o.matrixWorld,
            ),
          )
          faces.forEach((ids, j) => {
            let p = ids.map((i) => ps[i])
            if (p.some((t) => t[2] < 0.025)) {
              let cut = []
              for (let i = 0; i < 4; i++) {
                let l = p[i],
                  r = p[(i + 1) % 4]
                if (l[2] >= 0.025) cut.push(l)
                if (l[2] >= 0.025 != r[2] >= 0.025) {
                  let t = (0.025 - l[2]) / (r[2] - l[2])
                  cut.push([
                    (l[0] * l[2] * (1 - t) + r[0] * r[2] * t) / 0.025,
                    (l[1] * l[2] * (1 - t) + r[1] * r[2] * t) / 0.025,
                    0.025,
                  ])
                }
              }
              if (cut.length < 3) return
              p = cut
            }
            queue.push([
              p.reduce((n, t) => n + t[2] / p.length, 0),
              () => {
                let y0 = Math.min(...p.map((t) => t[1])),
                  y1 = Math.max(...p.map((t) => t[1]))
                a.fillStyle = c
                if (y1 - y0 > 18) {
                  let grad = a.createLinearGradient(0, y0, 0, y1)
                  grad.addColorStop(0, c)
                  grad.addColorStop(1, b.color.clone().multiplyScalar(0.57).getStyle())
                  a.fillStyle = grad
                }
                a.beginPath()
                for (let t of p) a.lineTo(t[0], t[1])
                a.closePath()
                a.fill()
                if (j % 2 == 0) {
                  a.fillStyle = '#22174839'
                  a.fill()
                }
              },
            ])
          })
          return
        }
        if (b.map === halo && !o.isSprite) {
          patch(e[12], e[14], o.geometry.parameters.width * 0.41, '#30235d', 0.59)
          return
        }
        queue.push([
          d - (g === O ? o.scale.z * 0.68 : o.isSprite ? 0.44 : b.map ? 0.29 : 0),
          () => {
            if (b.map) {
              if (o.isSprite) {
                a.save()
                a.globalCompositeOperation = 'screen'
                a.drawImage(softLight('#' + b.color.getHexString()), u - X / 2, v - L / 2, X, L)
                a.restore()
              } else a.drawImage(b.map.image, u - X / 2, v - L / 2, X, L)
              return
            }
            a.fillStyle = c
            a.beginPath()
            if (g === K && Math.abs(e[5]) < 0.15) {
              let end = project(0, 0.5, 0, o.matrixWorld),
                base = project(0, -0.5, 0, o.matrixWorld)
              a.moveTo(base[0], base[1] - X)
              a.lineTo(end[0], end[1])
              a.lineTo(base[0], base[1] + X)
            } else if (g === K) {
              a.moveTo(u, v - L / 2)
              a.lineTo(u + X, v + L / 2)
              a.ellipse(u, v + L / 2, X, X * 0.14, 0, 0, pi)
            } else if (g === O) {
              let scaleY =
                o.scale.y < 0.03 ? Math.min(1, Math.abs(C.position.y - e[13]) / d) * s * o.scale.z : L
              if (X > 4 && (!b.isMeshBasicMaterial || o === moon)) {
                let grad = a.createRadialGradient(
                  u - X * 0.24,
                  v - scaleY * 0.37,
                  0,
                  u,
                  v,
                  Math.max(X, scaleY),
                )
                grad.addColorStop(0, b.color.clone().lerp(new T.Color('#fff9e7'), 0.113).getStyle())
                grad.addColorStop(0.48, c)
                grad.addColorStop(
                  0.91,
                  o === moon
                    ? '#fff1bf'
                    : b.color.clone().multiplyScalar(0.43).lerp(new T.Color('#44257d'), 0.19).getStyle(),
                )
                grad.addColorStop(1, o === moon ? '#ffe6ab' : b.color.clone().multiplyScalar(0.77).getStyle())
                a.fillStyle = grad
              }
              a.ellipse(u, v, X, scaleY, -Math.atan2(e[1], Math.hypot(e[0], e[2])), 0, 7)
            } else {
              a.shadowColor = '#ffb32b'
              a.shadowBlur = X * 0.7
              for (let j = 0; j < 10; j++) {
                let radius = (j % 2 ? 0.45 : 1) * X
                a.lineTo(u + sin((j * pi) / 5) * radius, v - cos((j * pi) / 5) * radius)
              }
            }
            a.fill()
            a.shadowBlur = 0
          },
        ])
      })
      queue.sort((a, b) => b[0] - a[0])
      const base = landscape(C.position.x, C.position.z)
      for (let [dist, fn] of queue) {
        a.globalAlpha = dist < 55 || mode == 2 ? 1 : Math.max(0.41, 1 - (dist - 55) * 0.0038)
        if (
          mode !== 2 &&
          !riding &&
          base !== null &&
          dist > 13 &&
          C.position.y > base &&
          Math.abs(F) < 0.82 &&
          Math.hypot(C.position.x, C.position.z) < 25.5
        ) {
          const edge =
            horizon + (H * (C.position.y - base + 0.06)) / (Math.cos(F) * Math.max(0.2, dist - 1.75))
          if (edge < h) {
            a.save()
            a.beginPath()
            a.rect(0, 0, w, Math.max(0, edge))
            a.clip()
            fn()
            a.restore()
            continue
          }
        }
        fn()
      }
      a.globalAlpha = 1
      if (girl.visible && (mode === 1 || mode === 3))
        patch(girl.position.x, girl.position.z, 0.65, '#241946', 0.89)

      a.fillStyle = flurry.material.color.getStyle()
      if (flurry.visible)
        for (let i = 0; i < pts.length; i += 3) {
          let [u, v, d] = project(
            pts[i] + flurry.position.x,
            pts[i + 1] + flurry.position.y,
            pts[i + 2] + flurry.position.z,
          )
          if (d > 0.32 && u > 0 && v > 0 && u < w && v < h) {
            a.globalAlpha = Math.min(1, 9 / d)
            const rad = Math.min(
              magic < 0 ? 4 : 8,
              (H * flurry.material.size * (magic < 0 ? 0.21 : 0.36)) / d,
            )
            if (magic >= 0 && rad > 3.1) {
              a.save()
              a.translate(u, v)
              a.rotate(clock.elapsedTime * 0.48 + i)
              a.beginPath()
              if (magic === 1) {
                a.lineWidth = 1.12
                a.strokeStyle = a.fillStyle
                for (let n = 0; n < 6; n++) {
                  a.rotate(pi / 3)
                  a.moveTo(0, 0)
                  a.lineTo(0, -rad)
                  a.moveTo(-rad * 0.3, -rad * 0.76)
                  a.lineTo(0, -rad * 0.53)
                  a.lineTo(rad * 0.3, -rad * 0.76)
                }
                a.stroke()
              } else if (magic === 2) {
                for (let n = 0; n < 5; n++) {
                  a.rotate(pi * 0.4)
                  a.beginPath()
                  a.ellipse(0, -rad * 0.43, rad * 0.27, rad * 0.52, 0, 0, 7)
                  a.fill()
                }
              } else {
                for (let n = 0; n < 10; n++) {
                  const radius = n % 2 ? rad * 0.39 : rad
                  a.lineTo(sin((n * pi) / 5) * radius, -cos((n * pi) / 5) * radius)
                }
                a.fill()
              }
              a.restore()
            } else {
              a.beginPath()
              a.arc(u, v, rad, 0, 7)
              a.fill()
            }
          }
        }
      a.globalAlpha = 1
    },
  }
}
