import { paperStock, vertexShader, fragmentShader } from './paper'
import * as T from 'three'

// Yield between startup passes. Never schedule work inside the flight loop.
const yieldTask = () =>
  globalThis.scheduler?.yield?.() ??
  new Promise((resolve) => setTimeout(resolve, 0))

export async function startFlight(
  canvas,
  chapters,
  reduce,
  signal,
  refresh,
  sound,
) {
  const portrait = matchMedia(
    '(max-aspect-ratio:1/1), (max-width:760px) and (min-height:601px)',
  )
  const clamp = (x) => Math.max(0, Math.min(1, x))
  const mix = (a, b, k) => a + (b - a) * k
  const smooth = (t) => t * t * (3 - 2 * t)
  // A single cut sheet. Vertex values carry the occlusion of each crease.
  function paper() {
    const net = []
    const layout = new Map()
    const xyz = [],
      tone = [],
      bary = []
    function face(a, b, c, v = 1, shade = [1, 1, 1]) {
      ;[a, b, c].forEach((p, i) => {
        net.push(...(layout.get(p) || [p[0], p[1]]))
        xyz.push(...p)
        tone.push(v * shade[i])
        bary.push(i === 0 ? 1 : 0, i === 1 ? 1 : 0, i === 2 ? 1 : 0)
      })
    }
    const nose = [1.77, 0, 0.09],
      crown = [1.15, 0, 0.34],
      throat = [0.86, 0, -0.19],
      spine = [0.27, 0, 0.44],
      stern = [-0.96, 0, 0.07],
      belly = [-0.06, 0, -0.32]
    layout.set(nose, [2, 0])
    layout.set(crown, [1.28, 0])
    layout.set(spine, [0.14, 0])
    for (const s of [-1, 1]) {
      const jaw = [1.12, s * 0.145, 0.08],
        cheek = [0.84, s * 0.23, 0.17],
        chest = [0.52, s * 0.31, -0.025],
        hip = [-0.52, s * 0.22, -0.07],
        shoulder = [0.28, s * 0.27, 0.26]
      layout.set(jaw, [1.73, 0.27 * s])
      layout.set(cheek, [1.58, 0.42 * s])
      layout.set(chest, [1.45, 0.55 * s])
      layout.set(shoulder, [0.23, 0.31 * s])
      layout.set(hip, [-1.16, 0.84 * s])
      face(nose, crown, jaw, 1.02)
      face(nose, jaw, throat, 0.66)
      face(jaw, crown, cheek, 0.96)
      face(jaw, cheek, throat, 0.77)
      face(cheek, crown, spine, 1.03)
      face(cheek, spine, shoulder, 0.95)
      face(cheek, shoulder, chest, 1.0, [1, 0.55, 1])
      face(throat, cheek, chest, 0.91)
      face(chest, belly, throat, 0.71)
      face(chest, hip, belly, 0.88, [0.9, 0.42, 1])
      face(shoulder, hip, chest, 0.82, [0.4, 0.25, 0.85])
      face(shoulder, spine, stern, 0.96, [0.5, 1, 0.85])
      face(shoulder, stern, hip, 0.68)
      face(hip, stern, belly, 0.93)
      // Forked tail, two folded vanes
      const tail = [-2.0, s * 0.63, 0.19],
        line = [-1.63, s * 0.28, 0.18],
        root = [-0.61, 0, 0.1]
      layout.set(tail, [-2, 0])
      layout.set(line, [-1.69, 0.31 * s])
      face(tail, hip, root, 0.91, [1, 0.32, 0.63])
      face(root, line, tail, 1.08, [0.48, 0.96, 1])
      face(line, root, stern, 0.88)
      face(stern, line, [-1.48, 0, 0.075], 0.89)
      // Leading edge, elbow and primary folds
      const tip = [-1.58, s * 2.65, 0.93],
        elbow = [0.03, s * 1.39, 0.69],
        fold = [-0.33, s * 1.37, 0.55]
      const aft = [-0.66, s * 0.36, 0.08],
        base = [-0.15, s * 0.12, 0.33]
      layout.set(tip, [0, 2 * s])
      layout.set(elbow, [0.97, 1.03 * s])
      layout.set(aft, [-1.16, 0.84 * s])
      face(shoulder, chest, elbow, 0.93, [0.54, 0.8, 0.99])
      face(shoulder, elbow, tip, 1.03, [0.7, 1, 1.13])
      face(shoulder, tip, fold, 0.81, [0.54, 1.22, 1])
      face(shoulder, fold, base, 0.97, [0.74, 0.98, 0.34])
      face(hip, aft, stern, 0.72)
      face(hip, shoulder, aft, 0.83)
      face(base, aft, shoulder, 0.84, [0.39, 0.64, 0.7])
      let last = tip
      const pleats = 14
      for (let j = 1; j <= pleats; j++) {
        const q = j / pleats,
          valley = j % 2
        const edge = [
          -1.58 + 0.92 * q + 0.064 * valley,
          s * (2.65 - 2.29 * q - 0.041 * valley),
          0.93 - 0.85 * q + 0.16 * Math.sin(q * 3.14) - 0.115 * valley,
        ]
        const heel = [
          0.28 - 0.94 * q,
          s * (0.27 + 0.09 * q),
          0.26 - 0.18 * q - 0.042 * valley,
        ]
        const back =
          j === 1
            ? shoulder
            : [
                0.28 - 0.94 * (q - 1 / pleats),
                s * (0.27 + 0.09 * (q - 1 / pleats)),
                0.26 - 0.18 * (q - 1 / pleats) - 0.042 * (1 - valley),
              ]
        layout.set(edge, [-1.16 * q, (2 - 1.16 * q) * s])
        layout.set(heel, [0.23 - 1.39 * q, (0.31 + 0.53 * q) * s])
        if (j > 1)
          layout.set(back, [
            0.23 - 1.39 * (q - 1 / pleats),
            (0.31 + 0.53 * (q - 1 / pleats)) * s,
          ])
        face(back, last, edge, valley ? 0.84 : 1.05, [
          0.64,
          valley ? 1.22 : 0.79,
          valley ? 0.8 : 1.22,
        ])
        face(back, edge, heel, valley ? 0.84 : 1.05, [
          valley ? 0.8 : 0.48,
          valley ? 0.8 : 1.22,
          valley ? 0.48 : 0.8,
        ])
        face(back, heel, base, 0.7)
        last = edge
      }
    }
    const g = new T.BufferGeometry()
    g.setAttribute('net', new T.Float32BufferAttribute(net, 2))
    g.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
    g.setAttribute('tone', new T.Float32BufferAttribute(tone, 1))
    g.setAttribute('bary', new T.Float32BufferAttribute(bary, 3))
    return g
  }
  let renderer,
    scene,
    camera,
    flock = [],
    air,
    good = false,
    small = false,
    width,
    height
  let px = 0,
    py = 0,
    dx = 0,
    dy = 0,
    lastFrame = 0
  const sun = new T.Vector3()
  let stock, contact
  async function init() {
    const gl = canvas.getContext('webgl2', {
      alpha: true,
      antialias: true,
      premultipliedAlpha: true,
    })
    if (!gl) return
    await yieldTask()
    if (signal.aborted) return
    renderer = new T.WebGLRenderer({
      canvas,
      context: gl,
      alpha: true,
      antialias: true,
    })
    // A device may expose WebGL 2 but fail to link one of the materials.
    renderer.debug.onShaderError = (context, program, vertex, fragment) => {
      good = false
      canvas.parentElement.classList.remove('live')
      canvas.parentElement.classList.add('still')
      console.warn(
        'Using still image',
        context.getProgramInfoLog(program),
        context.getShaderInfoLog(vertex),
        context.getShaderInfoLog(fragment),
      )
    }
    await yieldTask()
    stock = await paperStock(yieldTask, signal)
    if (signal.aborted) {
      renderer.dispose()
      return
    }
    renderer.initTexture(stock)
    await yieldTask()
    if (signal.aborted) {
      stock.dispose()
      renderer.dispose()
      return
    }
    scene = new T.Scene()
    camera = new T.PerspectiveCamera(33, 1, 0.1, 110)
    air = new T.Group()
    scene.add(air)
    const geo = paper()
    for (let i = 0; i <= 14; i++) {
      const uniforms = {
        lead: { value: i === 0 ? 1 : 0 },
        stock: { value: stock },
        sunDir: { value: sun },
        flex: { value: 0 },
        bend: { value: 0 },
        trim: { value: 0 },
        fold: { value: 1 },
        fan: { value: 0 },
        haze: { value: 0 },
      }
      const mesh = new T.Mesh(
        geo,
        new T.ShaderMaterial({
          vertexShader,
          fragmentShader,
          uniforms,
          side: T.DoubleSide,
        }),
      )
      mesh.frustumCulled = false
      air.add(mesh)
      flock.push(mesh)
    }
    // The fold lifts off a plane that receives a soft, progressively
    // defocused silhouette. It leaves the draw list at takeoff.
    contact = new T.Mesh(
      new T.PlaneGeometry(7, 7),
      new T.ShaderMaterial({
        uniforms: { rise: { value: 0 }, closeFold: { value: 0 } },
        transparent: true,
        depthWrite: false,
        vertexShader: `
        varying vec2 at;
        void main(){
          at=position.xy;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
        fragmentShader: `
        varying vec2 at;
        uniform float rise,closeFold;
        void main(){
          vec2 p=abs(at);
          float sdf=(p.x+p.y*(1.+closeFold*2.)-2.)*.707;
          float penumbra=.14+closeFold*.58+rise*.9;
          float shadow=1.-smoothstep(-penumbra,penumbra,sdf);
          gl_FragColor=vec4(.32,.136,.052,shadow*(1.-rise)*.18);
        }`,
      }),
    )
    contact.renderOrder = -2
    air.add(contact)
    buildWake()
    relief()
    good = true
    canvas.addEventListener(
      'webglcontextlost',
      (e) => {
        e.preventDefault()
        good = false
        canvas.parentElement.classList.remove('live')
        refresh()
      },
      { signal },
    )
    canvas.addEventListener(
      'webglcontextrestored',
      () => {
        good = true
        measure()
        warmup()
      },
      { signal },
    )
  }
  // x, y, size, bank, yaw, pitch, wing lift, sweep, camera distance
  const shots = {
    victor: [0.714, 0.374, 0.117, -0.922, 0.35, 0.402, 0.02, 0, 10],
    powerx: [0.709, 0.356, 0.147, -0.44, 0.06, 1.34, 0.09, 0.12, 11],
    talkr: [0.282, 0.48, 0.155, -0.28, -0.19, 0.15, -0.36, 0.23, 8],
    edf: [0.74, 0.32, 0.102, -0.69, 0.35, 0.99, 0.15, 0.12, 14],
    naval: [0.766, 0.626, 0.159, -1.32, 0.27, 0.1, -0.05, -0.36, 7],
    mozilla: [0.278, 0.49, 0.128, 0.16, -0.14, 1.22, -0.28, 0.17, 13],
    genesys: [0.723, 0.475, 0.154, -0.55, 0.1, 0.28, -0.08, -0.12, 9],
    ces: [0.793, 0.342, 0.103, -0.38, -0.2, 0.92, -0.1, -0.01, 15],
    chiffres: [0.183, 0.386, 0.188, -0.69, 0.24, 0.72, 0.12, 0.05, 6],
    projets: [0.329, 0.336, 0.141, -0.77, 0.21, 0.53, 0.08, 0.02, 13],
    contact: [0.735, 0.438, 0.146, -0.8, 0.12, 0.34, 0.01, 0, 12],
  }
  const phones = {
    victor: [0.617, 0.534, 0.188],
    powerx: [0.54, 0.592, 0.146],
    talkr: [0.55, 0.624, 0.163],
    edf: [0.68, 0.58, 0.13],
    naval: [0.65, 0.69, 0.183],
    mozilla: [0.5, 0.62, 0.115],
    genesys: [0.57, 0.606, 0.176],
    ces: [0.656, 0.62, 0.132],
    chiffres: [0.403, 0.698, 0.127],
    projets: [0.68, 0.686, 0.142],
    contact: [0.63, 0.73, 0.152],
  }
  const first = [
    [0.454, 0.654, 0.046, -0.7, 0.39],
    [0.354, 0.746, 0.028, -0.42, 0.48],
    [0.254, 0.836, 0.041, -0.99, 0.29],
    [0.154, 0.782, 0.023, -0.37, 0.31],
    [0.191, 0.976, 0.031, -1.05, 0.5],
    [0.048, 0.807, 0.018, -0.45, 0.24],
    [0.563, 0.635, 0.02, -0.95, 0.36],
    [0.438, 0.852, 0.023, -0.84, 0.36],
    [0.34, 0.93, 0.016, -0.88, 0.27],
    [0.536, 0.774, 0.027, -0.67, 0.43],
    [0.449, 0.62, 0.017, -0.99, 0.24],
    [0.245, 0.718, 0.014, -0.6, 0.4],
    [0.097, 0.729, 0.012, -0.64, 0.23],
    [0.595, 0.643, 0.018, -0.74, 0.51],
  ]
  // Two ranks converge on the leader. Keep the inner pair clear of
  // the tail and let the outer pairs recede into the distance.
  const ranks = [
    [0.567, 0.649, 0.035],
    [0.774, 0.695, 0.032],
    [0.446, 0.757, 0.028],
    [0.839, 0.782, 0.023],
    [0.343, 0.852, 0.021],
    [0.904, 0.851, 0.016],
    [0.257, 0.922, 0.015],
  ]
  // Keep the outer birds on their own side through the first turn.
  // Each entry maps a bird from the opening shot to its rank in the V.
  const rankOrder = [0, 1, 2, 4, -1, 6, -1, 3, -1, 5]
  const closeUps = {
    powerx: [
      [0.298, 0.728, 0.061],
      [0.686, 0.772, 0.054],
      [0.122, 0.812, 0.041],
      [0.843, 0.844, 0.041],
    ],
    victor: [
      [0.205, 0.589, 0.049],
      [0.412, 0.686, 0.068],
      [0.086, 0.656, 0.037],
      [0.181, 0.725, 0.046],
    ],
    genesys: [
      [0.282, 0.793, 0.065],
      [0.136, 0.7, 0.055],
      [0.741, 0.379, 0.055],
      [0.885, 0.454, 0.039],
      [0.084, 0.812, 0.035],
    ],
    contact: [
      [0.166, 0.729, 0.056],
      [0.344, 0.832, 0.07],
      [0.091, 0.831, 0.04],
    ],
  }
  function pose(k, i) {
    const a = shots[k].slice()
    if (small) a.splice(0, 3, ...phones[k])
    if (i === 0) return a
    let [x, y, size, bank, yaw, angle, flex, fan, distance] = a
    const j = i - 1,
      u = j / 13,
      r = j * 0.95,
      side = j % 2 ? 1 : -1
    if (k === 'powerx' || (small && closeUps[k])) {
      const slots = small ? closeUps[k] : ranks
      const rank = small ? j : rankOrder[j]
      ;[x, y, size] = slots[rank] || [x, y, 0]
      if (k === 'powerx') {
        angle += (rank % 2 ? 1 : -1) * (0.14 + 0.026 * rank)
        bank = -0.38 + (rank % 2 ? 0.16 : -0.16)
      } else {
        bank = -0.68 + side * 0.23
        angle =
          k === 'genesys'
            ? ([0.16, -0.26, 0.47, -0.17, 0.36][j] ?? 0.3)
            : 0.33 + 0.1 * side
      }
      return [x, y, size, bank, yaw, angle, flex, fan, distance]
    }
    if (k === 'victor' || k === 'contact') {
      ;[x, y, size, bank, angle] = first[j]
      if (j > 9) size = 0.0001
      if (k === 'contact') {
        x += 0.17
        y += 0.018
        size *= 0.75
      }
    }
    if (k === 'talkr') {
      x = 0.033 + 0.038 * j
      y = 0.57 + 0.13 * Math.sin(r) * Math.sin(3.14 * u)
      size = 0.0001
      angle = 0.2 + 0.43 * Math.cos(r)
      bank = -r
    }
    if (k === 'edf') {
      x -= 0.067 + 0.012 * j + side * (0.045 + 0.009 * j)
      y += 0.125 + 0.043 * j
      size = 0.018 + 0.0032 * j
      angle = 1.08 - side * 0.19
      bank = -0.48 + side * 0.32
    }
    if (k === 'naval') {
      x -= 0.126 + 0.058 * j
      y += 0.118 + 0.013 * j + side * (0.056 + 0.001 * j)
      size = j < 6 ? 0.039 - 0.0013 * j : 0.0001
      bank = -1.12
      angle = 0.11 + side * 0.12
    }
    if (k === 'mozilla') {
      let v = (6.283 * j) / (small ? 9 : 14)
      x += (small ? 0.25 : 0.204) * Math.sin(v)
      y -= (small ? 0.356 : 0.32) * Math.cos(v)
      size = small ? 0.052 : 0.038
      angle = v
      bank = -0.4 * Math.cos(v)
    }
    if (k === 'genesys') {
      const t = j / 12
      x = 0.493 + t * 0.477
      y = 0.764 - 0.452 * t + 0.141 * side * Math.sin(5.7 * t + 0.3)
      size = j > 11 ? 0.0001 : 0.019 + 0.016 * (0.5 + 0.5 * Math.cos(7 * t))
      angle = 0.45 - 0.74 * side * Math.cos(5.7 * t)
      bank = -0.47 + 0.42 * side
      return [x, y, size, bank, yaw, angle, flex, fan, distance]
    }
    if (k === 'ces') {
      x -= 0.139 * (1 + (j % 4))
      y += 0.149 * (1 + (j % 4))
      size = j < 3 ? 0.054 : 0.0001
      angle = 0.91
      bank = -0.5
    }
    if (k === 'chiffres') {
      const arc = small
        ? [
            [0.14, 0.843, 0.062],
            [0.287, 0.812, 0.033],
            [0.431, 0.851, 0.031],
            [0.55, 0.784, 0.042],
            [0.733, 0.74, 0.061],
            [0.836, 0.646, 0.042],
            [0.957, 0.59, 0.022],
          ]
        : [
            [0.12, 0.812, 0.053],
            [0.202, 0.745, 0.037],
            [0.276, 0.819, 0.027],
            [0.32, 0.66, 0.048],
            [0.421, 0.565, 0.026],
            [0.415, 0.403, 0.046],
            [0.494, 0.278, 0.024],
            [0.301, 0.914, 0.016],
            [0.518, 0.171, 0.014],
          ]
      ;[x, y, size] = arc[j] || [0.47, 0.12, 0]
      angle = 0.46 + (0.69 * j) / arc.length
      bank = -0.86 + 0.36 * Math.sin(4 * j)
      return [x, y, size, bank, yaw, angle, flex, fan, distance]
    }
    if (k === 'projets') {
      x -= j === 0 ? 0.119 : 0.201
      y += j === 0 ? 0.244 : 0.44
      size = j > 1 ? 0.0001 : j === 0 ? 0.081 : 0.063
      bank = j === 0 ? -0.43 : -0.91
      angle = j === 0 ? 0.31 : 0.62
    }
    if (small) {
      x = a[0] + (x - a[0]) * 1.27
      y = a[1] + (y - a[1]) * 0.42
      if (k === 'talkr') {
        x = 0.08 + 0.065 * j
        y = 0.71 + 0.054 * Math.sin(r)
      }
      if (k === 'edf') {
        x -= 0.07
        y += 0.059
      }
      if (k === 'ces') {
        x = 0.374 - 0.117 * j
        y = 0.7 + 0.068 * j
        size *= 0.86
      }
      if (k === 'projets') {
        x = 0.354 - 0.224 * j
        y = 0.778 + 0.051 * j
      }
    }
    return [x, y, size, bank, yaw, angle, flex, fan, distance]
  }
  // One static indexed mesh, with a row per stroke and chapter. The GPU
  // reads two adjacent sets of control points and interpolates in place.
  const strokes = 24,
    points = 113
  const trailData = new Float32Array(chapters.length * strokes * points * 2)
  const atlas = new T.DataTexture(
    trailData,
    points,
    strokes * chapters.length,
    T.RGFormat,
    T.FloatType,
  )
  let paths
  function buildWake() {
    const geometry = new T.BufferGeometry()
    const vertices = [],
      indices = []
    // Prefixes of the index buffer also draw the lower detail levels.
    const order = [5]
    for (const step of [4, 2, 1])
      for (let j = 0; j < strokes; j += step)
        if (!order.includes(j)) order.push(j)
    for (const j of order) {
      for (let i = 0; i < points; i++) {
        const n = vertices.length / 3
        vertices.push(i, j, smooth(clamp(Math.min(i, points - 1 - i) / 19)))
        if (i) indices.push(n - 1, n)
      }
    }
    geometry.setIndex(indices)
    geometry.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
    paths = new T.LineSegments(
      geometry,
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: {
          atlas: { value: atlas },
          morph: { value: new T.Vector4() },
          size: { value: new T.Vector3() },
          strength: { value: 0 },
        },
        vertexShader: `
        uniform highp sampler2D atlas;
        uniform vec4 morph;
        uniform vec3 size;
        uniform float strength;
        varying vec4 ink;
        void main(){
          ivec2 row=ivec2(position.xy)+ivec2(0,int(morph.x));
          vec2 a=texelFetch(atlas,row,0).xy;
          vec2 b=texelFetch(atlas,row+ivec2(0,${strokes}),0).xy;
          vec2 uv=mix(a,b,morph.y)+morph.zw-.5;
          vec3 p=vec3(uv,1.)*size;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
          ink=position.y==5.?vec4(242.,74.,24.,.68):vec4(154.,142.,123.,.216);
          ink.rgb/=255.;
          ink.a*=position.z*strength;
        }`,
        fragmentShader: `
        varying vec4 ink;
        void main(){gl_FragColor=ink;}`,
      }),
    )
    paths.frustumCulled = false
    air.add(paths)
  }
  function wake(k, t, q) {
    switch (k) {
      case 'victor':
        return [
          -0.18 + t * 0.867,
          0.93 - 0.524 * t * t + 0.28 * q * (1 - t) - 0.05 * Math.sin(5 * t),
        ]
      case 'talkr':
        return [
          -0.05 + 0.62 * t,
          0.56 + 0.3 * Math.sin(18 * t + q * 3) * Math.sin(Math.PI * t) * q,
        ]
      case 'edf':
        return [0.32 + 0.41 * t + 0.47 * q * (1 - t), 1.3 - 0.99 * t]
      case 'naval':
        return [
          -0.1 + 0.89 * t,
          0.63 + (0.46 * q + 0.038 * Math.cos(t * 12 + q * 5)) * (1 - t),
        ]
      case 'mozilla':
        return [
          0.28 + (0.18 + 0.07 * q) * Math.sin(6.284 * t),
          0.49 + (0.29 + 0.11 * q) * Math.cos(6.284 * t),
        ]
      case 'genesys':
        return [
          0.406 + 0.64 * t,
          0.79 -
            0.579 * t +
            (0.178 - 0.067 * q) * Math.sin(6.28 * t) * (q < 0.5 ? 1 : -1),
        ]
      case 'ces':
        return [0.02 + 0.74 * t + 0.26 * q * (1 - t), 1.21 - 0.85 * t]
      case 'chiffres':
        return [-0.29 + 0.847 * t, 0.957 - 0.973 * t * t + 0.29 * q * (1 - t)]
      case 'powerx': {
        const lane = q < 0.5 ? -1 : 1
        const spread = (0.44 + 0.2 * (q % 0.5)) * (1 - t) ** 1.42
        return [
          0.71 - 0.097 * (1 - t) + lane * spread * (lane < 0 ? 1 : 0.7),
          1.035 - 0.64 * t,
        ]
      }
      case 'projets':
        return [
          -0.19 + 0.63 * t,
          1.14 - 0.927 * t + 0.32 * q * (1 - t) + 0.048 * Math.sin(7 * t),
        ]
      default:
        return [0.18 + t * 0.56, 1 - 0.51 * t * t + 0.12 * q]
    }
  }
  function curve(k, t, q) {
    if (!small) return wake(k, t, q)
    let [x, y] = wake(k, t, q)
    switch (k) {
      case 'victor':
        return [x, 0.386 + y * 0.36]
      case 'talkr':
        return [x * 1.93, 0.419 + y * 0.37]
      case 'edf':
        return [x * 1.55 - 0.47, 0.387 + y * 0.347]
      case 'naval':
        return [x, 0.45 + y * 0.36]
      case 'mozilla':
        return [0.5 + (x - 0.28) * 1.49, 0.62 + (y - 0.49) * 0.463]
      case 'genesys':
        return [0.5 + (x - 0.726) * 1.95, 0.61 + (y - 0.5) * 0.56]
      case 'ces':
        return [x * 1.15 - 0.24, 0.48 + y * 0.36]
      case 'chiffres':
        return [x * 1.91, 0.5 + y * 0.42]
      case 'projets':
        return [0.68 + (x - 0.329) * 1.9, 0.69 + (y - 0.336) * 0.339]
      case 'powerx':
        return [
          0.539 + (x - 0.71) * (q < 0.5 ? 1.18 : 1.48),
          0.61 + (y - 0.395) * 0.522,
        ]
      default:
        return [x, 0.52 + y * 0.36]
    }
  }
  // The paper under the flight path folds into sound, water and desert.
  let sheet
  function relief() {
    const positions = [],
      indices = []
    const mobile = portrait.matches,
      columns = mobile ? 54 : 96,
      rows = mobile ? 28 : 46
    for (let r = 0; r <= rows; r++)
      for (let c = 0; c <= columns; c++) {
        const a = r * (columns + 1) + c,
          b = a + columns + 1
        positions.push(c / columns, r / rows, c % 2)
        if (c < columns && r < rows) indices.push(a, a + 1, b, b, b + 1, a + 1)
      }
    const geo = new T.BufferGeometry()
    geo.setIndex(indices)
    geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
    const material = new T.ShaderMaterial({
      uniforms: {
        world: { value: new T.Vector3() },
        modes: { value: new T.Vector3() },
        time: { value: 0 },
        phone: { value: 0 },
      },
      transparent: true,
      side: T.DoubleSide,
      depthWrite: false,
      vertexShader: `
    uniform vec3 world,modes;
    uniform float time,phone;
    varying vec3 location;
    varying float strength,fold,depth,warm;
    void main(){
      float x=position.x*1.3-.15;
      float z=position.y;
      float pleat=position.z;
      float u=mix(x*1.7,x,phone);
      float phase=1.6*time;
      float sound=sin(12.*u+phase)+.5*sin(32.*u-.7*phase);
      float envelope=smoothstep(0.,.16,u)*(1.-smoothstep(.55,.96,u));
      float wave=sin(12.*x+z*8.+phase)+.29*cos(26.*x-z*19.-phase);
      float dune=sin(x*7.+z*5.+.2)+.43*cos(x*16.-z*4.);
      float offset=modes.x*(.185*envelope*sound+.16-z*.37-.082*pleat)
                   +modes.y*(.056*wave-.016*pleat-.09)
                   +modes.z*(.106*dune-.022*pleat-.119);
      float y=mix(1.24,1.16,phone)-mix(.49,.375,phone)*z+offset*mix(1.,.65,phone);
      y=mix(y,mix(.77,.8,phone)-z*mix(.345,.21,phone)+offset*mix(.74,.43,phone),modes.x);
      float dist=.55+z*.92;
      float xp=x+(.037*z*wave+.13*(z-.5))*(modes.y+modes.z);
      vec4 v=modelViewMatrix*vec4((xp-.5)*world.x*(1.+dist),(.5-y)*world.y*(1.+dist),-world.z*dist,1.);
      location=v.xyz;
      strength=modes.x*envelope*.47+modes.y*.67+modes.z*.9;
      warm=modes.z;
      fold=pleat;
      depth=z;
      gl_Position=projectionMatrix*v;
    }`,
      fragmentShader: `
    varying vec3 location;
    varying float strength,fold,depth,warm;
    void main(){
      vec3 n=normalize(cross(dFdx(location),dFdy(location)));
      float d=dot(n,normalize(vec3(-.76,.51,.42)));
      float l=clamp(d*.55+.58-fold*.16,0.,1.);
      vec3 shadow=mix(vec3(.61,.615,.605),vec3(.82,.56,.41),warm);
      vec3 sun=mix(vec3(1.,1.,.99),vec3(1.,.976,.92),warm);
      float mist=smoothstep(.76,1.,depth)+.43*(1.-smoothstep(.0,.53,depth));
      gl_FragColor=vec4(mix(shadow,sun,l),strength*(1.-mist)*.82);
    }`,
    })
    sheet = new T.Mesh(geo, material)
    sheet.frustumCulled = false
    sheet.renderOrder = -1
    air.add(sheet)
  }

  // Mid-flight direction: orbit, elevation, roll, distance multiplier,
  // shoulder angle, heading and the optical centre of the shot.
  const moves = [
    [0.18, 0.26, 0.065, 0.81, 0.55, 0.461],
    [-0.49, 0.35, -0.32, 0.67, 0.51, 0.535],
    [0.25, -0.4, 0.18, 0.93, 0.52, 0.475],
    [-0.23, 0.28, 0.13, 0.77, 0.56, 0.456],
    [0.5, 0.32, -0.31, 0.79, 0.475, 0.515],
    [-0.43, -0.34, 0.34, 0.92, 0.53, 0.5],
    [0.18, 0.43, -0.22, 0.85, 0.55, 0.434],
    [-0.4, 0.38, 0.22, 0.7, 0.56, 0.452],
    [0.48, -0.33, -0.21, 0.77, 0.544, 0.45],
    [-0.22, 0.42, 0.15, 0.87, 0.53, 0.452],
  ]
  // Screen-space aiming marks for the ten flybys. Pose is relative to
  // the moving camera. Roll in world space to keep the turn continuous.
  const flybys = [
    [-0.95, 0.25, 0.795, 0.139, 0.175],
    [-0.04, 0, 1.54, 0.116, 0.157],
    [-0.54, -0.29, 0.73, 0.101, 0.18],
    [-1.15, 0.31, 0.19, 0.143, 0.179],
    [-0.65, -0.24, 2.47, 0.105, 0.152],
    [0.12, 0.25, 0.37, 0.089, 0.158],
    [-0.76, -0.13, 0.43, 0.114, 0.183],
    [-0.18, -0.21, 1.06, 0.098, 0.159],
    [-0.94, 0.27, 0.24, 0.138, 0.196],
    [-0.41, 0.16, 0.65, 0.1, 0.163],
  ]
  const pivot = new T.Quaternion()
  const point = new T.Vector3()
  // Marks in the moving camera frame. A bank, a climb and a reverse
  // turn need different negative space around the extended wings.
  const gather = [
    [0.217, 0.595],
    [0.306, 0.829],
    [0.136, 0.711],
    [0.446, 0.927],
    [0.057, 0.783],
    [0.56, 0.916],
  ]
  const climb = [
    [0.315, 0.783],
    [0.692, 0.792],
    [0.201, 0.844],
    [0.801, 0.854],
  ]
  const turn = [
    [0.295, 0.68],
    [0.79, 0.639],
    [0.184, 0.775],
    [0.873, 0.727],
    [0.075, 0.842],
    [0.952, 0.81],
  ]
  const banked = [
    [0.251, 0.598],
    [0.364, 0.856],
    [0.14, 0.697],
    [0.24, 0.874],
    [0.049, 0.803],
    [0.125, 0.887],
  ]
  const crossing = [
    [0.247, 0.375],
    [0.331, 0.718],
    [0.146, 0.304],
    [0.204, 0.781],
    [0.056, 0.226],
    [0.088, 0.859],
  ]
  const reverse = [
    [0.79, 0.696],
    [0.636, 0.826],
    [0.907, 0.65],
    [0.748, 0.918],
  ]
  const mobileClimb = [
    [0.28, 0.703],
    [0.657, 0.749],
    [0.138, 0.793],
    [0.846, 0.828],
  ]
  const mobileBank = [
    [0.201, 0.65],
    [0.483, 0.769],
    [0.118, 0.739],
    [0.303, 0.832],
  ]
  const mobileCross = [
    [0.152, 0.309],
    [0.386, 0.702],
    [0.339, 0.234],
    [0.172, 0.784],
  ]
  const mobileReverse = [
    [0.785, 0.684],
    [0.576, 0.769],
    [0.917, 0.603],
    [0.788, 0.842],
  ]
  const passes = [
    gather,
    climb,
    banked,
    crossing,
    reverse,
    crossing,
    banked,
    turn,
    banked,
    banked,
  ]
  const mobilePasses = [
    mobileBank,
    mobileClimb,
    mobileBank,
    mobileCross,
    mobileReverse,
    mobileCross,
    mobileBank,
    mobileClimb,
    mobileBank,
    mobileBank,
  ]
  // Preserve the order of the closest followers as the flight narrows.
  const escort = [
    [-0.31, 0.105, 0.035],
    [-0.174, 0.185, 0.041],
    [-0.433, 0.21, 0.024],
    [-0.312, 0.274, 0.029],
    [-0.428, 0.348, 0.019],
  ]
  const direction = new T.Euler()
  const lightAngles = [
    -0.46, 0.78, -0.82, 0.57, -0.74, 0.38, -0.66, 0.87, -0.53, 0.46, -0.48,
  ]
  let firstFrame,
    skipAt,
    opening = false,
    poses = {}
  const ease = (v, a, b) => smooth(clamp((v - a) / (b - a)))

  const near = (id) => Number(id === 'powerx' || (small && id in closeUps))
  const trailWeight = (id) =>
    id === 'victor' ? 0.66 : id === 'projets' ? 0.8 : 1
  function render(now, progress, flight) {
    if (!good) return
    const still = reduce.matches
    const time = still ? 0 : now * 0.001
    if (firstFrame === undefined) {
      firstFrame = now
      try {
        opening =
          !still &&
          progress < 0.01 &&
          !location.hash &&
          !sessionStorage.getItem('vm-flight')
        sessionStorage.setItem('vm-flight', '1')
      } catch {
        opening = false
      }
    }
    // A scroll can overtake the fold. Accelerate it instead of jumping
    // from the sheet to the completed bird on the next frame.
    if (opening && progress > 0.005 && skipAt === undefined) skipAt = now
    const age =
      now - firstFrame + (skipAt === undefined ? 0 : (now - skipAt) * 11)
    if (still || age > 2550) opening = false
    const elapsed = opening ? age * 0.001 : 3
    const fold = ease(elapsed, 0.06, 1.47)
    const launch = ease(elapsed, 0.83, 2.41)
    const rising = Math.sin(launch * Math.PI)
    // Only the departure and arrival shots feed this shot. Swap between
    // them when the entire view is expressed in formation coordinates.
    const direct = flight?.weight || 0
    const glide = direct ? Math.sin(flight.age * 2.1 - 0.8) : 0
    const at = still ? Math.round(progress) : (flight?.base ?? progress)
    const index = Math.min(chapters.length - 2, Math.floor(at)),
      k = chapters[index].id,
      next = chapters[index + 1].id
    // Keep the wings clear of the copy during its fade, without a
    // stationary interval on either side of a chapter boundary.
    const phase = smooth(clamp((at - index - 0.105) / 0.79))
    const t = mix(phase, smooth(phase), 0.86)
    const interp = (a, b) => mix(a, b, t)
    const arc = Math.sin(t * Math.PI)
    const mid = arc ** 2 * (1 - direct)
    const [az, el, roll, dolly, mx, my] = moves[index]
    const aim = flybys[index]
    const distance = mix(interp(shots[k][8], shots[next][8]), 10, direct)
    const H = 0.59243 * distance,
      W = (H * width) / height,
      S = Math.min(W, H * (small ? 0.493 : 1.63))
    const cameraDistance = distance * mix(1, dolly, mid)
    const dt = Math.max(0, Math.min(64, now - lastFrame))
    const chase = 1 - Math.exp(-dt * 0.004)
    px = mix(px, dx, chase)
    py = mix(py, dy, chase)
    direction.set(
      el * mid + py * 0.041,
      az * mid + px * 0.067,
      roll * mid,
      'YXZ',
    )
    camera.quaternion.setFromEuler(direction)
    camera.position.set(0, 0, cameraDistance).applyQuaternion(camera.quaternion)
    const lightAngle = mix(
      interp(lightAngles[index], lightAngles[index + 1]) + 0.53 * arc,
      -0.2 + 0.58 * glide,
      direct,
    )
    sun
      .set(
        Math.sin(lightAngle),
        0.78,
        0.46 - 0.34 * arc + 0.19 * Math.sin(lightAngle * 4),
      )
      .normalize()

    const marks = (small ? mobilePasses : passes)[index]
    const pass = Math.sin(Math.PI * (t - 0.023 * arc)) ** 2
    const zoom = cameraDistance / distance
    const proximity = interp(near(k), near(next))
    // Vary the interval between strokes and spend most of the flight gliding.
    // The wing tips and fuselage lag the downstroke by different amounts.
    const acoustics = !still && sound?.engine
    const formationLag = arc * Math.cos(Math.PI * t * 0.45)
    for (let i = 0; i < flock.length; i++) {
      const bird = flock[i]
      const a = poses[k][i],
        b = poses[next][i]
      const seed = i * 2.39996
      const gap = i ? 0.054 + 0.086 * (0.5 + 0.5 * Math.cos(seed)) : 0
      const f = t - gap * formationLag
      const sz = mix(a[2], b[2], f)
      const arrival = i ? ease(elapsed, 1.28 + i * 0.052, 2.02 + i * 0.048) : 1
      bird.visible =
        (sz > 0.00035 || (direct > 0 && i <= 5)) &&
        arrival > 0 &&
        (!small || i < 10)
      if (!bird.visible) continue
      const clock = time - (i ? 0.16 + 0.029 * i : 0)
      const drift = still
        ? 0
        : Math.sin(0.86 * clock + 0.2 * Math.sin(0.71 * clock) + seed * 0.25)
      const bob = still
        ? 0
        : 0.004 * drift + 0.002 * Math.sin(clock * 1.49 + seed)
      const phase =
        clock * 3.53 +
        0.85 * Math.sin(clock * 0.85) +
        0.27 * Math.sin(clock * 1.21) +
        seed * 0.11
      const power = still
        ? 0
        : (i ? 0.15 : 0.104) *
          (0.13 +
            0.87 *
              ease(
                Math.sin(0.95 * clock + seed * 0.16) +
                  0.42 * Math.sin(0.53 * clock),
                -0.5,
                0.78,
              ))
      const stroke =
        power * (Math.sin(phase) + 0.16 * Math.sin(2 * phase + 0.6))
      const follow =
        power * (0.93 * Math.sin(phase - 0.86) - 0.82 * Math.sin(phase))
      const rollAdjust = still
        ? 0
        : 0.024 * Math.sin(clock * 0.91 + seed) + 0.017 * Math.sin(clock * 1.48)
      let x = mix(a[0], b[0], f),
        y = mix(a[1], b[1], f),
        bank = mix(a[3], b[3], f),
        yaw = mix(a[4], b[4], f),
        heading = mix(a[5], b[5], f)
      let scale =
        sz *
        S *
        (small
          ? i
            ? 0.74
            : 1
          : interp(k === 'victor' && !i ? 1 : 0.575, 0.575))
      let z = 0
      if (i) {
        const rank = !small && index < 2 ? rankOrder[i - 1] : i - 1
        const mark = marks[rank]
        const depth = mix(
          0.325 + 0.175 * Math.cos(seed),
          0.104 + 0.044 * Math.max(0, rank ?? 0),
          proximity,
        )
        z = -depth - 0.48 * (1 - arrival)
        // Narrow the group on the way into a turn instead of projecting
        // the full flock into the same small region of the viewport.
        if (mark) {
          x = mix(x, mark[0], pass)
          y = mix(y, mark[1], pass)
          const span = (small ? 0.057 : 0.033) * (1 - 0.104 * rank)
          scale = mix(scale, S * span * (small ? 0.74 : 0.575), pass)
        } else {
          scale *= (1 - arc) ** 2
        }
        scale *=
          1 +
          (0.136 * Math.sin(seed) + 0.065 * drift) *
            (1 - 0.82 * Math.max(proximity, mid))
        if (!direct && scale < S * 0.00035) {
          bird.visible = false
          continue
        }
        x += 0.012 * drift * (1 - 0.69 * proximity) - (1 - arrival) * 0.145
        y +=
          0.013 * Math.sin(seed) * (small ? 0.56 : 1) * (1 - proximity) +
          (1 - arrival) * 0.09
        heading =
          mix(heading, aim[2], mid * 0.86) +
          0.08 * drift * (1 - 0.81 * proximity)
        bank += 0.14 * Math.sin(seed)
      } else {
        // Clear the PowerX copy before diving towards Talkr.
        if (!small && k === 'powerx') {
          const delay = (1 - ease(t, 0.125, 0.56)) * t
          x += (a[0] - b[0]) * delay
          y += (a[1] - b[1]) * delay
        }
        x =
          mix(x, small ? (index === 4 ? 0.46 : 0.524) : mx, mid) -
          0.052 * (1 - launch)
        y =
          mix(y, small ? 0.49 : my, mid) +
          (small ? 0.015 : 0.028) * (1 - launch) -
          0.023 * rising
        bank = mix(0.08, bank, fold)
        yaw *= fold
        heading = mix(0.175, heading, launch)
        scale =
          mix(scale, S * (small ? aim[4] : aim[3]) * dolly, mid) *
          mix(0.6, 1, launch)
        contact.visible = elapsed < 1.58
        if (contact.visible) {
          contact.scale.setScalar(scale)
          contact.position.set(
            (x - 0.5) * W + scale * 0.084,
            (0.5 - y) * H - scale * (0.15 + launch),
            -0.04 * distance,
          )
          contact.rotation.z = heading
          contact.material.uniforms.rise.value = ease(elapsed, 0.58, 1.58)
          contact.material.uniforms.closeFold.value = ease(fold, 0.05, 0.56)
        }
      }
      if (direct) {
        const leadX = 0.551 + 0.053 * glide,
          leadY = 0.457 - 0.018 * glide
        if (i) {
          const slot = escort[i - 1]
          if (slot) {
            const gather = ease(direct, 0.08, 0.98)
            x = mix(x, leadX + slot[0], gather)
            y = mix(y, leadY + slot[1] * (small ? 1 : 1.09), gather)
            z = mix(z, -0.15 - 0.068 * i, gather)
            scale = mix(scale, S * slot[2] * (small ? 1 : 0.63), direct)
          } else {
            scale *= 1 - ease(direct, 0, 0.63)
          }
          if (scale < S * 0.00035) {
            bird.visible = false
            continue
          }
        } else {
          x = mix(x, leadX, direct)
          y = mix(y, leadY, direct)
          scale = mix(scale, S * (small ? 0.189 : 0.117), direct)
        }
      }
      if (acoustics && i < 6)
        acoustics.bird(i, x, phase, power, scale / S, elapsed)
      point.set(
        (x - 0.5) * W * (1 - z),
        (0.5 - y + bob - 0.012 * stroke) * H * (1 - z),
        z * distance,
      )
      point.multiplyScalar(zoom).applyQuaternion(camera.quaternion)
      bird.position.copy(point)
      bird.scale.setScalar(scale * (1 - z) * (i ? zoom : 1))
      bird.rotation.set(
        bank + rollAdjust + py * 0.084,
        yaw + px * 0.06 + 0.087 * stroke,
        heading + rollAdjust * 0.46,
        'ZYX',
      )
      if (!i) {
        direction.set(aim[0] + rollAdjust, aim[1], aim[2], 'ZYX')
        pivot.setFromEuler(direction).premultiply(camera.quaternion)
        bird.quaternion.slerp(pivot, mid)
      } else {
        bird.quaternion.premultiply(camera.quaternion)
      }
      if (direct) {
        direction.set(
          -0.89 + 0.27 * glide + 0.12 * Math.sin(seed) + rollAdjust,
          0.2 + 0.16 * glide,
          0.44 + 0.205 * glide + 0.072 * drift,
          'ZYX',
        )
        pivot.setFromEuler(direction).premultiply(camera.quaternion)
        bird.quaternion.slerp(pivot, direct)
      }
      const u = bird.material.uniforms
      u.fold.value = i ? 1 : fold
      u.flex.value =
        mix(mix(mix(a[6], b[6], f), -0.075, mid), -0.12, direct) +
        stroke * (i ? 1 : 0.82) +
        (i ? 0 : rising * (0.04 + 0.16 * Math.sin(launch * 6.28)))
      u.bend.value = follow + 0.04 * drift + 0.125 * mix(arc, 1, direct)
      u.trim.value = rollAdjust + px * 0.029
      u.fan.value = mix(mix(a[7], b[7], f), 0, direct) - 0.18 * stroke
      u.haze.value = i
        ? mix(0.99, clamp(0.048 - z * 0.62 + 0.065 * Math.sin(seed)), arrival)
        : 0
    }
    const trail = paths.material.uniforms
    paths.quaternion.identity().slerp(camera.quaternion, 0.93)
    trail.morph.value.set(
      index * strokes,
      t,
      (small ? 0.025 : mx - interp(shots[k][0], shots[next][0])) * mid,
      (small ? -0.157 : my - interp(shots[k][1], shots[next][1])) * mid,
    )
    trail.size.value.set(W * 1.42, -H * 1.42, -distance * 0.42)
    trail.strength.value =
      interp(trailWeight(k), trailWeight(next)) *
      ease(elapsed, 1.25, 2.31) *
      (1 - direct)
    const show = (id) =>
      (1 - direct) * interp(Number(k === id), Number(next === id))
    const uniforms = sheet.material.uniforms
    sheet.visible = show('talkr') + show('naval') + show('ces') > 0
    if (sheet.visible) {
      uniforms.world.value.set(W, H, distance)
      uniforms.modes.value.set(show('talkr'), show('naval'), show('ces'))
      uniforms.time.value = time * 0.24
      uniforms.phone.value = small ? 1 : 0
    }
    renderer.render(scene, camera)
    if (good && !canvas.parentElement.classList.contains('live')) {
      canvas.parentElement.style.opacity = ''
      canvas.parentElement.classList.add('live')
    }
  }
  let quality = 1,
    pending = 1,
    samples = 0,
    average = 16.7,
    ceiling = 1
  let resizePending = false,
    ready = false
  function resolution() {
    const cap = Math.min(
      devicePixelRatio,
      small ? 1.62 : 1.8,
      Math.sqrt(2500000 / (width * height)),
    )
    renderer.setDrawingBufferSize(width, height, cap * quality)
    const step = (small ? 2 : 1) * (quality < 0.84 ? 2 : 1)
    const count = step === 1 ? strokes : strokes / step + 1
    paths.geometry.setDrawRange(0, count * 2 * (points - 1))
  }
  function measure() {
    const changed = small !== portrait.matches
    small = portrait.matches
    if (changed || !poses.victor) {
      let offset = 0
      for (const { id } of chapters) {
        poses[id] = flock.map((_, i) => pose(id, i))
        for (let j = 0; j < strokes; j++)
          for (let n = 0; n < points; n++) {
            const xy = curve(id, n / (points - 1), j / (strokes - 1))
            trailData[offset++] = xy[0]
            trailData[offset++] = xy[1]
          }
      }
      atlas.needsUpdate = true
    }
    width = innerWidth
    height = innerHeight
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    resizePending = true
    refresh()
  }
  // Compile every variant and submit every VAO, including the terrain
  // and launch shadow that are absent from most frames. Keep the canvas
  // hidden until the first real frame has been drawn.
  function warmup() {
    ready = false
    resolution()
    resizePending = false
    camera.position.z = 10
    for (const object of air.children) object.visible = true
    sheet.material.uniforms.world.value.set(9, 6, 10)
    renderer.compile(scene, camera)
    renderer.setScissor(0, 0, 1, 1)
    renderer.setScissorTest(true)
    renderer.render(scene, camera)
    renderer.setScissorTest(false)
    ready = good
    refresh()
  }
  function draw(now, progress, moving, changed, flight) {
    if (!good || !ready) return false
    const dt = now - lastFrame
    if (reduce.matches) dx = dy = px = py = 0
    if (!reduce.matches && dt > 0 && dt < 250 && !opening) {
      average = mix(average, dt, 0.085)
      if (++samples >= 90) {
        if (average > 21) ceiling = quality
        pending =
          average > 21
            ? Math.max(small ? 0.63 : 0.7, quality - 0.15)
            : average < 17.6
              ? Math.max(quality, Math.min(ceiling - 0.06, quality + 0.05))
              : quality
        samples = 0
      }
    }
    const resting =
      !moving && !opening && Math.abs(dx - px) + Math.abs(dy - py) < 0.005
    const resize = resting && (resizePending || pending !== quality)
    if (resize) {
      quality = pending
      resolution()
      resizePending = false
    }
    if (!reduce.matches || changed || resize) render(now, progress, flight)
    lastFrame = now
    return good && (!reduce.matches || resizePending || pending !== quality)
  }
  await init()
  if (!good) return
  addEventListener('resize', measure, { signal })
  addEventListener(
    'pointermove',
    (e) => {
      if (!small && !reduce.matches && e.pointerType === 'mouse') {
        dx = e.clientX / width - 0.5
        dy = e.clientY / height - 0.5
      }
    },
    { signal },
  )
  signal.addEventListener(
    'abort',
    () => {
      good = false
      atlas.dispose()
      flock[0].geometry.dispose()
      for (const item of air.children) {
        if (item.geometry !== flock[0].geometry) item.geometry.dispose()
        item.material.dispose()
      }
      stock.dispose()
      renderer.dispose()
    },
    { once: true },
  )
  await yieldTask()
  if (signal.aborted) return
  measure()
  await yieldTask()
  if (signal.aborted) return
  warmup()
  return good ? draw : undefined
}
