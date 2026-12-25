type Vec3 = [number, number, number];
type Edge = [number, number];
type Face = [number, number, number, number];

interface TruckMesh {
  cabFaces: Face[];
  cabVerts: Vec3[];
  cabEdges: Edge[];
  bedFaces: Face[];
  bedVerts: Vec3[];
  bedEdges: Edge[];
  coupeFaces: Face[];
  coupeVerts: Vec3[];
  coupeEdges: Edge[];
  beaconVerts: Vec3[];
  beaconEdges: Edge[];
  beaconFaces: Face[];
  headlights: Vec3[];
  wheelCenters: Vec3[];
  chockPoints: Vec3[];
}

function makeBox(
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  z0: number,
  z1: number,
): { verts: Vec3[]; edges: Edge[]; faces: Face[] } {
  const verts: Vec3[] = [
    [x0, y0, z0],
    [x1, y0, z0],
    [x1, y1, z0],
    [x0, y1, z0],
    [x0, y0, z1],
    [x1, y0, z1],
    [x1, y1, z1],
    [x0, y1, z1],
  ];
  const edges: Edge[] = [
    [0, 1], [1, 2], [2, 3], [3, 0],
    [4, 5], [5, 6], [6, 7], [7, 4],
    [0, 4], [1, 5], [2, 6], [3, 7],
  ];
  const faces: Face[] = [
    [0, 1, 2, 3],
    [4, 7, 6, 5],
    [0, 4, 5, 1],
    [3, 2, 6, 7],
    [1, 5, 6, 2],
    [0, 3, 7, 4],
  ];
  return { verts, edges, faces };
}

function buildTruckMesh(): TruckMesh {
  // Aerodynamic sculpted cab (front at +X)
  const cabVerts: Vec3[] = [
    // Right side (z = +0.86)
    [1.18, 0.56, 0.86], // 0 rear-bot
    [2.98, 0.56, 0.86], // 1 bumper-bot
    [3.02, 1.12, 0.84], // 2 nose-mid
    [2.64, 1.32, 0.80], // 3 windshield-bot
    [2.16, 1.94, 0.74], // 4 roof-front
    [1.22, 1.94, 0.76], // 5 roof-rear
    // Left side (z = -0.86)
    [1.18, 0.56, -0.86], // 6
    [2.98, 0.56, -0.86], // 7
    [3.02, 1.12, -0.84], // 8
    [2.64, 1.32, -0.80], // 9
    [2.16, 1.94, -0.74], // 10
    [1.22, 1.94, -0.76], // 11
  ];
  const cabEdges: Edge[] = [
    [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0],
    [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 6],
    [0, 6], [1, 7], [2, 8], [3, 9], [4, 10], [5, 11],
    // Side window accent line
    [3, 5], [9, 11],
  ];
  const cabFaces: Face[] = [
    [0, 1, 2, 3],
    [0, 3, 4, 5],
    [6, 9, 8, 7],
    [6, 11, 10, 9],
    [1, 7, 8, 2],
    [2, 8, 9, 3],
    [3, 9, 10, 4],
    [4, 10, 11, 5],
    [0, 5, 11, 6],
  ];

  // Kayar kasa flatbed deck + angled rear ramp + headboard
  const bedVerts: Vec3[] = [
    // Main deck top/bottom (x: -3.05 -> +1.14, y: 0.66 -> 0.82, z: ±0.96)
    [-3.05, 0.66, 0.96],  // 0
    [1.14, 0.66, 0.96],   // 1
    [1.14, 0.82, 0.96],   // 2
    [-3.05, 0.82, 0.96],  // 3
    [-3.05, 0.66, -0.96], // 4
    [1.14, 0.66, -0.96],  // 5
    [1.14, 0.82, -0.96],  // 6
    [-3.05, 0.82, -0.96], // 7
    // Rear beveled loading tail (x: -3.44, y: 0.50 -> 0.60)
    [-3.44, 0.52, 0.92],  // 8
    [-3.44, 0.52, -0.92], // 9
    // Headboard / winch gantry (x: +0.96 -> +1.14, y: 0.82 -> 1.72)
    [0.98, 1.70, 0.84],   // 10
    [1.14, 1.70, 0.84],   // 11
    [0.98, 1.70, -0.84],  // 12
    [1.14, 1.70, -0.84],  // 13
    // Lower chassis rail
    [-2.75, 0.40, 0.66],  // 14
    [2.50, 0.40, 0.66],   // 15
    [-2.75, 0.40, -0.66], // 16
    [2.50, 0.40, -0.66],  // 17
    // Cross ribs on flatbed top
    [-2.10, 0.82, 0.96],  // 18
    [-2.10, 0.82, -0.96], // 19
    [-1.05, 0.82, 0.96],  // 20
    [-1.05, 0.82, -0.96], // 21
    [0.0, 0.82, 0.96],    // 22
    [0.0, 0.82, -0.96],   // 23
  ];
  const bedEdges: Edge[] = [
    [0, 1], [1, 2], [2, 3], [3, 0],
    [4, 5], [5, 6], [6, 7], [7, 4],
    [0, 4], [1, 5], [2, 6], [3, 7],
    // Tail ramp
    [0, 8], [3, 8], [4, 9], [7, 9], [8, 9],
    // Headboard gantry
    [2, 11], [6, 13], [10, 11], [12, 13], [10, 12], [11, 13],
    [2, 10], [6, 12],
    // Chassis frame
    [14, 15], [16, 17], [14, 16], [15, 17],
    // Deck cross ribs
    [18, 19], [20, 21], [22, 23],
  ];
  const bedFaces: Face[] = [
    [3, 2, 6, 7],
    [0, 1, 2, 3],
    [4, 7, 6, 5],
    [0, 3, 8, 8],
    [4, 9, 7, 7],
    [3, 7, 9, 8],
    [2, 11, 13, 6],
  ];

  // Sleek fastback coupe silhouette secured on the flatbed deck (y starts at 0.84)
  const coupeVerts: Vec3[] = [
    // Right profile (z = +0.72)
    [-2.58, 0.94, 0.72], // 0 rear-bot
    [0.58, 0.92, 0.72],  // 1 front-bot
    [0.64, 1.24, 0.68],  // 2 nose-top
    [0.02, 1.38, 0.66],  // 3 hood-rear
    [-0.58, 1.82, 0.56], // 4 roof-front
    [-1.54, 1.82, 0.56], // 5 roof-rear
    [-2.48, 1.38, 0.66], // 6 trunk-lip
    // Left profile (z = -0.72)
    [-2.58, 0.94, -0.72], // 7
    [0.58, 0.92, -0.72],  // 8
    [0.64, 1.24, -0.68],  // 9
    [0.02, 1.38, -0.66],  // 10
    [-0.58, 1.82, -0.56], // 11
    [-1.54, 1.82, -0.56], // 12
    [-2.48, 1.38, -0.66], // 13
  ];
  const coupeEdges: Edge[] = [
    [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 0],
    [7, 8], [8, 9], [9, 10], [10, 11], [11, 12], [12, 13], [13, 7],
    [0, 7], [1, 8], [2, 9], [3, 10], [4, 11], [5, 12], [6, 13],
    // Subtle shoulder contour
    [3, 6], [10, 13],
  ];
  const coupeFaces: Face[] = [
    [2, 9, 10, 3],
    [3, 10, 11, 4],
    [4, 11, 12, 5],
    [5, 12, 13, 6],
    [0, 1, 2, 3],
    [0, 3, 4, 6],
    [7, 10, 9, 8],
    [7, 13, 11, 10],
  ];

  // High-vis signal lime roof beacon bar
  const beacon = makeBox(1.56, 1.82, 1.96, 2.09, -0.52, 0.52);

  return {
    cabFaces,
    cabVerts,
    cabEdges,
    bedFaces,
    bedVerts,
    bedEdges,
    coupeFaces,
    coupeVerts,
    coupeEdges,
    beaconVerts: beacon.verts,
    beaconEdges: beacon.edges,
    beaconFaces: beacon.faces,
    headlights: [
      [3.01, 0.86, 0.62],
      [3.01, 0.86, -0.62],
    ],
    wheelCenters: [
      [2.12, 0.42, 0.88],
      [2.12, 0.42, -0.88],
      [-1.78, 0.42, 0.88],
      [-1.78, 0.42, -0.88],
    ],
    chockPoints: [
      [0.14, 0.86, 0.72],
      [0.14, 0.86, -0.72],
      [-2.06, 0.86, 0.72],
      [-2.06, 0.86, -0.72],
    ],
  };
}

// ============================================================================
// WEBGL2 VOLUMETRIC HIGHWAY SHADER (Used as Pass 1 when WebGL2 is available)
// ============================================================================
const BG_VERT = `#version 300 es
precision highp float;
const vec2 POS[3] = vec2[3](
  vec2(-1.0, -1.0),
  vec2( 3.0, -1.0),
  vec2(-1.0,  3.0)
);
out vec2 vUv;
void main() {
  vec2 p = POS[gl_VertexID];
  vUv = p * 0.5 + 0.5;
  gl_Position = vec4(p, 0.0, 1.0);
}
`;

const BG_FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 outColor;

uniform vec2 uResolution;
uniform float uTime;
uniform vec2 uMouse;
uniform float uOffsetX;

float gridLine(vec2 coord, float width) {
  vec2 d = fwidth(coord);
  vec2 a = abs(fract(coord - 0.5) - 0.5) / max(d, vec2(0.0005));
  float line = min(a.x, a.y);
  return 1.0 - smoothstep(0.0, width, line);
}

void main() {
  vec2 uv = vUv;
  float aspect = uResolution.x / max(uResolution.y, 1.0);

  // Camera focal shift: pushes vanishing corridor heroically right on desktop
  float vanishX = 0.5 + uOffsetX + uMouse.x * 0.045;
  float horizonY = 0.495 - uMouse.y * 0.025;

  // Base ultra-deep obsidian-midnight gradient
  vec3 col = mix(vec3(0.015, 0.031, 0.071), vec3(0.024, 0.055, 0.118), smoothstep(0.0, 1.0, uv.y));

  // Volumetric sapphire aurora centered behind the 3D flatbed
  vec2 focus = vec2((uv.x - vanishX) * aspect, uv.y - (horizonY + 0.03));
  float coreGlow = exp(-dot(focus, focus) * 2.8);
  float wideGlow = exp(-dot(focus, focus) * 0.85);
  col += vec3(0.0, 0.32, 1.0) * coreGlow * 0.34;
  col += vec3(0.14, 0.42, 0.92) * wideGlow * 0.14;

  // Subtle surgical lime atmospheric accent near horizon center
  vec2 limePos = vec2((uv.x - (vanishX + 0.05)) * aspect, (uv.y - (horizonY + 0.06)) * 1.8);
  col += vec3(0.76, 1.0, 0.18) * exp(-dot(limePos, limePos) * 14.0) * 0.055;

  // Horizon optical beam
  float hDist = abs(uv.y - horizonY);
  float hBeam = exp(-hDist * 110.0) * smoothstep(1.1, 0.0, abs(uv.x - vanishX) * 1.2);
  col += vec3(0.28, 0.58, 1.0) * hBeam * 0.55;

  // Analytical 3D perspective highway plane below horizon
  if (uv.y < horizonY) {
    float dy = max(horizonY - uv.y, 0.0018);
    float depth = 0.36 / dy; // perspective Z
    float worldX = ((uv.x - vanishX) * aspect) * depth;
    float worldZ = depth + uTime * 2.6;

    // Exponential depth fog into obsidian void
    float fog = exp(-depth * 0.125);
    float nearFade = smoothstep(0.0, 0.14, horizonY - uv.y);
    float mask = fog * nearFade;

    // Subtle radar contour rings on the asphalt around focal origin
    float ringDist = length(vec2(worldX * 0.72, depth - 2.65));
    float ring1 = exp(-abs(ringDist - 1.35) * 48.0);
    float ring2 = exp(-abs(ringDist - 2.25) * 42.0);
    col += vec3(0.23, 0.51, 1.0) * (ring1 * 0.35 + ring2 * 0.18) * mask;

    // Fine telemetry highway grid
    float g = gridLine(vec2(worldX * 0.75, worldZ * 0.42), 1.35);
    col += vec3(0.11, 0.36, 0.88) * g * 0.34 * mask;

    // Luminous highway corridor shoulder rails
    float railL = exp(-abs(worldX + 2.35) * 18.0);
    float railR = exp(-abs(worldX - 2.35) * 18.0);
    col += vec3(0.0, 0.42, 1.0) * (railL + railR) * 0.62 * mask;

    // Dashed glowing cobalt center lane dividers
    float centerDash = smoothstep(0.35, 0.45, fract(worldZ * 0.36)) * (1.0 - smoothstep(0.75, 0.85, fract(worldZ * 0.36)));
    float centerLine = exp(-abs(worldX) * 28.0) * centerDash;
    col += vec3(0.38, 0.65, 1.0) * centerLine * 0.68 * mask;

    // Surgical high-vis lime roadside reflector markers gliding by
    float markerPulse = pow(max(0.0, cos(worldZ * 2.2)), 24.0);
    float markerL = exp(-abs(worldX + 2.62) * 34.0);
    float markerR = exp(-abs(worldX - 2.62) * 34.0);
    col += vec3(0.76, 1.0, 0.18) * (markerL + markerR) * markerPulse * 0.95 * mask;

    // Subtle ground spotlight reflection pool beneath the recovery vehicle
    vec2 pool = vec2(worldX * 0.48, (depth - 2.75) * 0.75);
    col += vec3(0.0, 0.38, 1.0) * exp(-dot(pool, pool) * 1.4) * 0.36 * nearFade;
  }

  // Subtle star/telemetry horizon specks above horizon
  if (uv.y >= horizonY) {
    vec2 cell = floor(uv * vec2(85.0, 48.0));
    vec2 f = fract(uv * vec2(85.0, 48.0)) - 0.5;
    float h = fract(sin(dot(cell, vec2(127.1, 311.7))) * 43758.5453);
    if (h > 0.965) {
      float twinkle = 0.55 + 0.45 * sin(uTime * 1.6 + h * 40.0);
      float dotGlow = exp(-dot(f, f) * 65.0) * twinkle * smoothstep(horizonY, horizonY + 0.25, uv.y);
      col += vec3(0.55, 0.75, 1.0) * dotGlow * 0.42;
    }
  }

  // Soft left edge fade inside the (already CSS-clipped) right panel
  float leftScrim = smoothstep(0.18, 0.0, uv.x) * 0.55;
  col *= (1.0 - leftScrim);

  outColor = vec4(col, 1.0);
}
`;

// ============================================================================
// WEBGL2 3D LINES & SHADED FACETS SHADER (Pass 2: True GPU 3D Truck Geometry)
// ============================================================================
const MESH_VERT = `#version 300 es
precision highp float;
layout(location = 0) in vec3 aPos;
layout(location = 1) in vec4 aColor;

uniform mat4 uMvp;
out vec4 vColor;

void main() {
  vColor = aColor;
  gl_Position = uMvp * vec4(aPos, 1.0);
  gl_PointSize = 4.5;
}
`;

const MESH_FRAG = `#version 300 es
precision highp float;
in vec4 vColor;
out vec4 outColor;

void main() {
  outColor = vColor;
}
`;

function compileShader(gl: WebGL2RenderingContext, type: number, src: string): WebGLShader | null {
  const s = gl.createShader(type);
  if (!s) return null;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    gl.deleteShader(s);
    return null;
  }
  return s;
}

function createProgram(gl: WebGL2RenderingContext, vsSrc: string, fsSrc: string): WebGLProgram | null {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
  if (!vs || !fs) return null;
  const prog = gl.createProgram();
  if (!prog) return null;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    gl.deleteProgram(prog);
    return null;
  }
  return prog;
}

function mat4Multiply(a: Float32Array, b: Float32Array): Float32Array {
  const out = new Float32Array(16);
  for (let col = 0; col < 4; col++) {
    for (let row = 0; row < 4; row++) {
      out[col * 4 + row] =
        a[0 * 4 + row] * b[col * 4 + 0] +
        a[1 * 4 + row] * b[col * 4 + 1] +
        a[2 * 4 + row] * b[col * 4 + 2] +
        a[3 * 4 + row] * b[col * 4 + 3];
    }
  }
  return out;
}

/**
 * Aspect-aware framing so the full kayar kasa (bumper → rear ramp) fits
 * inside portrait desktop HUD cards with generous padding.
 * Truck world extent ≈ x[-3.44, 3.02] — pull back / widen FOV when aspect is narrow.
 */
function computeTruckFraming(aspect: number, isDesktop: boolean) {
  if (!isDesktop) {
    // Pulled past f05b856 for ~8% pad; mobile viewport inset keeps chrome clear
    return {
      fov: 0.9,
      camZ: -11.6,
      offsetX: 0.02,
      shiftY: 0.03,
      meshX: 0.42,
      meshY: -0.48,
      yawBase: -2.27,
      yawAmp: 0.07,
      pitchBase: 0.22,
      parallaxX: 0.1,
      parallaxY: 0.05,
    };
  }

  // Far enough that rear ramp clears left border with ~8%+ pad on all sides
  const narrow = Math.max(0, 1.35 - aspect);
  const fov = 0.8 + narrow * 0.32;
  const camZ = -(11.2 + narrow * 4.2);
  return {
    fov,
    camZ,
    offsetX: 0.018,
    shiftY: 0.01 + narrow * 0.015,
    meshX: 0.48,
    meshY: -0.42,
    yawBase: -2.27,
    yawAmp: 0.06,
    pitchBase: 0.22,
    parallaxX: 0.1,
    parallaxY: 0.05,
  };
}

function mat4Perspective(fovRad: number, aspect: number, near: number, far: number, shiftX: number, shiftY: number): Float32Array {
  const f = 1.0 / Math.tan(fovRad / 2);
  const nf = 1 / (near - far);
  const m = new Float32Array(16);
  m[0] = f / aspect;
  m[5] = f;
  m[8] = -shiftX * 2.0;
  m[9] = -shiftY * 2.0;
  m[10] = (far + near) * nf;
  m[11] = -1;
  m[14] = 2 * far * near * nf;
  return m;
}

function mat4Translate(x: number, y: number, z: number): Float32Array {
  const m = new Float32Array(16);
  m[0] = 1; m[5] = 1; m[10] = 1; m[15] = 1;
  m[12] = x; m[13] = y; m[14] = z;
  return m;
}

function mat4RotateY(rad: number): Float32Array {
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  const m = new Float32Array(16);
  m[0] = c; m[2] = -s;
  m[5] = 1;
  m[8] = s; m[10] = c;
  m[15] = 1;
  return m;
}

function mat4RotateX(rad: number): Float32Array {
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  const m = new Float32Array(16);
  m[0] = 1;
  m[5] = c; m[6] = s;
  m[9] = -s; m[10] = c;
  m[15] = 1;
  return m;
}

interface DynamicGeometry {
  triData: Float32Array;
  triCount: number;
  lineData: Float32Array;
  lineCount: number;
}

function buildTruckBuffers(mesh: TruckMesh, wheelAngle: number, time: number): DynamicGeometry {
  const tris: number[] = [];
  const lines: number[] = [];

  const pushTri = (a: Vec3, b: Vec3, c: Vec3, r: number, g: number, bl: number, al: number) => {
    tris.push(a[0], a[1], a[2], r, g, bl, al);
    tris.push(b[0], b[1], b[2], r, g, bl, al);
    tris.push(c[0], c[1], c[2], r, g, bl, al);
  };

  const pushQuad = (verts: Vec3[], f: Face, r: number, g: number, bl: number, al: number) => {
    const a = verts[f[0]];
    const b = verts[f[1]];
    const c = verts[f[2]];
    const d = verts[f[3]];
    pushTri(a, b, c, r, g, bl, al);
    if (f[2] !== f[3]) {
      pushTri(a, c, d, r, g, bl, al);
    }
  };

  const pushLine = (a: Vec3, b: Vec3, r: number, g: number, bl: number, al: number) => {
    lines.push(a[0], a[1], a[2], r, g, bl, al);
    lines.push(b[0], b[1], b[2], r, g, bl, al);
  };

  // Solid volumetric dark-glass body shells
  mesh.cabFaces.forEach((f) => pushQuad(mesh.cabVerts, f, 0.035, 0.11, 0.25, 0.72));
  mesh.bedFaces.forEach((f) => pushQuad(mesh.bedVerts, f, 0.028, 0.075, 0.17, 0.78));
  mesh.coupeFaces.forEach((f) => pushQuad(mesh.coupeVerts, f, 0.05, 0.18, 0.42, 0.34));
  const beaconPulse = 0.78 + 0.22 * Math.sin(time * 4.2);
  mesh.beaconFaces.forEach((f) => pushQuad(mesh.beaconVerts, f, 0.76, 1.0, 0.18, 0.65 * beaconPulse));

  // Volumetric forward headlight cones onto asphalt
  mesh.headlights.forEach(([hx, hy, hz]) => {
    const origin: Vec3 = [hx, hy, hz];
    const farA: Vec3 = [hx + 3.4, 0.04, hz - 0.52];
    const farB: Vec3 = [hx + 3.4, 0.04, hz + 0.52];
    const farTop: Vec3 = [hx + 2.8, 0.55, hz];
    pushTri(origin, farA, farB, 0.22, 0.56, 1.0, 0.16);
    pushTri(origin, farA, farTop, 0.38, 0.72, 1.0, 0.09);
    pushTri(origin, farTop, farB, 0.38, 0.72, 1.0, 0.09);
    // Crisp headlight bar
    pushLine([hx, hy, hz - 0.14], [hx, hy, hz + 0.14], 0.94, 0.98, 1.0, 1.0);
  });

  // Crisp luminous wireframe edges
  mesh.cabEdges.forEach(([i, j]) => pushLine(mesh.cabVerts[i], mesh.cabVerts[j], 0.38, 0.65, 0.98, 0.95));
  mesh.bedEdges.forEach(([i, j]) => pushLine(mesh.bedVerts[i], mesh.bedVerts[j], 0.18, 0.48, 1.0, 0.88));
  mesh.coupeEdges.forEach(([i, j]) => pushLine(mesh.coupeVerts[i], mesh.coupeVerts[j], 0.68, 0.84, 1.0, 0.88));
  mesh.beaconEdges.forEach(([i, j]) => pushLine(mesh.beaconVerts[i], mesh.beaconVerts[j], 0.76, 1.0, 0.18, 1.0));

  // Winch cable running from headboard gantry to coupe nose
  pushLine([1.02, 1.16, 0.0], [0.62, 1.04, 0.0], 0.76, 1.0, 0.18, 0.92);

  // Wheel lock signal-lime telemetry crossbars
  mesh.chockPoints.forEach(([cx, cy, cz]) => {
    pushLine([cx - 0.12, cy, cz], [cx + 0.12, cy, cz], 0.76, 1.0, 0.18, 0.95);
    pushLine([cx, cy, cz - 0.08], [cx, cy, cz + 0.08], 0.76, 1.0, 0.18, 0.95);
  });

  // 4 rotating multi-spoke wheels (12-segment rims + inner hub + rotating spokes)
  const segs = 12;
  const radius = 0.42;
  const innerR = 0.21;
  mesh.wheelCenters.forEach(([wx, wy, wz]) => {
    for (let s = 0; s < segs; s++) {
      const a0 = (s / segs) * Math.PI * 2 + wheelAngle;
      const a1 = ((s + 1) / segs) * Math.PI * 2 + wheelAngle;
      const p0: Vec3 = [wx + Math.cos(a0) * radius, wy + Math.sin(a0) * radius, wz];
      const p1: Vec3 = [wx + Math.cos(a1) * radius, wy + Math.sin(a1) * radius, wz];
      pushLine(p0, p1, 0.48, 0.74, 1.0, 0.92);

      const q0: Vec3 = [wx + Math.cos(a0) * innerR, wy + Math.sin(a0) * innerR, wz];
      const q1: Vec3 = [wx + Math.cos(a1) * innerR, wy + Math.sin(a1) * innerR, wz];
      pushLine(q0, q1, 0.23, 0.51, 1.0, 0.72);

      if (s % 3 === 0) {
        pushLine([wx, wy, wz], p0, 0.35, 0.62, 1.0, 0.68);
      }
    }
  });

  // Ground spatial radar ring & tick reticle around the truck
  const ringSegs = 40;
  for (let s = 0; s < ringSegs; s++) {
    const a0 = (s / ringSegs) * Math.PI * 2;
    const a1 = ((s + 1) / ringSegs) * Math.PI * 2;
    const rOuter = 3.95;
    pushLine(
      [Math.cos(a0) * rOuter, 0.02, Math.sin(a0) * rOuter * 0.52],
      [Math.cos(a1) * rOuter, 0.02, Math.sin(a1) * rOuter * 0.52],
      0.18, 0.46, 1.0, 0.32,
    );
    if (s % 10 === 0) {
      pushLine(
        [Math.cos(a0) * (rOuter - 0.24), 0.02, Math.sin(a0) * (rOuter - 0.24) * 0.52],
        [Math.cos(a0) * (rOuter + 0.16), 0.02, Math.sin(a0) * (rOuter + 0.16) * 0.52],
        0.76, 1.0, 0.18, 0.65,
      );
    }
  }

  return {
    triData: new Float32Array(tris),
    triCount: tris.length / 7,
    lineData: new Float32Array(lines),
    lineCount: lines.length / 7,
  };
}

// ============================================================================
// GRACEFUL CANVAS 2D 3D-PERSPECTIVE FALLBACK (Zero Errors When WebGL Unavailable)
// ============================================================================
function startCanvas2DEngine(
  canvas: HTMLCanvasElement,
  mesh: TruckMesh,
  reducedMotion: boolean,
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  canvas.dataset.renderer = reducedMotion ? 'canvas2d-reduced' : 'canvas2d';

  let width = 0;
  let height = 0;
  let dpr = 1;
  let targetMx = 0;
  let targetMy = 0;
  let mx = 0;
  let my = 0;
  let rafId = 0;
  const startTime = performance.now();

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(rect.width, 320);
    height = Math.max(rect.height, 420);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
  };

  const renderFrame = (now: number) => {
    const t = reducedMotion ? 1.4 : (now - startTime) * 0.001;
    mx += (targetMx - mx) * 0.06;
    my += (targetMy - my) * 0.06;

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);

    const isDesktop = window.innerWidth >= 1024;
    const vanishX = width * 0.52 + mx * 22;
    const horizonY = height * (isDesktop ? 0.48 : 0.42) + my * 12;

    // 1. Deep obsidian sky + volumetric sapphire bloom
    const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
    skyGrad.addColorStop(0, '#040812');
    skyGrad.addColorStop(0.5, '#071122');
    skyGrad.addColorStop(1, '#040812');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, width, height);

    const bloom = ctx.createRadialGradient(vanishX, horizonY - 12, 10, vanishX, horizonY, width * 0.44);
    bloom.addColorStop(0, 'rgba(0, 82, 255, 0.34)');
    bloom.addColorStop(0.45, 'rgba(15, 32, 56, 0.22)');
    bloom.addColorStop(1, 'rgba(4, 8, 18, 0)');
    ctx.fillStyle = bloom;
    ctx.fillRect(0, 0, width, height);

    // Horizon laser hairline
    const hLine = ctx.createLinearGradient(0, horizonY, width, horizonY);
    hLine.addColorStop(0, 'rgba(0, 82, 255, 0)');
    hLine.addColorStop(0.55, 'rgba(59, 130, 255, 0.55)');
    hLine.addColorStop(0.78, 'rgba(194, 255, 46, 0.28)');
    hLine.addColorStop(1, 'rgba(0, 82, 255, 0)');
    ctx.strokeStyle = hLine;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, horizonY);
    ctx.lineTo(width, horizonY);
    ctx.stroke();

    // 2. Perspective highway grid with depth fog
    const highwayHeight = height - horizonY;
    for (let i = -9; i <= 9; i++) {
      const spread = i * (isDesktop ? 135 : 95);
      const isShoulder = Math.abs(i) === 2;
      const isCenter = i === 0;
      ctx.strokeStyle = isShoulder
        ? 'rgba(0, 104, 255, 0.45)'
        : isCenter
          ? 'rgba(96, 165, 250, 0.5)'
          : 'rgba(59, 130, 255, 0.14)';
      ctx.lineWidth = isShoulder ? 1.8 : isCenter ? 1.6 : 1;
      if (isCenter) ctx.setLineDash([14, 16]);
      else ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(vanishX, horizonY);
      ctx.lineTo(vanishX + spread * 1.65, height + 20);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    const scrollPhase = (t * 0.9) % 1;
    for (let row = 0; row < 16; row++) {
      const z = (row + scrollPhase) / 16;
      const y = horizonY + Math.pow(z, 2.15) * highwayHeight;
      const alpha = Math.min(0.32, z * 0.36);
      ctx.strokeStyle = `rgba(59, 130, 255, ${alpha.toFixed(3)})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();

      // Lime roadside reflectors
      if (row % 2 === 0 && z > 0.15) {
        const rx = Math.pow(z, 1.35) * (isDesktop ? 420 : 240);
        ctx.fillStyle = `rgba(194, 255, 46, ${(z * 0.72).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(vanishX - rx, y, 1.5 + z * 2.2, 0, Math.PI * 2);
        ctx.arc(vanishX + rx, y, 1.5 + z * 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 3. Project 3D flatbed recovery vehicle — aspect-aware framing
    const aspect2d = width / Math.max(height, 1);
    const framing2d = computeTruckFraming(aspect2d, isDesktop);
    const yaw = framing2d.yawBase + 0.14 + Math.sin(t * 0.35) * framing2d.yawAmp + mx * framing2d.parallaxX;
    const pitch = framing2d.pitchBase - 0.05 + my * framing2d.parallaxY;
    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);
    const cosX = Math.cos(pitch);
    const sinX = Math.sin(pitch);
    const camDist = Math.abs(framing2d.camZ) * 0.96;
    const scalePad = isDesktop
      ? aspect2d < 1.05
        ? 0.62
        : aspect2d < 1.35
          ? 0.68
          : 0.74
      : 0.66;
    const scale = Math.min(width, height) * scalePad;
    const cx = width * (isDesktop ? 0.54 : 0.52) + framing2d.meshX * scale * 0.08;
    const cy = height * (isDesktop ? 0.54 : 0.52);

    const project = ([x, y, z]: Vec3): [number, number, number] => {
      const rx = x * cosY - z * sinY;
      const rz = x * sinY + z * cosY;
      const ry = (y - 0.85) * cosX - rz * sinX;
      const fz = (y - 0.85) * sinX + rz * cosX + camDist;
      const p = scale / Math.max(fz, 0.5);
      return [cx + rx * p, cy - ry * p, fz];
    };

    const drawFaces = (verts: Vec3[], faces: Face[], fill: string) => {
      ctx.fillStyle = fill;
      faces.forEach((f) => {
        const pts = f.map((idx) => project(verts[idx]));
        ctx.beginPath();
        ctx.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
        ctx.closePath();
        ctx.fill();
      });
    };

    const drawEdges = (verts: Vec3[], edges: Edge[], stroke: string, lw = 1.3) => {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lw;
      ctx.beginPath();
      edges.forEach(([i, j]) => {
        const a = project(verts[i]);
        const b = project(verts[j]);
        ctx.moveTo(a[0], a[1]);
        ctx.lineTo(b[0], b[1]);
      });
      ctx.stroke();
    };

    // Headlight volumetric cones
    mesh.headlights.forEach(([hx, hy, hz]) => {
      const o = project([hx, hy, hz]);
      const f1 = project([hx + 3.4, 0.04, hz - 0.52]);
      const f2 = project([hx + 3.4, 0.04, hz + 0.52]);
      const g = ctx.createLinearGradient(o[0], o[1], (f1[0] + f2[0]) / 2, (f1[1] + f2[1]) / 2);
      g.addColorStop(0, 'rgba(96, 165, 250, 0.44)');
      g.addColorStop(1, 'rgba(0, 82, 255, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(o[0], o[1]);
      ctx.lineTo(f1[0], f1[1]);
      ctx.lineTo(f2[0], f2[1]);
      ctx.closePath();
      ctx.fill();
    });

    drawFaces(mesh.bedVerts, mesh.bedFaces, 'rgba(8, 22, 46, 0.72)');
    drawFaces(mesh.cabVerts, mesh.cabFaces, 'rgba(10, 30, 66, 0.76)');
    drawFaces(mesh.coupeVerts, mesh.coupeFaces, 'rgba(16, 48, 108, 0.36)');
    drawFaces(mesh.beaconVerts, mesh.beaconFaces, 'rgba(194, 255, 46, 0.75)');

    drawEdges(mesh.bedVerts, mesh.bedEdges, 'rgba(46, 122, 255, 0.88)', 1.3);
    drawEdges(mesh.cabVerts, mesh.cabEdges, 'rgba(96, 165, 250, 0.96)', 1.45);
    drawEdges(mesh.coupeVerts, mesh.coupeEdges, 'rgba(186, 220, 255, 0.88)', 1.2);
    drawEdges(mesh.beaconVerts, mesh.beaconEdges, '#C2FF2E', 1.6);

    // Winch line
    const wA = project([1.02, 1.16, 0]);
    const wB = project([0.62, 1.04, 0]);
    ctx.strokeStyle = '#C2FF2E';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(wA[0], wA[1]);
    ctx.lineTo(wB[0], wB[1]);
    ctx.stroke();

    // Wheels
    const wheelAngle = -t * 3.0;
    mesh.wheelCenters.forEach(([wx, wy, wz]) => {
      ctx.strokeStyle = 'rgba(125, 190, 255, 0.92)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      for (let s = 0; s <= 12; s++) {
        const a = (s / 12) * Math.PI * 2 + wheelAngle;
        const pt = project([wx + Math.cos(a) * 0.42, wy + Math.sin(a) * 0.42, wz]);
        if (s === 0) ctx.moveTo(pt[0], pt[1]);
        else ctx.lineTo(pt[0], pt[1]);
      }
      ctx.stroke();
    });


    ctx.restore();
    if (!reducedMotion) {
      rafId = window.requestAnimationFrame(renderFrame);
    }
  };

  resize();
  window.addEventListener('resize', resize, { passive: true });
  if (!reducedMotion) {
    window.addEventListener('pointermove', (e) => {
      targetMx = (e.clientX / window.innerWidth) * 2 - 1;
      targetMy = (e.clientY / window.innerHeight) * 2 - 1;
    }, { passive: true });
  }
  renderFrame(performance.now());
  return () => {
    window.cancelAnimationFrame(rafId);
    window.removeEventListener('resize', resize);
  };
}

// ============================================================================
// MAIN INIT: WEBGL2 FIRST, GRACEFUL SILENT CANVAS2D FALLBACK
// ============================================================================
export function initSpatialHero() {
  const canvas = document.querySelector<HTMLCanvasElement>('[data-spatial-hero]');
  if (!canvas) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mesh = buildTruckMesh();

  let gl: WebGL2RenderingContext | null = null;
  try {
    gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: true,
      depth: true,
      powerPreference: 'high-performance',
    });
  } catch {
    gl = null;
  }

  if (!gl) {
    startCanvas2DEngine(canvas, mesh, reducedMotion);
    return;
  }

  const bgProg = createProgram(gl, BG_VERT, BG_FRAG);
  const meshProg = createProgram(gl, MESH_VERT, MESH_FRAG);
  if (!bgProg || !meshProg) {
    startCanvas2DEngine(canvas, mesh, reducedMotion);
    return;
  }

  canvas.dataset.renderer = reducedMotion ? 'webgl2-reduced' : 'webgl2';

  const bgVao = gl.createVertexArray();
  const meshVao = gl.createVertexArray();
  const triBuf = gl.createBuffer();
  const lineBuf = gl.createBuffer();

  const uRes = gl.getUniformLocation(bgProg, 'uResolution');
  const uTime = gl.getUniformLocation(bgProg, 'uTime');
  const uMouse = gl.getUniformLocation(bgProg, 'uMouse');
  const uOffsetX = gl.getUniformLocation(bgProg, 'uOffsetX');
  const uMvp = gl.getUniformLocation(meshProg, 'uMvp');

  let width = 0;
  let height = 0;
  let targetMx = 0;
  let targetMy = 0;
  let mx = 0;
  let my = 0;
  let isVisible = true;
  const startTime = performance.now();

  const resize = () => {
    if (!gl) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(Math.round(rect.width * dpr), 320);
    height = Math.max(Math.round(rect.height * dpr), 420);
    canvas.width = width;
    canvas.height = height;
    gl.viewport(0, 0, width, height);
  };

  const bindAttributes = () => {
    if (!gl) return;
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 28, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 28, 12);
  };

  const render = (now: number) => {
    if (!gl) return;
    if (!isVisible && !reducedMotion) {
      window.requestAnimationFrame(render);
      return;
    }

    const t = reducedMotion ? 1.4 : (now - startTime) * 0.001;
    mx += (targetMx - mx) * 0.06;
    my += (targetMy - my) * 0.06;

    const isDesktop = window.innerWidth >= 1024;
    // Canvas lives inside the HUD panel — frame full kayar kasa by aspect
    const aspect = width / Math.max(height, 1);
    const framing = computeTruckFraming(aspect, isDesktop);
    const offsetX = framing.offsetX;
    const shiftY = framing.shiftY;

    // Pass 1: Volumetric highway & horizon depth fog
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.useProgram(bgProg);
    gl.bindVertexArray(bgVao);
    gl.uniform2f(uRes, width, height);
    gl.uniform1f(uTime, t);
    gl.uniform2f(uMouse, mx, my);
    gl.uniform1f(uOffsetX, offsetX);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    // Pass 2: 3D Volumetric + Wireframe Flatbed Recovery Silhouette
    const proj = mat4Perspective(framing.fov, aspect, 0.2, 60.0, offsetX, shiftY);
    const camZ = framing.camZ;
    const yaw = framing.yawBase + Math.sin(t * 0.34) * framing.yawAmp + mx * framing.parallaxX;
    const pitch = framing.pitchBase + my * framing.parallaxY;
    const bob = Math.sin(t * 1.35) * 0.03;

    // meshX shifts the asymmetric kayar kasa (rear-heavy) into the HUD center
    let mv = mat4Translate(framing.meshX, framing.meshY + bob, camZ);
    mv = mat4Multiply(mv, mat4RotateX(pitch));
    mv = mat4Multiply(mv, mat4RotateY(yaw));
    const mvp = mat4Multiply(proj, mv);

    const geom = buildTruckBuffers(mesh, -t * 3.2, t);

    gl.useProgram(meshProg);
    gl.uniformMatrix4fv(uMvp, false, mvp);
    gl.bindVertexArray(meshVao);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(true);
    gl.clear(gl.DEPTH_BUFFER_BIT);

    // Solid translucent facets
    gl.bindBuffer(gl.ARRAY_BUFFER, triBuf);
    gl.bufferData(gl.ARRAY_BUFFER, geom.triData, gl.DYNAMIC_DRAW);
    bindAttributes();
    gl.drawArrays(gl.TRIANGLES, 0, geom.triCount);

    // Additive luminous wireframe & telemetry accents
    gl.depthMask(false);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
    gl.bindBuffer(gl.ARRAY_BUFFER, lineBuf);
    gl.bufferData(gl.ARRAY_BUFFER, geom.lineData, gl.DYNAMIC_DRAW);
    bindAttributes();
    gl.drawArrays(gl.LINES, 0, geom.lineCount);
    gl.depthMask(true);

    if (!reducedMotion) {
      window.requestAnimationFrame(render);
    }
  };

  resize();
  window.addEventListener('resize', resize, { passive: true });

  if (!reducedMotion) {
    window.addEventListener('pointermove', (e) => {
      targetMx = (e.clientX / window.innerWidth) * 2 - 1;
      targetMy = (e.clientY / window.innerHeight) * 2 - 1;
    }, { passive: true });

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(
        (entries) => {
          isVisible = entries[0]?.isIntersecting ?? true;
        },
        { threshold: 0.02 },
      );
      io.observe(canvas);
    }
  }

  render(performance.now());
}
