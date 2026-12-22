import * as T from '../three.module.min.js'
const { sin, cos, PI, abs, min, max, floor, sqrt, hypot } = Math
let seed = 40
function rand() {
  seed = (1664525 * seed + 1013904223) >>> 0
  return seed / 4294967296
}
const clamp = (x, l = 0, h = 1) => max(l, min(h, x))
const tex = {}
export async function loadTextures() {
  await Promise.all(['sky','window','fir'].map(function(n) {
    return new Promise(function(resolve, reject) {
      var p = new Image();
      p.onload = function(){tex[n]=p;resolve();};
      p.onerror = function(){reject(new Error('无法加载场景纹理 '+n));};
      p.src = './aurora/'+n+'.webp';
    });
  }));
}
function paint(n, w, h, fn) {
  let a = document.createElement('canvas')
  a.width = w
  a.height = h
  fn(a.getContext('2d'), w, h)
  tex[n] = a
}
function haze(a, x, y, d, col, alpha = 1) {
  let g = a.createRadialGradient(x, y, 0, x, y, d)
  g.addColorStop(0, col)
  g.addColorStop(1, col + '00')
  a.save()
  a.globalAlpha *= alpha
  a.fillStyle = g
  a.fillRect(x - d, y - d, d * 2, d * 2)
  a.restore()
}
function oval(a, x, y, w, h, col) {
  a.fillStyle = col
  a.beginPath()
  a.ellipse(x, y, w, h, 0, 0, PI * 2)
  a.fill()
}
function sparkle(a, x, y, d, col) {
  a.fillStyle = col
  a.beginPath()
  for (let j = 0; j < 8; j++) {
    let v = d * (j % 2 ? 0.2 : 1)
    a.lineTo(x + sin((j * PI) / 4) * v * 0.72, y + cos((j * PI) / 4) * v)
  }
  a.fill()
}
function grain(a, w, h, amount) {
  let data = a.getImageData(0, 0, w, h),
    v = data.data
  for (let i = 0; i < v.length; i += 4) {
    let k = (rand() + rand() - 1) * amount
    v[i] += k
    v[i + 1] += k
    v[i + 2] += k
  }
  a.putImageData(data, 0, 0)
}
for (let [n, c] of [
  ['halo', '#ff9d34'],
  ['aura', '#ffdf9b'],
  ['mist', '#f7ceff'],
])
  paint(n, 128, 128, (a) => {
    haze(a, 64, 64, 64, c, 0.15)
    haze(a, 64, 64, 42, c, 0.23)
    haze(a, 64, 64, 23, c, 0.37)
    haze(a, 64, 64, 9, c, 0.51)
  })
paint('star', 128, 128, (a) => {
  haze(a, 64, 64, 64, '#ffae28', 0.31)
  haze(a, 64, 64, 29, '#ffdb68')
  sparkle(a, 64, 64, 54, '#fff4bd')
  a.translate(64, 64)
  a.rotate(0.785)
  sparkle(a, 0, 0, 30, '#ffe493')
})
paint('smoke', 256, 256, (a) => {
  for (let i = 0; i < 120; i++)
    haze(a, 128 + rand() * 112 - 56, 128 + rand() * 106 - 53, 24 + rand() * 40, '#dcd5ff', 0.067)
})
paint('oak', 256, 512, (a, w, h) => {
  a.fillStyle = '#513042'
  a.fillRect(0, 0, w, h)
  for (let i = 0; i < 350; i++) {
    let x = rand() * w
    a.beginPath()
    for (let y = 0; y <= h; y += 8) a.lineTo(x + sin(y / 51 + x) * 3 + sin(y / 15) * 0.9, y)
    a.lineWidth = 0.5 + rand() * 4
    a.strokeStyle = i % 2 ? '#f5ae6418' : '#120f322a'
    a.stroke()
  }
  for (let i = 0; i < 5; i++) oval(a, rand() * w, rand() * h, 3, 11, '#2d192e87')
  grain(a, w, h, 14)
})
paint('ice', 256, 256, (a, w, h) => {
  let g = a.createLinearGradient(0, 0, 0, h)
  ;['#fce9fa', '#cec9fa', '#8682c5', '#545086'].forEach((c, j) => g.addColorStop(j / 3, c))
  a.fillStyle = g
  a.fillRect(0, 0, w, h)
  for (let i = 0; i < 1750; i++) oval(a, rand() * w, rand() * h, rand() * 2, 1, '#ffffff48')
  grain(a, w, h, 14)
})
paint('glass', 128, 256, (a, w, h) => {
  a.fillStyle = '#ed6e14'
  a.fillRect(0, 0, w, h)
  haze(a, 64, 143, 136, '#ffcd56')
  haze(a, 64, 143, 89, '#fff2a1')
  haze(a, 64, 153, 49, '#ffffff')
  for (let i = 0; i < 500; i++) oval(a, rand() * w, rand() * h, rand() * 1.55, 1, '#fff7b36b')
  grain(a, w, h, 15)
})
paint('pane', 128, 192, (a, w, h) => {
  a.fillStyle = '#281832'
  a.fillRect(0, 0, w, h)
  a.drawImage(tex.glass, 10, 10, w - 20, h - 20)
  a.fillStyle = '#763020'
  a.fillRect(60, 0, 8, h)
  a.fillRect(0, 67, w, 8)
  a.fillRect(0, 136, w, 6)
})
const posts = [-5, 3.65, 11.5, 19.35, 27.2, 35.05]
function pathTexture(n, side) {
  paint(n, 768, 4096, (a, w, h) => {
    a.fillStyle = '#a4a2df'
    a.fillRect(0, 0, w, h)
    for (let j = 0; j < 6800; j++)
      haze(a, rand() * w, rand() * h, rand() * 61 + 3, j % 2 ? '#6e69ad' : '#fce7ff', 0.147)
    for (let y = 0; y < h; y += 29)
      for (let x = -(floor(y / 29) % 2) * 31; x < w; x += 62) {
        let k = abs(x - w / 2) / w
        if (k + rand() * 0.27 > 0.351) continue
        a.globalAlpha = (0.5 + rand() * 0.416) * clamp(1.35 - 4 * k)
        a.fillStyle = ['#706a99', '#615e99', '#7772a4', '#575385', '#9987a4'][floor(rand() * 5)]
        a.strokeStyle = '#d8d5ff'
        a.lineWidth = 2.5
        a.beginPath()
        a.roundRect(x, y, 60, 27, 6)
        a.fill()
        a.stroke()
        a.globalAlpha = 1
      }
    for (let j = 0; j < 15600; j++) {
      let x = rand() * w,
        y = rand() * h,
        d = rand() ** 4 * 22 + 1
      haze(a, x, y, d, '#e6e2ff', rand() * 0.41)
    }
    for (let z of posts)
      for (let k of [-1, 1]) {
        let x = 384 + k * 282,
          y = ((38 - z) / 44) * h
        haze(a, x, y, 306, '#ffb86f', 0.87)
        haze(a, x, y, 142, '#fff3cf', 0.97)
        for (let t = 0; t < 11; t++) {
          let X = x - k * rand() * 195,
            Y = y + rand() * 278 - 139
          oval(a, X, Y, rand() * 31, 2, '#fffcc35d')
        }
        a.save()
        a.translate(384 + k * 321, y)
        a.rotate(0.58 * k)
        oval(a, 0, 55, 20, 100, '#48386851')
        a.restore()
      }
    for (let j = 0; j < 140; j++) {
      let y = j * 42,
        x = 336 + sin(j * 0.16) * 67 + (j % 2 ? 12 : -12)
      a.save()
      a.translate(x, y)
      a.rotate(j % 2 ? 0.21 : -0.21)
      a.globalAlpha = 0.5
      for (let k of [0, 1]) {
        oval(a, 0, 1 - k * 3, 7, 14, k ? '#514671' : '#f4edff')
      }
      a.restore()
    }
    for (let k of [-1, 1]) {
      let g = a.createLinearGradient(384 + k * 241, 0, 384 + k * 384, 0)
      g.addColorStop(0, '#30205c00')
      g.addColorStop(1, '#30205c99')
      a.fillStyle = g
      a.fillRect(384 + k * 241, 0, k * 144, h)
    }
    grain(a, w, h, 29)
    for (let j = 0; j < 24000; j++) {
      let x = rand() * w,
        y = rand() * h
      oval(a, x, y, rand() * 1.37, 0.8, '#fffcefaf')
      if (j % 98 == 0) sparkle(a, x, y, 3 + rand() * 4, '#fffef4')
    }
  })
}
pathTexture('path')
const faces = [],
  sprites = [],
  moving = []
const gold = '#ffd276',
  pearl = '#fff7bf',
  beam = '#3f2337',
  snow = '#c3c4f5',
  ink = '#221934',
  ruby = '#ac1437'
let source = faces
function quad(points, c, uv = [0, 0, 1, 0, 1, 1, 0, 1], order = 0) {
  let mid = points.reduce((p, q) => p.map((v, i) => v + q[i] * 0.25), [0, 0, 0])
  let span = Math.max(...points.map((p) => hypot(...p.map((v, i) => v - mid[i]))))
  source.push({ p: points, c, uv, mid, span, order })
}
function panel(x, y, z, w, h, c, yaw = 0) {
  let u = w * 0.5 * cos(yaw),
    v = w * 0.5 * sin(yaw)
  quad(
    [
      [x - u, y + h / 2, z - v],
      [x + u, y + h / 2, z + v],
      [x + u, y - h / 2, z + v],
      [x - u, y - h / 2, z - v],
    ],
    c,
  )
}
function box(x, y, z, w, h, d, c, cap, side, angle = 0) {
  let a = cos(angle),
    b = sin(angle)
  function pt(i, j, k) {
    let u = (i * w) / 2,
      v = (j * h) / 2
    return [x + u * a - v * b, y + v * a + u * b, z + (k * d) / 2]
  }
  let A = pt(-1, 1, -1),
    B = pt(1, 1, -1),
    C = pt(1, -1, -1),
    D = pt(-1, -1, -1),
    E = pt(-1, 1, 1),
    F = pt(1, 1, 1),
    G = pt(1, -1, 1),
    H = pt(-1, -1, 1)
  quad([A, B, C, D], c)
  quad([F, E, H, G], c)
  quad([E, A, D, H], side || c)
  quad([B, F, G, C], side || c)
  quad([E, F, B, A], cap || c)
  quad([D, C, G, H], side || c)
  let n = source.length - 6
  for (let normal of [
    [0, 0, -1],
    [0, 0, 1],
    [-a, -b, 0],
    [a, b, 0],
    [-b, a, 0],
    [b, -a, 0],
  ])
    source[n++].normal = normal
}
function sprite(x, y, z, w, h, c, glow = false) {
  let o = { x, y, z, w, h, c, glow }
  sprites.push(o)
  return o
}
function gleam(x, y, z, w, n = 'halo') {
  return sprite(x, y, z, w, w, n, true)
}
function rod(p, q, r, c) {
  const A = new T.Vector3(...p),
    B = new T.Vector3(...q),
    v = B.clone().sub(A).normalize(),
    u = v
      .clone()
      .cross(abs(v.y) > 0.9 ? new T.Vector3(1, 0, 0) : new T.Vector3(0, 1, 0))
      .normalize()
      .multiplyScalar(r),
    w = u.clone().cross(v)
  function pt(o, j) {
    return o
      .clone()
      .addScaledVector(u, cos((j * PI) / 2))
      .addScaledVector(w, sin((j * PI) / 2))
      .toArray()
  }
  for (let j = 0; j < 4; j++) quad([pt(A, j), pt(A, j + 1), pt(B, j + 1), pt(B, j)], c)
}
function turn(x, y, z, section, c, n = 10) {
  let point = (i, [r, v]) => [x + r * sin((2 * PI * i) / n), y + v, z + r * cos((2 * PI * i) / n)]
  for (let i = 0; i < n; i++)
    for (let j = 1; j < section.length; j++)
      quad(
        [
          point(i, section[j]),
          point(i + 1, section[j]),
          point(i + 1, section[j - 1]),
          point(i, section[j - 1]),
        ],
        typeof c === 'string' ? c : c[j - 1],
      )
}
function tree(x, y, z, h, lit = false) {
  sprite(x, y + h * 0.48, z, h * 0.61, h, 'fir')
  if (lit) {
    for (let j = 0; j < 8; j++)
      for (let k = 0; k < 48; k++) {
        let a = (k * PI) / 24 + 0.29 * j,
          r = h * (0.268 - 0.027 * j),
          X = x + sin(a) * r,
          Y = y + h * (0.132 + 0.103 * j + 0.023 * cos(a * 5)),
          Z = z + cos(a) * r
        gleam(X, Y, Z, k % 5 ? 0.33 : 0.69, k % 5 ? 'aura' : 'star')
      }
    gleam(x, y + h * 0.982, z - 0.79, 2.24, 'star')
    gleam(x, y + h * 0.988, z - 0.72, 3.56)
  }
}

// In the painter's coordinates depth is -worldZ. A local bridge runs from its island inwards.
export function deck(i, angle, rise) {
  const first = faces.length,
    firstSprite = sprites.length
  const grade = (z) => rise * clamp(1 - z / 24) + 0.026
  // A sloped deck with a continuous painted light map.
  for (let j = -6; j < 36; j++)
    for (let i = -4; i < 4; i++) {
      let p = (a, b) => [a * 0.8, grade(b), b],
        u = (i + 4) / 8,
        v = (37 - j) / 44
      quad(
        [p(i, j + 1), p(i + 1, j + 1), p(i + 1, j), p(i, j)],
        'path',
        [u, v, u + 0.125, v, u + 0.125, v + 1 / 44, u, v + 1 / 44],
        -0.04,
      )
    }
  for (let k of [-1, 1]) {
    for (let j = -3; j < 29; j += 2) {
      let x = k * 3.01,
        y = grade(j)
      box(x, y + 0.57, j, 0.2, 1.27, 0.23, 'oak', '#bab7ed', '#40283c')
      turn(
        x,
        y + 1.19,
        j,
        [
          [0.159, 0],
          [0.161, 0.089],
          [0.104, 0.162],
          [0.001, 0.195],
        ],
        'ice',
        7,
      )
      if (j >= 27) continue
      for (let level of [0.43, 1.046]) {
        let p = [x, y + level, j],
          q = [x, grade(j + 2) + level, j + 2]
        rod(p, q, 0.114, 'oak')
        p[1] += 0.107
        q[1] += 0.107
        rod(p, q, 0.094, 'ice')
      }
      for (let l = 0; l < 8; l++) {
        let z = j + l * 0.25,
          h = grade(z) + 0.92 - 0.19 * sin((l * PI) / 8)
        rod(
          [x - k * 0.138, h, z],
          [x - k * 0.138, grade(z + 0.25) + 0.92 - 0.19 * sin(((l + 1) * PI) / 8), z + 0.25],
          0.057,
          '#133541',
        )
        gleam(x - k * 0.184, h, z, 0.28, 'aura')
      }
    }
    for (let z of posts) {
      if (z > 26) continue
      let x = k * 2.977,
        y = grade(z),
        X = x - k * 0.624
      box(x, y + 1.626, z, 0.25, 3.252, 0.27, 'oak', ink, '#5d3441')
      for (let p of [0.17, 1.225, 2.957, 3.217]) box(x, y + p, z, 0.291, 0.083, 0.309, '#b87637', gold, beam)
      box(x - k * 0.325, y + 3.12, z, 1.033, 0.126, 0.178, 'oak')
      box(x - k * 0.325, y + 3.22, z, 1.078, 0.116, 0.211, 'ice', snow)
      rod([x, y + 2.578, z], [X, y + 3.12, z], 0.056, beam)
      rod([X, y + 3.12, z], [X, y + 2.822, z], 0.034, ink)
      turn(
        X,
        y + 2.027,
        z,
        [
          [0.023, -0.139],
          [0.234, 0],
          [0.262, 0.076],
          [0.228, 0.111],
          [0.308, 0.622],
          [0.362, 0.677],
          [0.135, 0.87],
          [0.074, 0.931],
        ],
        [ink, '#8b5427', ink, 'glass', beam, 'ice', ink],
        8,
      )
      for (let i = 0; i < 8; i++) {
        let a = (i * PI) / 4
        rod(
          [X + 0.233 * sin(a), y + 2.13, z + 0.233 * cos(a)],
          [X + 0.315 * sin(a), y + 2.657, z + 0.315 * cos(a)],
          0.015,
          beam,
        )
      }
      gleam(X, y + 2.38, z, 3.07)
      gleam(X, y + 2.349, z, 0.98, 'aura')
      for (let s of [-1, 1]) {
        box(x + s * 0.12, y + 1.63, z - 0.175, 0.229, 0.129, 0.099, ruby, '#ff4a44', '#6c132e', s * 0.321)
        box(x + s * 0.081, y + 1.46, z - 0.15, 0.089, 0.32, 0.069, ruby, '#fd7441', beam, s * 0.268)
      }
    }
    for (let j = 0; j < 10; j++) {
      let z = rand() * 28
      tree(k * (5.17 + rand() * 3), grade(z) - 6.83, z, 7.8 + rand() * 5)
    }
    tree(k * 5.68, grade(4.91) - 6.9, 4.91, 11.56)
  }

  const c = -cos(angle),
    b = sin(angle)
  function transform([u, y, d], delta = 52) {
    return [u * c + b * (d - delta), y, c * (d - delta) - b * u]
  }
  for (let f of faces.slice(first)) {
    f.p = f.p.map((v) => transform(v))
    f.mid = transform(f.mid)
    if (f.normal) f.normal = transform(f.normal, 0)
    f.zone = i
  }
  for (let o of sprites.slice(firstSprite)) {
    ;[o.x, o.y, o.z] = transform([o.x, o.y, o.z])
  }
}
export function fir(x, y, z, h, lit) {
  tree(x, y, -z, h, lit)
}
export function shopfront(x, y, z, angle, w, h, id) {
  panel(x, y, -z, w, h, id, angle)
}
export const images = tex
function house(x, y, z, w, color, detail = false) {
  let h = w * 0.742,
    d = w * 0.81
  box(x, y + h * 0.5, z, w, h, d, color, beam, '#423151')
  let front = z - d * 0.5 - 0.018
  quad(
    [
      [x, y + 1.58 * h, front],
      [x, y + 1.58 * h, front],
      [x + w * 0.5, y + h - 0.04, front],
      [x - w * 0.5, y + h - 0.04, front],
    ],
    color,
  )
  box(x, y + h * 0.54, front, w, 0.065, w * 0.03, beam)
  for (let k of [-1, 1]) {
    box(
      x + k * 0.266 * w,
      y + 1.25 * h,
      z,
      w * 0.812,
      w * 0.088,
      d * 1.199,
      'ice',
      '#d6d4ff',
      '#685680',
      -k * 0.658,
    )
    box(x + k * 0.266 * w, y + 1.151 * h, z, w * 0.812, w * 0.062, d * 1.201, 'oak', beam, beam, -k * 0.658)
    if (x !== 5.82)
      for (let j = 0; j < 2; j++) {
        let X = x + k * 0.259 * w,
          Y = y + h * (0.253 + j * 0.468)
        panel(X, Y, front - 0.095, w * 0.161, h * 0.291, 'pane')
        gleam(X, Y, front - 0.14, w * 0.625)
        panel(x + k * 0.505 * w, Y, z, w * 0.154, h * 0.271, 'pane', PI / 2)
      }
    if (detail && x !== 5.82) {
      let X = x + k * w * 0.43
      box(X, y + h * 0.49, front - 0.079, w * 0.042, h * 0.99, 0.123, 'oak')
      for (let j = 0; j < 2; j++) {
        let X = x + k * 0.259 * w,
          Y = y + h * (0.253 + j * 0.468)
        box(X, Y - h * 0.154, front - 0.147, w * 0.205, h * 0.021, 0.21, 'ice', snow)
        for (let l of [-1, 1])
          box(
            X + l * w * 0.105,
            Y,
            front - 0.117,
            w * 0.043,
            h * 0.302,
            0.061,
            '#164052',
            '#216363',
            '#162336',
          )
      }
    }
    if (detail)
      for (let j = 0; j < 9; j++)
        gleam(x + k * j * w * 0.064, y + h * (1.389 - j * 0.065), z - d * 0.628, 0.424, 'aura')
  }
  box(x - w * 0.302, y + h * 1.26, z, w * 0.117, w * 0.485, w * 0.111, '#6d4344', snow, '#423051')
  panel(x, y + h * 1.145, front - 0.11, w * 0.128, h * 0.247, 'pane')
  gleam(x, y + h * 1.145, front - 0.141, w * 0.675)
  if (x !== 5.82) box(x, y + h * 0.206, front - 0.122, w * 0.143, h * 0.412, 0.111, 'oak')
}

// Snow terraces beyond the walkable islands.
for (let j = 0; j < 6; j++)
  for (let i = 0; i < 8; i++) {
    const x = -68 + i * 6.3 - j * 1.23 + rand() * 1.8,
      z = 27 + j * 5.34 + rand() * 2,
      y = -5 + j * 2.66 - 0.08 * x + sin(i * 0.78) * 1.7
    if (hypot(x + 76, z) < 28 || hypot(x, z - 76) < 28) continue
    box(x, y - 9, z, 8.62, 18, 7.41, '#5a548a', '#b5b8ed', '#49487b')
    house(x, y, z, 3.6 + rand() * 2.2, ['#97595c', '#665080', '#895659', '#ad7060'][i % 4])
    tree(x + 3.34, y - 0.56, z - 1.8, 3 + rand() * 5)
  }
for (let j = 0; j < 4; j++)
  for (let i = 0; i < 9; i++) {
    let x = 26 + 6.4 * i,
      z = 39 + j * 6.11 + rand() * 2,
      y = -5 + j * 2.5 + sin(i * 0.9) * 1.2
    box(x, y - 7, z, 7.47, 14, 7.51, '#615389', '#b5b8ed', '#49487b')
    house(x, y, z, 4.4 + rand() * 1.55, ['#754863', '#62436a', '#954458'][i % 3])
    tree(x - 3, y - 0.52, z - 1.6, 5 + rand() * 5)
  }
// Stone viaduct and moving locomotive
for (let j = 0; j < 14; j++) {
  let x = -3.62 + j * 7.23,
    z = 31 + j * 0.445,
    h = 10.45 + j * 0.252
  box(x, h - 13, z, 1.32, 26, 1.534, '#534575', '#a9a6e6', '#423867')
  box(x + 3.616, h, z + 0.22, 7.376, 0.68, 1.51, '#5d5277', '#cac2ee', '#574269', 0.034)
  for (let i = 0; i < 12; i++) {
    let u = (i * PI) / 12,
      v = u + PI / 12
    let point = (t) => [x + 3.615 - 3.091 * cos(t), h - 3.378 + 3.24 * sin(t) + (0.124 * t) / PI, z - 0.762]
    let A = point(u),
      B = point(v)
    quad([[A[0], h - 0.138, A[2]], [B[0], h - 0.138, B[2]], B, A], '#71618b')
    rod(A, B, 0.109, '#b994a2')
  }
  gleam(x, h - 1.03, z - 0.985, 2.64, 'aura')
}
for (let j = 0; j < 18; j++) {
  let x = 85 + j * 1.8,
    z = 31 + 0.9 * j
  tree(x, -12, z, 19 + sin(j * 13.6) * 3 + j * 0.41)
  tree(x + 1, -16, z + 3.2, 21 + cos(j) * 3 + j * 0.35)
}
const train = []
source = train
for (let j = 0; j < 6; j++) {
  let x = -j * 4.31
  box(x, 1.317, 0, 4.113, 1.18, 1.378, j ? '#8b2333' : '#322438', ink, ink)
  box(x, 1.989, 0, 4.21, 0.22, 1.421, '#3e2844', '#9d9bc6', ink)
  box(x, 0.689, 0, 4.224, 0.129, 1.473, gold)
  for (let i = 0; i < 6; i++) panel(x - 1.572 + i * 0.631, 1.414, -0.706, 0.395, 0.539, 'glass')
}
turn(
  1.467,
  2.041,
  0,
  [
    [0.236, 0],
    [0.204, 0.516],
    [0.378, 0.822],
  ],
  ink,
)
source = faces
const steam = Array.from({ length: 32 }, () => sprite(0, 0, 0, 2, 2, 'smoke'))
let frontLight = gleam(0, 0, 0, 4, 'star')

let now = 0,
  trainOffset = 30
export function whistle(t) {
  trainOffset = 18 - t * 2.69
}
function express(t) {
  now = t
  let X = ((now * 2.69 + trainOffset) % 117) - 3,
    Y = 10.576 + X * 0.034,
    Z = 31.223 + X * 0.0616
  Object.assign(frontLight, { x: X + 2.124, y: Y + 1.38, z: Z })
  steam.forEach((p, i) => {
    let f = (now * 0.215 + i / 32) % 1
    p.x = X + 1.472 - f * 14
    p.y = Y + 2.928 + sqrt(f) * 2.706 + sin(i * 5) * f
    p.z = Z + 0.11 * cos(i)
    p.w = p.h = 1.59 + f * 5
    p.alpha = 0.76 * (1 - f)
  })
  frontLight.alpha = X < 97 ? 1 : 0
  for (const o of steam) if (o.x < -3.6 || o.x > 97) o.alpha = 0
  return [X, Y, Z]
}

export function enable(renderer, scene, cam, tint) {
  const maps = {}
  for (let [id, img] of Object.entries(tex)) {
    let t = (maps[id] = new T.Texture(img))
    t.needsUpdate = true
    t.colorSpace = T.SRGBColorSpace
    t.anisotropy = 4
  }
  scene.fog = new T.FogExp2('#aaa5fa', 0.0067)
  // Continuous mirrored sky dome. Azimuth zero is the village.
  const sky = new T.Mesh(
    new T.SphereGeometry(281, 96, 64),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: { sky: { value: maps.sky } },
      vertexShader: `varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec3 dir;uniform vec3 tint;uniform sampler2D sky;void main(){vec3 d=normalize(dir);float u=atan(d.x,-d.z)/1.570796327+.5;u=1.-abs(mod(u,2.)-1.);float v=.50+asin(clamp(d.y,-1.,1.))/1.29;vec3 c=texture2D(sky,vec2(u,clamp(v,.002,.998))).rgb;c=mix(c,vec3(.003,.008,.08),smoothstep(.94,1.24,v));gl_FragColor=vec4(c*tint,1.);}`,
    }),
  )
  sky.material.uniforms.tint = { value: tint }
  scene.add(sky)
  function build(list) {
    let groups = {},
      root = new T.Group()
    for (let { c, p, uv } of list) {
      let id = maps[c] ? c : 'plain',
        g = (groups[id] ??= { points: [], colors: [], uv: [] }),
        color = new T.Color(maps[c] ? 'white' : c)
      for (let i of [0, 1, 2, 0, 2, 3]) {
        g.points.push(p[i][0], p[i][1], -p[i][2])
        g.uv.push(uv[i * 2], 1 - uv[i * 2 + 1])
        g.colors.push(color.r, color.g, color.b)
      }
    }
    for (let [id, data] of Object.entries(groups)) {
      let g = new T.BufferGeometry()
      for (let [name, src, n] of [
        ['position', data.points, 3],
        ['color', data.colors, 3],
        ['uv', data.uv, 2],
      ])
        g.setAttribute(name, new T.Float32BufferAttribute(src, n))
      g.computeVertexNormals()
      let mat = new T.MeshBasicMaterial({ vertexColors: true, map: maps[id] || null, side: T.DoubleSide })
      if (['plain', 'ice', 'oak'].includes(id)) {
        mat.onBeforeCompile = (s) => {
          s.vertexShader =
            'varying vec3 wp;\n' +
            s.vertexShader.replace(
              '#include <worldpos_vertex>',
              `#include <worldpos_vertex>
 wp=(modelMatrix*vec4(transformed,1.)).xyz;`,
            )
          s.fragmentShader =
            'varying vec3 wp;\n' +
            s.fragmentShader.replace(
              '#include <color_fragment>',
              `#include <color_fragment>
 vec3 norm=normalize(cross(dFdx(wp),dFdy(wp)));
 float nearestLamp=3.65+clamp(floor((52.-wp.z-3.65)/7.85+.5),-1.,4.)*7.85;
 vec3 bulb=vec3(sign(wp.x)*2.353,6.46-.17*clamp(nearestLamp,0.,24.),52.-nearestLamp);
 vec3 L=bulb-wp;
 float pool=(.2+max(0.,dot(norm,normalize(L))))/(1.+dot(L,L));
 float moon=.5+.5*dot(norm,normalize(vec3(-.6,.7,.5)));
 diffuseColor.rgb*=vec3(.47,.48,.67)+vec3(.61,.65,.53)*moon+pool*vec3(2.6,1.25,.35);
 diffuseColor.rgb+=pool*vec3(.063,.022,.005);`,
            )
        }
      }
      if (id === 'path')
        mat.onBeforeCompile = (s) => {
          s.uniforms.uTime = { value: 0 }
          mat.userData.shader = s
          s.fragmentShader =
            'uniform float uTime;\n' +
            s.fragmentShader.replace(
              '#include <map_fragment>',
              `#include <map_fragment>
 vec2 p=floor(vMapUv*vec2(1650.,8000.));float grain=fract(sin(dot(mod(p,457.),vec2(21.83,17.131)))*8943.);
 float glint=smoothstep(.992,1.,grain)*pow(.5+.5*sin(uTime*2.6+dot(p,vec2(.02,.01))),6.);
 diffuseColor.rgb+=vec3(.94,.86,1.)*glint; `,
            )
        }
      root.add(new T.Mesh(g, mat))
    }
    scene.add(root)
    return root
  }
  const terrain = build(faces),
    rail = build(train)
  // Render high-detail transparent tree impostors and additive halo particles in batches.
  const sets = {}
  for (let o of sprites) (sets[o.c] ??= []).push(o)
  let batches = []
  for (let [id, items] of Object.entries(sets)) {
    let add = items[0].glow
    const mat = new T.ShaderMaterial({
      uniforms: { uAtlas: { value: maps[id] } },
      depthWrite: !add && id === 'fir',
      transparent: true,
      blending: add ? T.AdditiveBlending : T.NormalBlending,
      vertexShader: `attribute vec3 offset;attribute vec3 dims;varying vec2 st;varying float alpha;void main(){st=uv;vec4 v=modelViewMatrix*vec4(offset,1.);alpha=dims.z;v.xy+=position.xy*dims.xy;v.z+=.036;gl_Position=projectionMatrix*v;}`,
      fragmentShader: `varying vec2 st; varying float alpha;uniform sampler2D uAtlas;void main(){vec4 c=texture2D(uAtlas,st);if(c.a<.04)discard;gl_FragColor=vec4(c.rgb,alpha*c.a);}`,
    })
    let g = new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1, 1))
    g.instanceCount = items.length
    for (let n of ['offset', 'dims'])
      g.setAttribute(n, new T.InstancedBufferAttribute(new Float32Array(items.length * 3), 3))
    const mesh = new T.Mesh(g, mat)
    mesh.frustumCulled = false
    mesh.renderOrder = add ? 4 : 2
    scene.add(mesh)
    batches.push([g, items, id])
  }
  const target = new T.WebGLRenderTarget(1, 1, {
    samples: 0,
    generateMipmaps: true,
    minFilter: T.LinearMipmapLinearFilter,
  })
  const out = new T.Scene(),
    ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  out.add(
    new T.Mesh(
      new T.PlaneGeometry(2, 2),
      new T.ShaderMaterial({
        uniforms: { frame: { value: target.texture } },
        depthTest: false,
        depthWrite: false,
        vertexShader: `varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
        fragmentShader: `varying vec2 st;uniform sampler2D frame;void main(){vec3 c=texture2D(frame,st).rgb;vec3 a=textureLod(frame,st,2.7).rgb;vec3 b=textureLod(frame,st,4.9).rgb;c+=max(a-.32,0.)*.28+max(b-.26,0.)*.14;c+=.01*vec3(.36,.32,.8);gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`,
      }),
    ),
  )

  return (t, low) => {
    const [X, Y, Z] = express(t),
      x = cam.position.x,
      z = -cam.position.z
    const W = renderer.domElement.width,
      H = renderer.domElement.height
    if (target.width !== W || target.height !== H) target.setSize(W, H)
    sky.position.copy(cam.position)
    rail.position.set(X, Y, -Z)
    rail.rotation.y = 0.0615
    rail.rotation.z = 0.034
    for (let mesh of terrain.children)
      if (mesh.material.userData.shader) mesh.material.userData.shader.uniforms.uTime.value = now
    for (let [g, items, id] of batches) {
      if (id === 'fir')
        items.sort((a, b) => (b.x - x) ** 2 + (b.z - z) ** 2 - (a.x - x) ** 2 - (a.z - z) ** 2)
      items.forEach((o, i) => {
        g.attributes.offset.setXYZ(i, o.x, o.y, -o.z)
        g.attributes.dims.setXYZ(i, o.w, o.h, o.alpha ?? 1)
      })
      g.attributes.offset.needsUpdate = g.attributes.dims.needsUpdate = true
    }
    if(low){renderer.setRenderTarget(null);renderer.render(scene,cam);return;}
    renderer.setRenderTarget(target)
    renderer.render(scene, cam)
    renderer.setRenderTarget(null)
    renderer.render(out, ortho)
  }
}
export function panorama(a, W, H, F, cam) {
  let yaw = -cam.rotation.y,
    pitch = cam.rotation.x
  a.fillStyle = '#10245a'
  a.fillRect(0, 0, W, H)
  let ww = F * Math.PI / 2,
    hh = F * 1.294,
    base = W / 2 - ww / 2 - yaw * F,
    top = H / 2 - hh / 2 + pitch * F
  for (let i = floor(-base / ww); i <= floor((W - base) / ww); i++) {
    a.save()
    a.translate(base + ww * i + (i % 2 ? ww : 0), top)
    if (i % 2) a.scale(-1, 1)
    a.drawImage(tex.sky, 0, 0, ww + 1, hh)
    a.restore()
  }
  if (top > -hh * 0.15) {
    let g = a.createLinearGradient(0, top, 0, top + hh * 0.15)
    g.addColorStop(0, '#10245a')
    g.addColorStop(1, '#10245a00')
    a.fillStyle = g
    a.fillRect(0, top - 1, W, hh * 0.15 + 1)
  }
  if (top + hh < H + hh * 0.15) {
    let g = a.createLinearGradient(0, top + hh * 0.85, 0, top + hh)
    g.addColorStop(0, '#b9b9f300')
    g.addColorStop(1, '#b9b9f3')
    a.fillStyle = g
    a.fillRect(0, top + hh * 0.85, W, H)
  }
}
export function visibleSurfaces(a, W, H, F, cam, shared, t, inside) {
  const x = cam.position.x,
    z = -cam.position.z,
    eye = cam.position.y,
    yaw = -cam.rotation.y,
    pitch = cam.rotation.x
  const [X, Y, Z] = express(t)
  function tri(img, P, Q) {
    let [[x0, y0], [x1, y1], [x2, y2]] = P,
      [[u, v], [u1, v1], [u2, v2]] = Q,
      M = u1 - u,
      N = v1 - v,
      R = u2 - u,
      S = v2 - v,
      det = M * S - N * R
    if (!det) return
    let A = ((x1 - x0) * S - (x2 - x0) * N) / det,
      B = ((y1 - y0) * S - (y2 - y0) * N) / det,
      C = ((x2 - x0) * M - (x1 - x0) * R) / det,
      D = ((y2 - y0) * M - (y1 - y0) * R) / det
    let cx = (x0 + x1 + x2) / 3,
      cy = (y0 + y1 + y2) / 3
    a.save()
    a.beginPath()
    for (let [u, v] of P) {
      let k = 0.72 / max(0.1, hypot(u - cx, v - cy))
      a.lineTo(u + (u - cx) * k, v + (v - cy) * k)
    }
    a.closePath()
    a.clip()
    a.setTransform(A, B, C, D, x0 - A * u - C * v, y0 - B * u - D * v)
    let l = max(0, min(u, u1, u2) - 2),
      top = max(0, min(v, v1, v2) - 2),
      w = min(img.width, max(u, u1, u2) + 2) - l,
      h = min(img.height, max(v, v1, v2) + 2) - top
    a.drawImage(img, l, top, w, h, l, top, w, h)
    a.restore()
  }
  function textured(p, img, depth) {
    if (depth > 0) {
      const half = (a, b) => a.map((v, i) => (v + b[i]) * 0.5)
      let [A, B, C, D] = p,
        L = half(A, D),
        R = half(B, C),
        T = half(A, B),
        M = half(C, D),
        O = half(T, M)
      for (let q of [
        [A, T, O, L],
        [T, B, R, O],
        [L, O, M, D],
        [O, R, C, M],
      ])
        textured(q, img, depth - 1)
      return
    }
    let P = p.map(([u, v, d]) => [W / 2 + (u * F) / d, H / 2 - (v * F) / d])
    if (
      P.every((q) => q[0] < 0) ||
      P.every((q) => q[0] > W) ||
      P.every((q) => q[1] < 0) ||
      P.every((q) => q[1] > H)
    )
      return
    for (let j of [1, 2]) {
      let index = [0, j, j + 1]
      tri(
        img,
        index.map((i) => P[i]),
        index.map((i) => [p[i][3] * img.width, p[i][4] * img.height]),
      )
    }
  }
  let queue = [],
    cs = cos(yaw),
    sn = sin(yaw),
    sp = sin(pitch),
    cp = cos(pitch)
  function view(u, v, w) {
    u -= x
    v -= eye
    w -= z
    let D = u * sn + w * cs
    return [u * cs - w * sn, v * cp - D * sp, D * cp + v * sp]
  }
  function mesh(ar, moving) {
    for (let { p, c, uv, mid, span, order, normal, zone } of ar) {
      if (
        !moving &&
        normal &&
        (x - mid[0]) * normal[0] + (eye - mid[1]) * normal[1] + (z - mid[2]) * normal[2] <= 0
      )
        continue
      let tr = moving ? ([u, v, w]) => view(u + X, v + Y + u * 0.034, w + Z + u * 0.0615) : (q) => view(...q)
      let [u, v, d] = tr(mid)
      if (
        d + span < 0.08 ||
        (inside && d > 9) ||
        (zone && d > 42 && c !== 'path' && span < 0.35) ||
        abs(u) > (W * 0.5 * d) / F + span * 2 ||
        abs(v) > (H * 0.5 * d) / F + span * 2 ||
        F * span < d * 0.57
      )
        continue
      let V = p.map((q, j) => [...tr(q), uv[j * 2], uv[j * 2 + 1]])
      if (V.some((q) => q[2] < 0.08)) {
        let t = []
        for (let i = 0; i < 4; i++) {
          let q = V[i],
            r = V[(i + 1) % 4]
          if (q[2] >= 0.08) t.push(q)
          if (q[2] >= 0.08 != r[2] >= 0.08)
            t.push(q.map((n, j) => n + ((r[j] - n) * (0.08 - q[2])) / (r[2] - q[2])))
        }
        if (t.length < 3) continue
        V = t
      }
      let sortDepth = d - order
      if (!moving && (c === 'window' || c === 'pane') && d > 2)
        sortDepth = (mid[0] - x) * sn + (mid[2] - z) * cs
      queue.push([sortDepth + (c === 'path' ? 0.23 : 0), 0, V, c, span])
    }
  }
  mesh(faces, false)
  mesh(train, true)
  for (let o of sprites) {
    let [u, v, d] = view(o.x, o.y, o.z)
    if (d < 0.082 || (inside && d > 9)) continue
    let s = F / d,
      xx = W * 0.5 + u * s,
      yy = H * 0.5 - v * s
    if (xx + (s * o.w) / 2 < 0 || xx - (s * o.w) / 2 > W || yy + (s * o.h) / 2 < 0 || yy - (s * o.h) / 2 > H)
      continue
    queue.push([d - (o.glow ? 0.122 : 0), 1, o, xx, yy, s])
  }

  for (let [d, type, V, c, span, s] of queue)
    shared.push([
      d,
      () => {
        if (type) {
          a.globalAlpha = V.alpha ?? 1
          if (V.glow) a.globalCompositeOperation = 'lighter'
          a.drawImage(tex[V.c], c - V.w * s * 0.5, span - V.h * s * 0.5, V.w * s, V.h * s)
          a.globalAlpha = 1
          a.globalCompositeOperation = 'source-over'
          return
        }
        let img = tex[c]
        if (img && (d < 32 || c === 'window' || c === 'pane' || c === 'path')) {
          if (V.length == 4) textured(V, img, c === 'window' ? 2 : c === 'path' && d < 4 ? 1 : 0)
          else
            for (let i = 1; i < V.length - 1; i++) {
              let t = [V[0], V[i], V[i + 1]]
              tri(
                img,
                t.map(([u, v, d]) => [W / 2 + (u * F) / d, H / 2 - (v * F) / d]),
                t.map((q) => [q[3] * img.width, q[4] * img.height]),
              )
            }
        } else {
          a.fillStyle = img
            ? {
                oak: '#4c2435',
                ice: '#b5b8ec',
                glass: '#ffcf73',
                pane: '#ffd07d',
                path: '#a9a4dc',
                window: '#e79545',
              }[c] || '#ffd599'
            : c
          a.beginPath()
          for (let [u, v, d] of V) a.lineTo(W / 2 + (u * F) / d, H / 2 - (v * F) / d)
          a.closePath()
          a.fill()
          if (d > 33) {
            a.fillStyle = 'rgba(146,132,214,' + min(0.38, (d - 33) * 0.008) + ')'
            a.fill()
          }
        }
      },
    ])
}
// Cabinets are lit from behind, with a shared brass frame and their own stock.
for (let [id, color] of [
  ['bar', '#553780'],
  ['post', '#175b62'],
  ['parcel', '#903353'],
])
  paint(id, 512, 544, (a, w, h) => {
    function frame(x, y, b, d, r, c) {
      a.fillStyle = c
      a.beginPath()
      a.roundRect(x, y, b, d, r)
      a.fill()
    }
    frame(0, 0, w, h, 0, '#321e34')
    frame(6, 6, 500, 532, 8, '#bc7b42')
    frame(10, 10, 492, 524, 8, '#4f2533')
    frame(21, 22, 470, 500, 58, color)
    haze(a, 252, 296, 293, '#ffae47', 0.77)
    for (let j = 0; j < 3; j++) {
      let y = 489 - j * 134
      frame(25, y, 462, 17, 5, '#673038')
      frame(25, y, 462, 4, 3, '#ffcf7c')
      for (let l = 0; l < 6; l++) {
        let x = 70 + l * 74,
          b = 36 + rand() * 42
        if (id === 'bar') {
          let c = ['#58ffeb', '#ac9df9', '#ffa950', '#ff969d'][l % 4]
          haze(a, x, y - b * 0.5, 68, c, 0.61)
          frame(x - 19, y - b, 38, b, 16, c)
          frame(x - 7, y - b - 19, 14, 27, 4, c)
          frame(x - 9, y - b - 22, 18, 8, 2, '#ffba65')
          frame(x - 18, y - b * 0.7, 36, 18, 4, '#ffe8bc')
          frame(x - 14, y - b + 11, 5, b * 0.58, 3, '#ffffff95')
        } else if (id === 'parcel') {
          let c = ['#c42340', '#3b9990', '#d25b2a', '#71336a'][l % 4]
          frame(x - 29, y - b, 58, b, 3, c)
          frame(x - 32, y - b - 3, 64, 12, 3, '#f49476')
          frame(x - 5, y - b, 10, b, 1, '#ffdfa2')
          for (let k of [-1, 1]) oval(a, x + k * 9, y - b - 6, 10, 6, '#ffe4a0')
        } else {
          frame(x - 32, y - b, 64, b, 4, '#653042')
          frame(x - 29, y - b + 3, 58, b - 6, 3, '#f8d093')
          a.strokeStyle = '#bf6d43'
          a.lineWidth = 3
          a.beginPath()
          a.moveTo(x - 28, y - b + 3)
          a.lineTo(x, y - b / 2)
          a.lineTo(x + 28, y - b + 3)
          a.stroke()
          oval(a, x, y - b / 2, 8, 8, '#bf2346')
        }
      }
    }
    for (let x of [175, 337]) {
      frame(x - 8, 19, 16, 507, 2, '#532239')
      frame(x - 5, 23, 3, 502, 1, '#e09158')
    }
    for (let i = 0; i < 43; i++) {
      let x = 30 + i * 10.7,
        y = 47 + 32 * sin((i * PI) / 14) ** 2
      oval(a, x, y, 18, 17, i % 2 ? '#1c503f' : '#29684c')
      if (i % 3 === 0) {
        oval(a, x, y + 13, 8, 9, '#c5263e')
        haze(a, x, y + 25, 31, '#ffbc32')
        sparkle(a, x, y + 24, 12, '#fff9be')
      }
    }
    for (let x of [99, 256, 415]) {
      haze(a, x, 128, 76, '#ffb340')
      sparkle(a, x, 132, 29, '#ffebad')
    }
    grain(a, w, h, 17)
  })
