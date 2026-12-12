// Mechanically extracted from the supplied V7. Evaluators and Shield/V builder
// are verbatim; studio UI/export/RAF are excluded. Native scroll owns time.
// Original SHA256: bb3fb1ea8176360593c1acaae2e2c9c5f10923a394849f3342f6d6bcdfb6558b
import * as THREE from 'three';
export function createSourceEngine(onLost) {
    const SCENES = [
      { id: '01_hero',         label: '01 Hero Loop',    duration: 5.0, posterNorm: 0.25, leftDark: true  },
      { id: '02_fidt_auth',    label: '02 FIDT Auth',    duration: 5.0, posterNorm: 0.74, leftDark: false },
      { id: '03_sky_sheet',    label: '03 Sky Sheet',    duration: 5.0, posterNorm: 0.68, leftDark: false },
      { id: '04_e2ee',         label: '04 E2EE',         duration: 5.0, posterNorm: 0.52, leftDark: true  },
      { id: '05_piano',        label: '05 Auto Piano',   duration: 5.0, posterNorm: 0.55, leftDark: false },
      { id: '06_skycheckscam', label: '06 SkyCheckScam',    duration: 4.5, posterNorm: 0.65, leftDark: false },
      { id: '07_bots',         label: '07 Bots',         duration: 5.0, posterNorm: 0.70, leftDark: false },
      { id: '08_tools',        label: '08 Tools',        duration: 5.0, posterNorm: 0.78, leftDark: false },
      { id: '09_outro_shield', label: '09 Outro Shield', duration: 5.0, posterNorm: 0.48, leftDark: false }
    ];

    const TOTAL_MASTER_DURATION = SCENES.reduce((acc, s) => acc + s.duration, 0);

    const state = {
      mode: 'master',        // 'master' or individual scene id
      isPlaying: true,
      elapsed: 0,
      dotPitch: window.innerWidth > 700 ? 4.8 : 6.5,
      gridMode: 2,           // 0 = MICRO-DOT, 1 = HALFTONE, 2 = ASCII
      rimBoost: 2.5,
      aspectMode: 'desktop', // 'desktop' (1920x1080) or 'mobile' (1080x1920)
      showSafeZone: true,
      isRecording: false,
      exportFullRes: false,
      recordTimeStart: 0,
      recordElapsedStart: 0
    };

    // =========================================================================
    // 2. WEBGL RENDERER, OFFSCREEN TARGET & STATIONARY DOT-MATRIX SHADER
    // =========================================================================
    const canvas = document.createElement('canvas');


    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true
    });
    renderer.setPixelRatio(1);

    const renderTarget = new THREE.WebGLRenderTarget(1920, 1080, {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat
    });

    // Real spatial transition, not crossfade: mesh surfaces reshape while their
    // corresponding screen-space dots travel along continuous paths.
    const sceneTransition = { active: false, mix: 0, key: '' };

    const scene3D = new THREE.Scene();
    scene3D.background = new THREE.Color(0x000000);

    const camera = new THREE.PerspectiveCamera(42, 16 / 9, 0.1, 100);
    camera.position.set(0, 0.25, 10.6);

    // Unified 3D Directional Lighting (Top-Right Key + Back-Left Rim + Subtle Ambient Fill)
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.35);
    keyLight.position.set(6, 8, 7);
    scene3D.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xd8d8d8, 1.1);
    rimLight.position.set(-6, 3, -5);
    scene3D.add(rimLight);

    const fillLight = new THREE.AmbientLight(0x282828, 0.6);
    scene3D.add(fillLight);

    // Full-screen post-processing pass locked strictly to gl_FragCoord
    const orthoCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const quadScene = new THREE.Scene();

    const dotMatrixMaterial = new THREE.ShaderMaterial({
      uniforms: {
        tDiffuse:    { value: renderTarget.texture },
        uBaseOpacity: { value: 1 },
        uResolution: { value: new THREE.Vector2(1920, 1080) },
        uPitch:      { value: state.dotPitch },
        uGridMode:   { value: state.gridMode },
        uRimBoost:   { value: state.rimBoost },
        uPointer:    { value: new THREE.Vector2(-10, -10) }
      },
      vertexShader: `
        void main() {
          gl_Position = vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D tDiffuse;
         uniform float uBaseOpacity;
        uniform vec2 uResolution;
        uniform float uPitch;
        uniform int uGridMode;
        uniform float uRimBoost;
        uniform vec2 uPointer;

        float getLum(vec2 uv) {
           vec2 pd = vec2((uv.x - uPointer.x) * 1.7778, uv.y - uPointer.y);
           float pdist = length(pd);
           float repel = smoothstep(0.19, 0.0, pdist);
           vec2 pdir = pd / max(pdist, 0.0001);
           uv -= vec2(pdir.x / 1.7778, pdir.y) * repel * repel * 0.06;
           vec3 c = texture2D(tDiffuse, clamp(uv, 0.0, 1.0)).rgb;
          return dot(c, vec3(0.299, 0.587, 0.114));
        }

        // 5x5 Monospace ASCII Glyph Renderer for mode 2
        float glyphBit(int glyphIndex, vec2 uvCell) {
          vec2 grid = floor(uvCell * 5.0);
          int x = int(grid.x);
          int y = int(4.0 - grid.y);
          if (x < 0 || x > 4 || y < 0 || y > 4) return 0.0;

          if (glyphIndex == 1) return (y == 4 && x == 2) ? 1.0 : 0.0;
          if (glyphIndex == 2) return ((y == 1 || y == 3) && x == 2) ? 1.0 : 0.0;
          if (glyphIndex == 3) return (y == 2 && (x >= 1 && x <= 3)) ? 1.0 : 0.0;
          if (glyphIndex == 4) return ((y == 1 || y == 3) && (x >= 1 && x <= 3)) ? 1.0 : 0.0;
          if (glyphIndex == 5) return ((y == 2 && x >= 1 && x <= 3) || (x == 2 && y >= 1 && y <= 3)) ? 1.0 : 0.0;
          if (glyphIndex == 6) {
            if (y == 2 && x >= 1 && x <= 3) return 1.0;
            if (x == 2 && y >= 1 && y <= 3) return 1.0;
            if ((x == 1 || x == 3) && (y == 1 || y == 3)) return 1.0;
            return 0.0;
          }
          if (glyphIndex == 7) return (x == 1 || x == 3 || y == 1 || y == 3) ? 1.0 : 0.0;
          if (glyphIndex == 8) return (x + y == 4 || (x == 0 && y == 0) || (x == 4 && y == 4)) ? 1.0 : 0.0;
          if (glyphIndex == 9) {
            if (y == 0 && x >= 1 && x <= 3) return 1.0;
            if (y == 4 && x >= 1 && x <= 4) return 1.0;
            if (x == 0 && y >= 1 && y <= 3) return 1.0;
            if (x == 4 && y >= 1 && y <= 2) return 1.0;
            if (y == 2 && x >= 2 && x <= 3) return 1.0;
            if (x == 2 && y == 3) return 1.0;
            return 0.0;
          }
          return 0.0;
        }

        void main() {
          vec2 pix = gl_FragCoord.xy;
          float pitch = max(2.5, uPitch);

          // Mode 1 (Halftone) offsets odd rows by half pitch
          vec2 workPix = pix;
          if (uGridMode == 1) {
            float rowIdx = floor(pix.y / pitch);
            if (mod(rowIdx, 2.0) > 0.5) {
              workPix.x += pitch * 0.5;
            }
          }

          vec2 cellIndex = floor(workPix / pitch);
          vec2 cellOrigin = cellIndex * pitch;
          vec2 cellCenter = cellOrigin + (pitch * 0.5);
          if (uGridMode == 1 && mod(cellIndex.y, 2.0) > 0.5) {
            cellCenter.x -= pitch * 0.5;
          }

          vec2 sampleUV = cellCenter / uResolution;
          float lum = getLum(sampleUV);

          // Edge/Rim boost so thin staff lines, round notes & silhouettes stay crisp
          vec2 texel = (pitch * 0.65) / uResolution;
          float gx = getLum(sampleUV + vec2(texel.x, 0.0)) - getLum(sampleUV - vec2(texel.x, 0.0));
          float gy = getLum(sampleUV + vec2(0.0, texel.y)) - getLum(sampleUV - vec2(0.0, texel.y));
          float edge = length(vec2(gx, gy)) * (uRimBoost * 0.85);

          float signal = clamp(pow(lum, 0.86) * mix(0.95, 1.25, (uRimBoost - 0.5) / 2.0) + edge * 0.45, 0.0, 1.0);

          // Pure pitch-black background cut-off
          if (lum < 0.025 && edge < 0.06) {
            gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0);
            return;
          }

          // Mode 2: Stationary Monospace ASCII Grid
          if (uGridMode == 2) {
            int gIdx = 1;
            if      (signal > 0.88) gIdx = 9;
            else if (signal > 0.77) gIdx = 8;
            else if (signal > 0.65) gIdx = 7;
            else if (signal > 0.53) gIdx = 6;
            else if (signal > 0.42) gIdx = 5;
            else if (signal > 0.31) gIdx = 4;
            else if (signal > 0.21) gIdx = 3;
            else if (signal > 0.12) gIdx = 2;

            vec2 localPos = (workPix - cellOrigin) / pitch;
            vec2 paddedUV = (localPos - 0.10) / 0.80;
            float on = glyphBit(gIdx, paddedUV);
            float b = mix(0.35, 1.0, signal) * on;
            gl_FragColor = vec4(vec3(b * uBaseOpacity), 1.0);
            return;
          }

          // Mode 0 (MICRO-DOT) & Mode 1 (HALFTONE): Anti-aliased SDF Circular Dots
          vec2 localOffset = (workPix - cellOrigin) - (pitch * 0.5);
          float dist = length(localOffset);

          float maxR = (uGridMode == 1) ? (pitch * 0.52) : (pitch * 0.44);
          float minR = pitch * 0.08;
          float radius = mix(minR, maxR, sqrt(signal));

          float aa = 0.75;
          float circleMask = 1.0 - smoothstep(radius - aa, radius + aa, dist);
          float brightness = mix(0.32, 1.0, signal) * circleMask;

          gl_FragColor = vec4(vec3(brightness * uBaseOpacity), 1.0);
        }
      `
    });

    const quadMesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), dotMatrixMaterial);
    quadScene.add(quadMesh);

    // =========================================================================
    // 3. UNIFIED INSTANCED 3D GEOMETRY POOL (BOXES + ROUND SPHERES + CYLINDERS)
    // =========================================================================
    const POOL_COUNT = 180;
    const baseGeometry = new THREE.BoxGeometry(1, 1, 1);
    const baseMaterial = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.36,
      metalness: 0.18
    });

    const instancedMesh = new THREE.InstancedMesh(baseGeometry, baseMaterial, POOL_COUNT);
    instancedMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    scene3D.add(instancedMesh);

    // High-subdivision Sphere & Cylinder pools for smooth organic musical noteheads & stems
    const NOTE_POOL_COUNT = 64;
    const sphereGeometry = new THREE.SphereGeometry(0.5, 28, 20);
    const noteHeadMesh = new THREE.InstancedMesh(sphereGeometry, baseMaterial, NOTE_POOL_COUNT);
    noteHeadMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    scene3D.add(noteHeadMesh);

    const cylinderGeometry = new THREE.CylinderGeometry(0.5, 0.5, 1, 14);
    const noteStemMesh = new THREE.InstancedMesh(cylinderGeometry, baseMaterial, NOTE_POOL_COUNT);
    noteStemMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    scene3D.add(noteStemMesh);

    // High-relief 3D Heraldic Shield builder (Outro Shield)
    function createShieldShape(scale = 1.0) {
      const s = new THREE.Shape();
      s.moveTo(0, 1.08 * scale);
      s.quadraticCurveTo(0.46 * scale, 0.94 * scale, 0.96 * scale, 0.88 * scale);
      s.lineTo(0.92 * scale, 0.16 * scale);
      s.bezierCurveTo(0.86 * scale, -0.46 * scale, 0.42 * scale, -0.82 * scale, 0, -1.08 * scale);
      s.bezierCurveTo(-0.42 * scale, -0.82 * scale, -0.86 * scale, -0.46 * scale, -0.92 * scale, 0.16 * scale);
      s.lineTo(-0.96 * scale, 0.88 * scale);
      s.quadraticCurveTo(-0.46 * scale, 0.94 * scale, 0, 1.08 * scale);
      return s;
    }

    function createShieldPath(scale = 1.0) {
      const p = new THREE.Path();
      p.moveTo(0, 1.08 * scale);
      p.quadraticCurveTo(0.46 * scale, 0.94 * scale, 0.96 * scale, 0.88 * scale);
      p.lineTo(0.92 * scale, 0.16 * scale);
      p.bezierCurveTo(0.86 * scale, -0.46 * scale, 0.42 * scale, -0.82 * scale, 0, -1.08 * scale);
      p.bezierCurveTo(-0.42 * scale, -0.82 * scale, -0.86 * scale, -0.46 * scale, -0.92 * scale, 0.16 * scale);
      p.lineTo(-0.96 * scale, 0.88 * scale);
      p.quadraticCurveTo(-0.46 * scale, 0.94 * scale, 0, 1.08 * scale);
      return p;
    }

    function buildHeraldicShieldGroup(withCheckmark = true) {
      const group = new THREE.Group();

      // 1. Bright 3D beveled outer shield frame (hollow center creates crisp dark contrast moat)
      const rimShape = createShieldShape(1.0);
      rimShape.holes.push(createShieldPath(0.78));
      const rimGeo = new THREE.ExtrudeGeometry(rimShape, {
        depth: 0.22,
        bevelEnabled: true,
        bevelThickness: 0.06,
        bevelSize: 0.05,
        bevelSegments: 3,
        curveSegments: 24
      });
      const rimMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.28, metalness: 0.2 });
      const rimMesh = new THREE.Mesh(rimGeo, rimMat);
      rimMesh.position.z = -0.06;
      group.add(rimMesh);

      // 2. Pitch-dark recessed backing plate so inner emblem reads cleanly
      const backGeo = new THREE.ExtrudeGeometry(createShieldShape(0.82), {
        depth: 0.08,
        bevelEnabled: false,
        curveSegments: 20
      });
      const backMat = new THREE.MeshStandardMaterial({ color: 0x101010, roughness: 0.9, metalness: 0.0 });
      const backMesh = new THREE.Mesh(backGeo, backMat);
      backMesh.position.z = -0.10;
      group.add(backMesh);

      if (withCheckmark) {
        // 3A. Bold 3D Checkmark inside shield for SkyCheckScam
        const chk = new THREE.Shape();
        chk.moveTo(-0.42, -0.02);
        chk.lineTo(-0.27, 0.13);
        chk.lineTo(-0.08, -0.07);
        chk.lineTo(0.32, 0.34);
        chk.lineTo(0.46, 0.20);
        chk.lineTo(-0.08, -0.36);
        chk.closePath();

        const chkGeo = new THREE.ExtrudeGeometry(chk, {
          depth: 0.24,
          bevelEnabled: true,
          bevelThickness: 0.04,
          bevelSize: 0.03,
          bevelSegments: 2
        });
        const chkMesh = new THREE.Mesh(chkGeo, rimMat);
        chkMesh.position.set(0, -0.02, -0.04);
        group.add(chkMesh);
      } else {
        // 3B. Precisely registered split-face inlay for the Outro shield.
        // Both halves are sliced from createShieldShape(), the SAME contour that
        // generates the outer rim and its aperture. No hand-drawn miniature shield:
        // its shoulders, curves, and bottom V now stay concentric at every angle.
        function makeContourMatchedHalf(side, inset = 0.765) {
          const outline = createShieldShape(inset).getPoints(48);
          // The canonical shield starts at the top, travels down its right edge
          // through the lower tip, then returns up the left edge to the top.
          const bottom = outline.reduce(
            (best, p, i) => p.y < outline[best].y ? i : best, 0
          );
          const half = side === 'right'
            ? outline.slice(0, bottom + 1)
            : outline.slice(bottom);
          const shape = new THREE.Shape();
          shape.moveTo(half[0].x, half[0].y);
          for (let i = 1; i < half.length; i++) {
            shape.lineTo(half[i].x, half[i].y);
          }
          // Close via the true shared centerline (top apex <-> bottom tip).
          shape.closePath();
          return shape;
        }

        const facetOpts = {
          depth: 0.16,
          // Square edge on the central seam avoids overlapping bevels/z-fighting.
          // The outer rim retains its polished bevel and visual depth.
          bevelEnabled: false,
          curveSegments: 32
        };
        const leftMat = new THREE.MeshStandardMaterial({
          color: 0xc9c9c9, roughness: 0.38, metalness: 0.14
        });
        const rightMat = new THREE.MeshStandardMaterial({
          color: 0x949494, roughness: 0.40, metalness: 0.12
        });
        for (const [side, mat] of [['left', leftMat], ['right', rightMat]]) {
          const facet = new THREE.Mesh(
            new THREE.ExtrudeGeometry(makeContourMatchedHalf(side), facetOpts),
            mat
          );
          // Shared coplanar projection: never yaw the halves independently.
          // The face sits just below the front bevel of the outer rim.
          facet.position.z = 0.0;
          group.add(facet);
        }

      }

      group.visible = false;
      scene3D.add(group);
      return group;
    }

    const outroShieldGroup = buildHeraldicShieldGroup(false);

    function createTargetBuffer() {
      return {
        boxes: Array.from({ length: POOL_COUNT }, () => ({
          pos: new THREE.Vector3(0, 0, 0),
          rot: new THREE.Euler(0, 0, 0),
          scale: new THREE.Vector3(0.0001, 0.0001, 0.0001),
          shade: 1.0
        })),
        heads: Array.from({ length: NOTE_POOL_COUNT }, () => ({
          pos: new THREE.Vector3(0, 0, 0),
          rot: new THREE.Euler(0, 0, 0),
          scale: new THREE.Vector3(0.0001, 0.0001, 0.0001),
          shade: 1.0
        })),
        stems: Array.from({ length: NOTE_POOL_COUNT }, () => ({
          pos: new THREE.Vector3(0, 0, 0),
          rot: new THREE.Euler(0, 0, 0),
          scale: new THREE.Vector3(0.0001, 0.0001, 0.0001),
          shade: 1.0
        }))
      };
    }

    const bufA = createTargetBuffer();
    const bufB = createTargetBuffer();
    const camStateA = { pos: new THREE.Vector3(0, 0, 11), look: new THREE.Vector3(0, 0, 0) };
    const camStateB = { pos: new THREE.Vector3(0, 0, 11), look: new THREE.Vector3(0, 0, 0) };

    const dummyObj = new THREE.Object3D();
    const tempColor = new THREE.Color();

    function resetBuffer(buf) {
      for (let i = 0; i < POOL_COUNT; i++) {
        buf.boxes[i].pos.set(0, 0, 0);
        buf.boxes[i].rot.set(0, 0, 0, "XYZ");
        buf.boxes[i].scale.set(0.0001, 0.0001, 0.0001);
        buf.boxes[i].shade = 1.0;
      }
      for (let i = 0; i < NOTE_POOL_COUNT; i++) {
        buf.heads[i].pos.set(0, 0, 0);
        buf.heads[i].rot.set(0, 0, 0, "XYZ");
        buf.heads[i].scale.set(0.0001, 0.0001, 0.0001);
        buf.heads[i].shade = 1.0;

        buf.stems[i].pos.set(0, 0, 0);
        buf.stems[i].rot.set(0, 0, 0, "XYZ");
        buf.stems[i].scale.set(0.0001, 0.0001, 0.0001);
        buf.stems[i].shade = 1.0;
      }
    }

    function smoothstep(edge0, edge1, x) {
      const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
      return t * t * (3 - 2 * t);
    }

    function quintic(t) {
      t = Math.max(0, Math.min(1, t));
      return t * t * t * (t * (t * 6 - 15) + 10);
    }

    function hash11(p) {
      p = Math.sin(p * 127.1) * 43758.5453123;
      return p - Math.floor(p);
    }

    // Shared procedural scene-graph pen. Semantic silhouettes first; shader style second.
    // All authored shapes stay text-free so the website can own captions and CTAs.
    function createScenePen(outBuf) {
      let bi = 0, hi = 0, si = 0;
      const box = (x, y, z, w, h, d, shade = 1, rz = 0, ry = 0, rx = 0) => {
        if (bi >= POOL_COUNT) return;
        const o = outBuf.boxes[bi++];
        o.pos.set(x, y, z); o.rot.set(rx, ry, rz, "XYZ");
        o.scale.set(Math.max(0.0001, w), Math.max(0.0001, h), Math.max(0.0001, d));
        o.shade = shade;
      };
      const ball = (x, y, z, sx, sy, sz, shade = 1) => {
        if (hi >= NOTE_POOL_COUNT) return;
        const o = outBuf.heads[hi++];
        o.pos.set(x, y, z); o.rot.set(0, 0, 0, "XYZ");
        o.scale.set(Math.max(0.0001, sx), Math.max(0.0001, sy), Math.max(0.0001, sz));
        o.shade = shade;
      };
      const pipe = (x1, y1, x2, y2, z, thickness = 0.07, shade = 1) => {
        const dx = x2 - x1, dy = y2 - y1;
        const len = Math.hypot(dx, dy);
        if (len < 0.0001) return;
        if (si >= NOTE_POOL_COUNT) {
          box((x1+x2)*.5, (y1+y2)*.5, z, len, thickness, thickness, shade, Math.atan2(dy, dx));
          return;
        }
        const o = outBuf.stems[si++];
        o.pos.set((x1+x2)*.5, (y1+y2)*.5, z);
        o.rot.set(0, 0, Math.atan2(dy,dx)-Math.PI*.5, "XYZ");
        o.scale.set(thickness, len, thickness); o.shade = shade;
      };
      const ring = (x, y, z, radius, segments = 16, shade = 1, phase = 0, thickness = 0.09, start = 0, sweep = Math.PI*2) => {
        for (let i=0; i<segments; i++) {
          const a = phase + start + sweep * (i+.5)/segments;
          box(x+Math.cos(a)*radius, y+Math.sin(a)*radius, z,
              Math.max(.015, radius*sweep/segments*.94), thickness, thickness*1.5, shade, a+Math.PI*.5);
        }
      };
      // New spatial primitives. A ribbon is a continuous cubic path, not a prefab symbol.
      // Local +X points along the 3D segment (Euler ZYX), avoiding the flattened 2D icon look.
      const beam3 = (a,b,width=.07,shade=.85,depth=1) => {
        if (bi >= POOL_COUNT) return;
        const dx=b[0]-a[0], dy=b[1]-a[1], dz=b[2]-a[2];
        const flat=Math.hypot(dx,dy), length=Math.hypot(flat,dz);
        if (length<.00001) return;
        const o=outBuf.boxes[bi++];
        o.pos.set((a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5);
        o.rot.set(0,-Math.atan2(dz,flat),Math.atan2(dy,dx),'ZYX');
        o.scale.set(length,width,width*depth);
        o.shade=shade;
      };
      const bezierPoint = (a,b,c,d,t) => {
        const v=1-t,w0=v*v*v,w1=3*v*v*t,w2=3*v*t*t,w3=t*t*t;
        return [a[0]*w0+b[0]*w1+c[0]*w2+d[0]*w3,
                a[1]*w0+b[1]*w1+c[1]*w2+d[1]*w3,
                a[2]*w0+b[2]*w1+c[2]*w2+d[2]*w3];
      };
      const ribbon = (a,b,c,d,parts,width,shade,shown=1,depth=1) => {
        for(let i=0;i<parts;i++) {
          const p=i/parts, q=(i+1)/parts;
          const vis=Math.max(0,Math.min(1,shown*parts-i));
          const p0=bezierPoint(a,b,c,d,p),p1=bezierPoint(a,b,c,d,p+(q-p)*vis);
          beam3(p0,p1,Math.max(.0001,width*(.65+.35*Math.sin(Math.PI*(p+.08)))*vis),shade,depth);
        }
      };
      const orbit = (origin,rx,ry,a0,sweep,parts,width,shade,warp=.3,phase=0,shown=1) => {
        const point = u => {
          const a=a0+u*sweep;
          return [origin[0]+Math.cos(a)*rx,
                  origin[1]+Math.sin(a)*ry,
                  origin[2]+warp*Math.sin(a*1.35+phase)];
        };
        for(let i=0;i<parts;i++) {
          const p=i/parts,q=(i+1)/parts;
          const vis=Math.max(0,Math.min(1,shown*parts-i));
          const a=point(p),b=point(p+(q-p)*vis);
          beam3(a,b,Math.max(.0001,width*(.60+.40*Math.sin(Math.PI*p))*vis),shade,1.5);
        }
      };
      return { box, ball, pipe, ring, beam3, bezierPoint, ribbon, orbit };
    }

    function easeOutBack(t, overshoot = 1.3) {
      t = Math.max(0, Math.min(1, t));
      return 1 + (overshoot + 1) * Math.pow(t - 1, 3) + overshoot * Math.pow(t - 1, 2);
    }

    // Smooth closed-form pulse; deterministic scrubbing and no per-frame accumulating state.
    function wavePulse(t, center, width) {
      const d = (t - center) / width;
      return Math.exp(-d * d * 3.2);
    }

    // =========================================================================
    // 4. ALL 9 PROCEDURAL 3D SCENES
    // =========================================================================

    // SCENE 01: HERO LOOP — Abstract architectural sculpture of offset curved planes
    function evalHero(tNorm, outBuf, outCam) {
      resetBuffer(outBuf);
      const boxes = outBuf.boxes;
      const isMobile = state.aspectMode === 'mobile';
      // Right third on 16:9 desktop (leaves left half pure black for title/CTA); centered on 9:16 mobile
      const anchorX = isMobile ? 0.0 : 2.25;
      const loopAngle = tNorm * Math.PI * 2.0; // Exact 360-degree continuous loop

      outCam.pos.set(0, 0.25, isMobile ? 12.6 : 10.6);
      outCam.look.set(0, 0, 0);

      // 4 interlocking curved architectural ribbons with open negative-space voids
      const ribbons = [
        { count: 40, radius: 1.85, height: 0.42, tiltX: 0.35,  tiltZ: -0.25, yOff:  0.65, arc: Math.PI * 1.35, phase: 0.0, shade: 1.15 },
        { count: 40, radius: 1.45, height: 0.38, tiltX: -0.45, tiltZ:  0.30, yOff: -0.35, arc: Math.PI * 1.45, phase: 1.8, shade: 0.92 },
        { count: 36, radius: 2.15, height: 0.30, tiltX: 0.15,  tiltZ:  0.55, yOff:  0.10, arc: Math.PI * 1.15, phase: 3.4, shade: 1.05 },
        { count: 28, radius: 1.05, height: 0.52, tiltX: -0.25, tiltZ: -0.45, yOff: -0.95, arc: Math.PI * 1.25, phase: 5.0, shade: 0.80 }
      ];

      let idx = 0;
      const rotMat = new THREE.Matrix4();
      const euler = new THREE.Euler();

      ribbons.forEach((rb) => {
        for (let s = 0; s < rb.count; s++) {
          if (idx >= POOL_COUNT) break;
          const u = s / (rb.count - 1);
          const theta = rb.phase + (u - 0.5) * rb.arc;
          const taper = Math.sin(u * Math.PI);

          const lx = Math.cos(theta) * rb.radius;
          const lz = Math.sin(theta) * rb.radius;
          const ly = rb.yOff + (u - 0.5) * 0.9;

          const p = new THREE.Vector3(lx, ly, lz);
          euler.set(rb.tiltX, loopAngle, rb.tiltZ, 'YXZ');
          rotMat.makeRotationFromEuler(euler);
          p.applyMatrix4(rotMat);

          boxes[idx].pos.set(anchorX + p.x, p.y, p.z);
          boxes[idx].rot.set(rb.tiltX * 0.6, loopAngle - theta + Math.PI * 0.5, rb.tiltZ * 0.6);
          boxes[idx].scale.set(
            (rb.arc * rb.radius / rb.count) * 1.28,
            rb.height * (0.45 + 0.65 * taper),
            0.14
          );
          boxes[idx].shade = rb.shade;
          idx++;
        }
      });
    }

    // SCENE 02: SKY SHEET STORE — Unfolds into 5 crisp staff lines, engraved musical notes appear, camera pulls back to archive
    function evalSkySheet(tNorm, outBuf, outCam) {
      resetBuffer(outBuf);
      const boxes = outBuf.boxes;
      const heads = outBuf.heads;
      const stems = outBuf.stems;

      const unfold = quintic(smoothstep(0.0, 0.30, tNorm));
      const pullBack = quintic(smoothstep(0.28, 0.86, tNorm));

      outCam.pos.set(
        THREE.MathUtils.lerp(0.5, -1.75, pullBack),
        THREE.MathUtils.lerp(0.15, 1.45, pullBack),
        THREE.MathUtils.lerp(8.4, 13.8, pullBack)
      );
      outCam.look.set(0.15, 0.0, -1.8 * pullBack);

      function placeSegment(x1, y1, x2, y2, z, thickness, shade) {
        if (stemIdx >= NOTE_POOL_COUNT) return;
        const dx = x2 - x1;
        const dy = y2 - y1;
        const len = Math.hypot(dx, dy);
        if (len < 0.0001) return;
        stems[stemIdx].pos.set((x1 + x2) * 0.5, (y1 + y2) * 0.5, z);
        stems[stemIdx].rot.set(0, 0, Math.atan2(dy, dx) - Math.PI * 0.5);
        stems[stemIdx].scale.set(thickness, len, thickness);
        stems[stemIdx].shade = shade;
        stemIdx++;
      }

      let idx = 0;
      let headIdx = 0;
      let stemIdx = 0;
      const layers = 4;

      for (let layer = 0; layer < layers; layer++) {
        const layerReveal = layer === 0 ? 1.0 : smoothstep(0.24 + layer * 0.12, 0.52 + layer * 0.12, tNorm);
        if (layerReveal <= 0.01) continue;

        const zBase = -layer * 2.45;
        const yBase = layer * 0.52 - 0.35;
        const xBase = layer * 0.62 - 0.45;
        const layerDim = layer === 0 ? 1.15 : Math.max(0.45, 0.92 - layer * 0.16);

        // 5 parallel horizontal music staff lines (flush segments with zero seam overlap)
        for (let line = 0; line < 5; line++) {
          const lineY = yBase + (line - 2) * 0.38;
          for (let seg = 0; seg < 4; seg++) {
            if (idx >= POOL_COUNT) break;
            const segX = xBase + (seg - 1.5) * 1.50;
            const curveZ = (1.0 - unfold) * Math.sin((seg - 1.5) * 0.95) * 1.25;
            const curveRotY = (1.0 - unfold) * (seg - 1.5) * 0.36;

            boxes[idx].pos.set(segX, lineY, zBase + curveZ);
            boxes[idx].rot.set(0, curveRotY, 0);
            boxes[idx].scale.set(1.502 * layerReveal, 0.052, 0.075);
            boxes[idx].shade = layerDim;
            idx++;
          }
        }

        // Musical phrase: quarter, beamed eighth pair, down-stem quarter, down-stem eighth w/ flag, quarter
        const notes = [
          { xOff: -2.25, row: -3, type: 'quarter' },
          { xOff: -1.35, row: -2, type: 'beamStart' },
          { xOff: -0.45, row: -1, type: 'beamEnd' },
          { xOff:  0.48, row:  1, type: 'quarter' },
          { xOff:  1.38, row:  2, type: 'eighthFlag' },
          { xOff:  2.25, row: -1, type: 'quarter' }
        ];

        let beamTip1 = null;

        for (let n = 0; n < notes.length; n++) {
          if (headIdx >= NOTE_POOL_COUNT) break;
          const spec = notes[n];
          const a = quintic(smoothstep(0.10 + n * 0.045, 0.25 + n * 0.045, tNorm)) * layerReveal;
          if (a <= 0.01) continue;

          const nx = xBase + spec.xOff;
          const ny = yBase + spec.row * 0.19;
          const nz = zBase + 0.11;

          // Standard engraved notehead: tilted +22 deg upward-right, sized to fit 1 staff space
          heads[headIdx].pos.set(nx, ny, nz);
          heads[headIdx].rot.set(0, 0, 0.38);
          heads[headIdx].scale.set(0.49 * a, 0.34 * a, 0.22 * a);
          heads[headIdx].shade = layerDim * 1.24;
          headIdx++;

          // Stem direction: up on right edge if below middle line, down on left edge if on/above
          const stemUp = spec.row < 0;
          const stemX = nx + (stemUp ? 0.215 : -0.215) * a;
          const stemStartY = ny + (stemUp ? 0.04 : -0.04) * a;
          const stemLen = (spec.type === 'beamEnd' ? 1.04 : 0.98) * a;
          const stemTipY = ny + (stemUp ? stemLen : -stemLen);
          const stemThick = 0.054 * a;

          placeSegment(stemX, stemStartY, stemX, stemTipY, nz, stemThick, layerDim * 1.12);

          if (spec.type === 'beamStart') {
            beamTip1 = { x: stemX, y: stemTipY, a };
          } else if (spec.type === 'beamEnd' && beamTip1) {
            // Slanted engraved beam connecting exact tips of the two stems
            placeSegment(
              beamTip1.x - 0.025 * a,
              beamTip1.y - 0.03 * a,
              stemX + 0.025 * a,
              stemTipY - 0.03 * a,
              nz,
              0.105 * a,
              layerDim * 1.18
            );
            beamTip1 = null;
          } else if (spec.type === 'eighthFlag') {
            // Curved eighth-note flag attached cleanly to the tip of the stem
            const dirY = stemUp ? -1 : 1;
            const p1x = stemX + 0.16 * a;
            const p1y = stemTipY + dirY * 0.20 * a;
            const p2x = stemX + 0.23 * a;
            const p2y = stemTipY + dirY * 0.42 * a;
            placeSegment(stemX, stemTipY, p1x, p1y, nz, 0.068 * a, layerDim * 1.16);
            placeSegment(p1x, p1y, p2x, p2y, nz, 0.052 * a, layerDim * 1.14);
          }
        }
      }
    }

    // SCENE 03: FB-MESSENGER-E2EE — Sender -> Mid-flight Cipher Scramble -> Receiver (top dark space reserved)
    function evalE2EE(tNorm, outBuf, outCam) {
      resetBuffer(outBuf);
      const boxes = outBuf.boxes;
      outCam.pos.set(0, 0.45, 11.2);
      outCam.look.set(0, 0.4, 0);

      const yOffset = -0.75; // Lower half stage so top 40% remains pitch black for title overlay
      let idx = 0;

      // 1. SENDER POLYHEDRON (Left: x = -3.85)
      const rot = tNorm * Math.PI * 1.5;
      for (let i = 0; i < 18; i++) {
        const ring = Math.floor(i / 6);
        const ang = (i % 6) * (Math.PI / 3) + rot * (ring % 2 === 0 ? 1 : -1);
        const r = ring === 1 ? 0.86 : 0.58;
        boxes[idx].pos.set(-3.85 + Math.cos(ang) * 0.35, yOffset + (ring - 1) * 0.52, Math.sin(ang) * r);
        boxes[idx].rot.set(0.3, ang, 0.2);
        boxes[idx].scale.set(0.44, 0.36, 0.44);
        boxes[idx].shade = 1.05;
        idx++;
      }

      // 2. RECEIVER POLYHEDRON (Right: x = +3.85)
      for (let i = 0; i < 18; i++) {
        const ring = Math.floor(i / 6);
        const ang = (i % 6) * (Math.PI / 3) - rot * (ring % 2 === 0 ? 1 : -1);
        const r = ring === 1 ? 0.86 : 0.58;
        boxes[idx].pos.set(3.85 + Math.cos(ang) * 0.35, yOffset + (ring - 1) * 0.52, Math.sin(ang) * r);
        boxes[idx].rot.set(-0.3, ang, -0.2);
        boxes[idx].scale.set(0.44, 0.36, 0.44);
        boxes[idx].shade = 1.05;
        idx++;
      }

      // 3. DATA PACKETS (Structured cubes -> Noisy scattered micro-dot shards -> Neat cubes)
      const packetCount = 56;
      for (let p = 0; p < packetCount; p++) {
        if (idx >= POOL_COUNT) break;
        const progress = ((p / packetCount) + tNorm * 1.1) % 1.0;
        const x = THREE.MathUtils.lerp(-3.15, 3.15, progress);

        const scrambleEnv = smoothstep(0.18, 0.38, progress) * (1.0 - smoothstep(0.62, 0.82, progress));

        const laneY = ((p % 3) - 1) * 0.32;
        const laneZ = ((Math.floor(p / 3) % 2) - 0.5) * 0.32;

        const cipherPhase = tNorm * Math.PI * 2;
        const jx = (Math.sin(p * 2.31 + cipherPhase * 2) * .42 + Math.sin(p * 5.19 - cipherPhase * 3) * .16) * .72 * scrambleEnv;
        const jy = (Math.sin(p * 3.71 + cipherPhase * 2) * .43 + Math.sin(p * 1.47 - cipherPhase * 3) * .15) * 1.55 * scrambleEnv;
        const jz = (Math.sin(p * 4.11 + cipherPhase * 2) * .41 + Math.sin(p * 2.53 - cipherPhase * 3) * .17) * 1.35 * scrambleEnv;

        boxes[idx].pos.set(x + jx, yOffset + laneY + jy, laneZ + jz);
        boxes[idx].rot.set(
          scrambleEnv * hash11(p * 3.1) * Math.PI,
          scrambleEnv * hash11(p * 7.7) * Math.PI,
          scrambleEnv * hash11(p * 9.2) * Math.PI
        );

        boxes[idx].scale.set(
          THREE.MathUtils.lerp(0.24, 0.36, scrambleEnv),
          THREE.MathUtils.lerp(0.24, 0.08, scrambleEnv),
          THREE.MathUtils.lerp(0.24, 0.28, scrambleEnv)
        );
        boxes[idx].shade = 0.85 + scrambleEnv * 0.35;
        idx++;
      }

      // Subtle transmission channel bounds
      for (let r = 0; r < 2; r++) {
        if (idx >= POOL_COUNT) break;
        boxes[idx].pos.set(0, yOffset + (r === 0 ? -0.98 : 0.98), 0);
        boxes[idx].scale.set(6.5, 0.025, 0.025);
        boxes[idx].shade = 0.45;
        idx++;
      }
    }

    // SCENE 04: SKY AUTO PIANO — Side-angled 3D keyboard with realistic shallow hinge travel (~4 deg / ~10mm) & solid keybed
    function evalPiano(tNorm, outBuf, outCam) {
      resetBuffer(outBuf);
      const boxes = outBuf.boxes;
      outCam.pos.set(-4.85, 4.15, 7.65);
      outCam.look.set(0.25, -0.35, -0.4);

      let idx = 0;
      const whiteKeyCount = 14;
      const keySpacing = 0.52;
      const totalWidth = whiteKeyCount * keySpacing;
      const startX = -((whiteKeyCount - 1) * keySpacing) * 0.5;

      const sequence = [
        { keyIdx: 2,  hitTime: 0.16, dur: 0.16, len: 1.15 },
        { keyIdx: 4,  hitTime: 0.32, dur: 0.16, len: 1.25 },
        { keyIdx: 7,  hitTime: 0.48, dur: 0.18, len: 1.45 },
        { keyIdx: 9,  hitTime: 0.64, dur: 0.16, len: 1.15 },
        { keyIdx: 11, hitTime: 0.78, dur: 0.18, len: 1.55 }
      ];

      function getKeyPress(kIdx) {
        let press = 0;
        for (const note of sequence) {
          if (note.keyIdx === kIdx) {
            const dt = tNorm - note.hitTime;
            if (dt >= -0.02 && dt <= note.dur + 0.07) {
              // Snappy easeOutQuad attack, smooth damped return
              const rawAtt = Math.max(0, Math.min(1, (dt + 0.02) / 0.035));
              const attack = 1.0 - (1.0 - rawAtt) * (1.0 - rawAtt);
              const release = 1.0 - smoothstep(note.dur, note.dur + 0.07, dt);
              press = Math.max(press, attack * release);
            }
          }
        }
        return press;
      }

      // 0. SOLID PIANO KEYBED CHASSIS & FALLBOARD (Prevents keys from floating or sinking into void)
      // Under-keybed support base
      boxes[idx].pos.set(0, -0.82, 1.08);
      boxes[idx].scale.set(totalWidth + 0.55, 0.16, 2.55);
      boxes[idx].shade = 0.24;
      idx++;

      // Front keyslip lip (frames the front tips of white keys)
      boxes[idx].pos.set(0, -0.73, 2.38);
      boxes[idx].scale.set(totalWidth + 0.55, 0.22, 0.10);
      boxes[idx].shade = 0.48;
      idx++;

      // Back fallboard rail (covers the rear hinge line at z = -0.04)
      boxes[idx].pos.set(0, -0.36, -0.08);
      boxes[idx].scale.set(totalWidth + 0.55, 0.46, 0.22);
      boxes[idx].shade = 0.42;
      idx++;

      // Left & Right wooden cheek blocks
      for (const side of [-1, 1]) {
        boxes[idx].pos.set(side * (totalWidth * 0.5 + 0.18), -0.58, 1.12);
        boxes[idx].scale.set(0.20, 0.48, 2.56);
        boxes[idx].shade = 0.45;
        idx++;
      }

      // 1. WHITE KEYS — Pivoted cleanly at back hinge (z = -0.04) with realistic ~4 deg (0.068 rad) shallow travel
      const whiteLen = 2.38;
      const hingeZ = -0.04;
      const restY = -0.56;
      const maxDipAngle = 0.068; // ~3.9 degrees (~10mm travel at front tip)

      for (let k = 0; k < whiteKeyCount; k++) {
        const press = getKeyPress(k);
        const kx = startX + k * keySpacing;
        const pitchAngle = press * maxDipAngle;
        const halfLen = whiteLen * 0.5;

        // Hinge-pivoted center calculation: back edge stays anchored at (restY, hingeZ)
        const centerZ = hingeZ + Math.cos(pitchAngle) * halfLen;
        const centerY = restY - Math.sin(pitchAngle) * halfLen;

        boxes[idx].pos.set(kx, centerY, centerZ);
        boxes[idx].rot.set(pitchAngle, 0, 0);
        boxes[idx].scale.set(0.46, 0.26, whiteLen);
        // Subtle top-surface shading contrast when pressed so press reads clearly in monochrome
        boxes[idx].shade = 0.96 - press * 0.22;
        idx++;
      }

      // 2. BLACK SHARP/FLAT KEYS (Anchored on keybed, contrasting dark charcoal tone)
      const blackPattern = [0, 1, 3, 4, 5, 7, 8, 10, 11, 12];
      for (const b of blackPattern) {
        if (idx >= POOL_COUNT) break;
        const kx = startX + (b + 0.5) * keySpacing;
        boxes[idx].pos.set(kx, -0.35, 0.62);
        boxes[idx].scale.set(0.28, 0.22, 1.38);
        boxes[idx].shade = 0.30;
        idx++;
      }

      // 3. CRISP STRIKE LINE BAR (Positioned right above the fallboard edge)
      boxes[idx].pos.set(0, -0.11, -0.12);
      boxes[idx].scale.set(totalWidth + 0.4, 0.045, 0.06);
      boxes[idx].shade = 1.25;
      idx++;

      // 4. INCOMING RHYTHM BARS (Gliding along upper guide plane toward strike line)
      const speed = 11.5;
      for (const note of sequence) {
        if (idx >= POOL_COUNT) break;
        const kx = startX + note.keyIdx * keySpacing;
        const frontZ = -0.12 - (note.hitTime - tNorm) * speed;
        const centerZ = frontZ - note.len * 0.5;
        const active = (tNorm >= note.hitTime && tNorm <= note.hitTime + note.dur) ? 1.0 : 0.0;

        boxes[idx].pos.set(kx, -0.05, centerZ);
        boxes[idx].scale.set(0.38, 0.14 + active * 0.06, note.len);
        boxes[idx].shade = 0.95 + active * 0.3;
        idx++;
      }
    }

    // V5 SKYCHECKSCAM: an evidence-correlation desk, not a security logo.
    // Realizable record sheets, relationship strings and a visibly inconsistent match.
    // Data is abstract/synthetic; there are NO accusations, real accounts or fake risk scores.
    function evalCheckScam(tNorm, outBuf, outCam) {
      resetBuffer(outBuf);
      const p=createScenePen(outBuf);
      const {box,ball,beam3,bezierPoint,ribbon}=p;
      const mobile=state.aspectMode==='mobile', X=mobile?.56:1;
      const T=tNorm*Math.PI*2, s=Math.sin(T), phase=.5-.5*Math.cos(T);
      const V=(x,y,z=0)=>[x*X,y,z];
      outCam.pos.set(.68+s*.10,.70+Math.cos(T)*.08,mobile?15.2:11.4);
      outCam.look.set(-.04,.03,.07);
      // Three physical evidence slips, not generic user-profile app cards.
      // Their irregular sizes and depths deliberately break the common 3-card template.
      const records=[
        {x:-2.96,y:.70,z:-.35,w:1.90,h:2.16,shade:.76},
        {x:1.18,y:.56,z:-.64,w:2.19,h:2.70,shade:.92},
        {x:-1.17,y:-1.28,z:.44,w:1.74,h:1.32,shade:.51}
      ];
      records.forEach((r,i)=>{
        const lift=(i===1?.08:.03)*s, x=r.x, y=r.y+lift;
        box(x*X,y,r.z,r.w*X,r.h,.10,.12);
        const l=x-r.w/2, rr=x+r.w/2, top=y+r.h/2, bot=y-r.h/2;
        beam3(V(l,top,r.z+.12),V(rr,top,r.z+.12),.074,r.shade);
        beam3(V(l,bot,r.z+.12),V(rr,bot,r.z+.12),.074,r.shade*.60);
        beam3(V(l,bot,r.z+.12),V(l,top,r.z+.12),.074,r.shade*.60);
        beam3(V(rr,bot,r.z+.12),V(rr,top,r.z+.12),.074,r.shade*.59);
        // Two irregular shapes for profile media: a circular token and three data fields.
        ball((l+.42)*X,top-.36,r.z+.20,.31,.31,.08,.48+i*.12);
        for(let k=0;k<3;k++) {
          box((l+r.w*.70)*X, top-.27-k*.20,r.z+.21,
            Math.max(.27,r.w*(.41-.055*k))*X,.052,.035,(k===1&&i===1)?.99:.42+.10*k);
        }
        // Document lower half: intentionally unequal field lengths, not skeleton loaders.
        for(let k=0;k<(i===2?2:4);k++) {
          const yy=top-(i===2?.82:1.10)-k*.225;
          box((l+.30+r.w*.22)*X, yy,r.z+.20,
            Math.max(.25,(r.w*.73-.21*(k%3)))*X,.035,.023,.20+(k===2?.22:0));
        }
      });
      // A tangible relational link network (same email / linked account / reused record concept).
      // One linked record does NOT assert scam; it asks for investigation.
      const edges=[
        [V(-2.04,.76,.02), V(-1.02,1.40,.72),V(.12,1.50,1.06),V(.17,1.16,-.34)],
        [V(-2.06,.12,.07), V(-.80,-.14,.91),V(.13,.02,.86),V(.11,-.10,-.42)],
        [V(-.52,-1.17,.66),V(-.04,-.93,1.12),V(.12,-.56,.94),V(.23,-.37,-.37)],
      ];
      edges.forEach((edge,i)=>ribbon(...edge,12,.043+(i===1?.023:0),i===1?1.04:.36+i*.12,1));
      // A single mismatch is physically displaced while the other links align.
      // This conveys verification without a magnifier, shield, checkmark, or red warning.
      const d=.50*phase, cy=-.15+d;
      beam3(V(-1.34,cy,.87),V(-.76,cy+.30,.93),.092,1.15);
      beam3(V(-.65,cy+.43,.98),V(-.17,cy+.63,1.02),.036,.24);
      ball(-.68*X,cy+.33,1.0,.12,.12,.12,.89);
      // A slow scanning glint follows the evidence geometry, without scanning a fake UI rectangle.
      const stream=edges[1];
      for(let k=0;k<4;k++) {
        const u=(tNorm+k/4)%1;
        const q=bezierPoint(...stream,u);
        const env=smoothstep(0,.10,u)*(1-smoothstep(.89,1,u));
        const r=.090*Math.max(.01,env);
        ball(q[0],q[1],q[2]+.05,r,r,r,.44+.70*env);
      }
      // Tiny offset underlines behave as alignment marks instead of a danger badge.
      beam3(V(-.62,-2.18,-.19),V(.34,-2.18,-.19),.045,.32);
      beam3(V(.52,-2.18,-.19),V(1.03,-2.18,-.19),.045,.68);
    }

    // V5 BOTS: a legible message-processing workstation.
    // Human-readable without letters: incoming chat streams -> worker -> routed outputs.
    // No robot head, no oversized chat bubble, and no perfect three-branch symmetry.
    function evalBots(tNorm, outBuf, outCam) {
      resetBuffer(outBuf);
      const p=createScenePen(outBuf);
      const {box,ball,beam3,bezierPoint,ribbon}=p;
      const mobile=state.aspectMode==='mobile', X=mobile?.56:1;
      const T=tNorm*Math.PI*2, sw=Math.sin(T), pulse=Math.sin(Math.PI*tNorm)**2;
      const V=(x,y,z=0)=>[x*X,y,z];
      outCam.pos.set(.65+.12*sw,.63+.09*Math.cos(T),mobile?15.4:11.5);
      outCam.look.set(0,0,.02);
      // The input is a tangible terminal feed, not a standalone icon.
      box(-3.01*X,-.10,-.62,1.80*X,3.10,.36,.14);
      beam3(V(-3.98,-1.64,-.20),V(-3.98,1.43,-.20),.105,.74);
      beam3(V(-2.03,-1.64,-.20),V(-2.03,1.43,-.20),.105,.94);
      beam3(V(-3.98,1.43,-.20),V(-2.03,1.43,-.20),.105,.93);
      beam3(V(-3.98,-1.64,-.20),V(-2.03,-1.64,-.20),.105,.69);
      for(let i=0;i<5;i++) {
        const yi=1.01-i*.51, shift=(i%2)*.22;
        box((-3.73+shift)*X,yi,.05,(.99-.16*(i%2))*X,.15,.09,.43+(i===2?.55:0));
        ball((-3.80+shift)*X,yi,.11,.075,.075,.075,i===2?1.14:.48);
      }
      // Central worker is a physically contained, asymmetrical processing stack.
      for(let k=0;k<4;k++) {
        box((-.23+.075*k)*X, .15, -.46+k*.24,1.70*X,2.16,.22,.20+.13*k);
      }
      beam3(V(-1.10,-.87,.48),V(.83,-.87,.48),.13,.99);
      beam3(V(-1.10,1.20,.48),V(.83,1.20,.48),.13,.99);
      beam3(V(-1.10,-.87,.48),V(-1.10,1.20,.48),.12,.87);
      beam3(V(.83,-.87,.48),V(.83,1.20,.48),.12,.74);
      for(let i=0;i<4;i++) {
        box(-.35*X,.82-i*.43,.59,(.90-i*.13)*X,.057,.056,i===1?1.14:.41);
      }
      for(let i=0;i<3;i++) ball(.56*X,.89-i*.45,.70,.080,.080,.08,.62);
      // On the right, three *unequal* operational outputs: a response, an action, an audit entry.
      const targets=[{x:3.09,y:1.10,w:1.63,h:.90,z:-.03},
        {x:3.18,y:-.22,w:1.29,h:.73,z:-.38},
        {x:2.72,y:-1.36,w:2.02,h:.52,z:-.72}];
      targets.forEach((a,i)=>{
        const xl=a.x-a.w/2, xr=a.x+a.w/2,bot=a.y-a.h/2,top=a.y+a.h/2;
        beam3(V(xl,bot,a.z),V(xr,bot,a.z),.086,.49+i*.08);
        beam3(V(xl,top,a.z),V(xr,top,a.z),.086,i===0?.91:.51);
        beam3(V(xl,bot,a.z),V(xl,top,a.z),.086,.52);
        beam3(V(xr,bot,a.z),V(xr,top,a.z),.086,.54);
        box((a.x-.12)*X,a.y+.07,a.z+.12,a.w*.52*X,.064,.05,i===0?1.12:.62);
        box((a.x-.20)*X,a.y-.16,a.z+.12,a.w*.37*X,.044,.045,.37);
      });
      // Curved transmission runs between recognisable objects, rather than BEING the objects.
      const incoming=[V(-2.02,.18,.10),V(-1.64,.45,.69),V(-1.40,-.02,.84),V(-1.05,.10,.62)];
      ribbon(...incoming,9,.068,.78,1);
      const endPts=[[2.25,1.12,-.02],[2.52,-.18,-.37],[1.72,-1.35,-.72]];
      endPts.forEach((e,i)=>{
        const start=V(.84,.22-i*.19,.61),b=V(1.36,1.10-i*.80,.85-i*.18),c=V(1.83,e[1]+.10,.35-i*.31),end=V(...e);
        ribbon(start,b,c,end,10,.060+(i===0?.018:0),i===0?.94:.42+i*.10,1);
        for(let k=0;k<3;k++) {
          const u=(tNorm+k/3+i*.12)%1;
          const q=bezierPoint(start,b,c,end,u);
          const env=smoothstep(0,.11,u)*(1-smoothstep(.87,1,u));
          const r=.085*Math.max(.01,env);
          ball(q[0],q[1],q[2]+.07,r,r,r,.66+.34*env);
        }
      });
      // Quiet clock line: a tiny local activity, not a pulsating halo.
      box(-.34*X,-1.31,.18,1.35*X,.028,.04,.25);
      box((-.97+1.25*pulse)*X,-1.31,.24,.16*X,.05,.06,.90);
    }

    // V5 TOOLS: a compact modular tool rack seen in an exploded technical view.
    // Modules slide into real rails and expose their own interface surfaces.
    // It should look manufactured, not like 4 floating rectangles or magic gears.
    function evalTools(tNorm, outBuf, outCam) {
      resetBuffer(outBuf);
      const p=createScenePen(outBuf);
      const {box,ball,beam3}=p;
      const mobile=state.aspectMode==='mobile', X=mobile?.56:1;
      const T=tNorm*Math.PI*2, travel=Math.sin(Math.PI*tNorm)**2;
      const V=(x,y,z=0)=>[x*X,y,z];
      outCam.pos.set(1.07+Math.sin(T)*.10,.75+Math.cos(T)*.07,mobile?15.1:11.5);
      outCam.look.set(.09,.04,-.06);
      // Single wall-mounted open rack with asymmetric depth rails, roughly 4 x 3.
      box(-.38*X,-1.69,-.74,5.30*X,.14,.56,.22);
      for(const x of [-2.98,2.28]) beam3(V(x,-1.63,-.52),V(x,1.64,-.52),.13,.70);
      beam3(V(-2.98,1.64,-.52),V(2.28,1.64,-.52),.13,.83);
      for(const y of [-1.09,-.01,1.02]) {
        beam3(V(-2.83,y,-.32),V(2.14,y,-.32),.07,.27);
        beam3(V(-2.64,y,-.76),V(1.95,y,-.76),.07,.23);
      }
      // Unequal cartridges have their own mechanical logic: terminal, automation, toolkit.
      const mods=[
        {y:1.07,w:2.10,h:.77,depth:.20,from:-4.25,to:-.68,shade:.93},
        {y:-.06,w:2.66,h:.82,depth:.44,from:4.18,to:-.30,shade:.79},
        {y:-1.10,w:1.78,h:.64,depth:.70,from:-3.93,to:-.82,shade:1.08}
      ];
      mods.forEach((m,i)=>{
        const arrival=quintic(smoothstep(.11+i*.13,.54+i*.11,travel));
        const x=THREE.MathUtils.lerp(m.from,m.to,arrival);
        const z=m.depth+.12*(1-arrival);
        box(x*X,m.y,z,m.w*X,m.h,.18,.22);
        const left=(x-m.w/2),right=(x+m.w/2),top=m.y+m.h/2,bot=m.y-m.h/2;
        beam3(V(left,bot,z+.15),V(right,bot,z+.15),.09,m.shade*.65);
        beam3(V(left,top,z+.15),V(right,top,z+.15),.09,m.shade);
        beam3(V(left,bot,z+.15),V(left,top,z+.15),.07,m.shade*.69);
        beam3(V(right,bot,z+.15),V(right,top,z+.15),.07,m.shade*.68);
        // Cartridge 1: console pattern (prompt lines but NO words).
        if(i===0) {
          for(let k=0;k<3;k++) box((x-.62+k*.13)*X,m.y+.20-k*.19,z+.28,(.77-.12*k)*X,.052,.028,k===0?1.12:.47);
        }
        // Cartridge 2: switches and process stages, not a keyboard of generic icons.
        if(i===1) {
          for(let k=0;k<4;k++) {
            box((x-1.03+k*.62)*X,m.y,z+.28,.37*X,.15,.05,.46+k*.10);
            if(k<3) beam3(V(x-.80+k*.62,m.y,z+.29),V(x-.40+k*.62,m.y,z+.29),.025,.35);
          }
        }
        // Cartridge 3: deliberately different layout with perforated ports.
        if(i===2) {
          for(let k=0;k<4;k++) ball((x-.57+k*.35)*X,m.y,z+.29,.091,.091,.052,k===3?1.15:.55);
        }
        // Physical contacts are visible when the module is not fully seated.
        const contact=1-arrival;
        for(let k=0;k<3;k++) {
          box((x+m.w/2+.08+k*.12)*X,m.y+.18-k*.18,z+.06,.12*X,.052,.05,.31+.40*contact);
        }
      });
      // Readable activation sequence along rack spine, with a slight delayed tail.
      for(let k=0;k<6;k++) {
        const a=.5+.5*Math.cos(T-k*.23), x=(-2.48+k*.79)*X;
        ball(x,-1.85,-.41,.050+.016*a,.050+.016*a,.055,.32+.42*a);
      }
    }

    // V5 FIDT: an authored identity infrastructure diorama.
    // Three physical stations, passing credentials and an explicit trust boundary.
    // Conceptual animation only; never label it a literal internal FIDT implementation.
    function evalFIDT(tNorm, outBuf, outCam) {
      resetBuffer(outBuf);
      const p = createScenePen(outBuf);
      const {box,ball,beam3,bezierPoint,ribbon,pipe}=p;
      const mobile=state.aspectMode==='mobile', X=mobile?.57:1;
      const T=tNorm*Math.PI*2, breath=Math.sin(T), open=Math.sin(Math.PI*tNorm)**2;
      const v=(x,y,z=0)=>[x*X,y,z];
      outCam.pos.set(.86+breath*.12,.72+Math.cos(T)*.06,mobile?15.2:11.4);
      outCam.look.set(.08,0,0);
      // Low, heavy infrastructure base. Physical depth and different silhouette per station.
      box(0,-1.90,-.92,8.1*X,.10,.33,.19);
      box(-3.05*X,-1.68,-.74,1.57*X,.13,.74,.35);
      box(3.03*X,-1.68,-.74,1.70*X,.13,.74,.35);
      // Identity source: three laminated plates offset in depth, resembling a real data module.
      for(let k=0;k<3;k++) {
        const x=(-3.48+k*.20)*X, y=.05+k*.12, z=-.43-k*.35;
        box(x,y,z,.22*X,2.70,.31,.66-k*.10);
        box(x+.62*X,y+1.29,z,1.20*X,.07,.22,.75-k*.11);
        box(x+.62*X,y-1.29,z,1.20*X,.07,.22,.75-k*.11);
        box(x+1.21*X,y,z,.085*X,2.54,.20,.48-k*.08);
        for(let j=0;j<3;j++) box(x+(.60+(j%2)*.09)*X,y+.71-j*.66,z+.18,
          (.63-.10*(j%2))*X,.075,.025,.50+(j===0?.26:0)-k*.06);
      }
      // The trust boundary is an architectural pair of offset portals, not a lock pictogram.
      const gateShift=.11*open;
      for(let k=0;k<2;k++) {
        const z=.12-k*.64, cx=(-.15+k*.27)*X;
        const w=(1.43+gateShift)*X, h=2.92;
        beam3([cx-w/2,-h/2,z],[cx-w/2,h/2,z],.11,k===0?.95:.48);
        beam3([cx+w/2,-h/2,z],[cx+w/2,h/2,z],.11,k===0?.95:.48);
        beam3([cx-w/2,h/2,z],[cx+w/2,h/2,z],.11,k===0?.87:.45);
        beam3([cx-w/2,-h/2,z],[cx+w/2,-h/2,z],.09,k===0?.69:.37);
      }
      // API station on the right. Rack vents provide a more legible object than rings.
      box(3.08*X,-.12,-.44,1.61*X,3.13,.48,.19);
      beam3(v(2.28,1.48,.02),v(3.87,1.48,.02),.10,.97);
      beam3(v(2.28,-1.66,.02),v(3.87,-1.66,.02),.10,.80);
      beam3(v(2.28,-1.65,.02),v(2.28,1.48,.02),.10,.94);
      beam3(v(3.87,-1.65,.02),v(3.87,1.48,.02),.10,.70);
      for(let i=0;i<5;i++) {
        const y=1.02-i*.54;
        box(3.02*X,y,.035,1.05*X,.058,.045,i===1?.98:.32+i*.07);
        if(i<3) ball(2.37*X,y,.095,.075,.075,.075,.70);
      }
      // Distinct route of an authenticated request. Signal is a traveling bead, not an icon.
      const path=[v(-2.65,-.19,.42),v(-1.67,.30,.95),v(-.52,-.37,.87),v(.24,-.20,.71)];
      const path2=[v(.24,-.20,.71),v(1.24,-.02,.85),v(1.92,.20,.54),v(2.29,.15,.15)];
      ribbon(...path,11,.075,.53,1);
      ribbon(...path2,12,.088,1.13,1);
      for(let i=0;i<6;i++) {
        const u=(tNorm+i/6)%1;
        const q=u<.50?bezierPoint(...path,u*2):bezierPoint(...path2,(u-.5)*2);
        const vis=smoothstep(0,.10,u)*(1-smoothstep(.89,1,u));
        const r=(i===0?.17:.075)*Math.max(.01,vis);
        ball(q[0],q[1],q[2]+.12,r,r,r,i===0?1.20:.67);
      }
      // Secondary route terminates at the boundary instead of pretending every request passes.
      const reject=[v(-2.58,-.94,-.56),v(-1.54,-1.07,-.41),v(-.54,-1.04,-.35),v(-.39,-.78,-.33)];
      ribbon(...reject,9,.045,.26,1);
      ball(-.39*X,-.78,-.32,.095,.095,.095,.70+.30*open);
    }

    // SCENE 09: OUTRO SHIELD (KẾT) — Converging paths weave faceted 3D shield, hold beat, then morph back to Hero
    function evalOutroShield(tNorm, outBuf, outCam) {
      resetBuffer(outBuf);
      const boxes = outBuf.boxes;
      const formProgress = quintic(smoothstep(0.0, 0.28, tNorm));
      const holdFadeOut = 1.0 - quintic(smoothstep(0.68, 0.86, tNorm));
      const returnToHero = quintic(smoothstep(0.68, 1.0, tNorm));

      outCam.pos.set(0, 0.25, 10.4);
      outCam.look.set(0, 0, 0);

      // Converging perimeter trace beams during entry (0.0 -> 0.30)
      const traceAlpha = (1.0 - smoothstep(0.24, 0.42, tNorm)) * (1.0 - returnToHero);
      let idx = 0;
      const rows = 14;
      for (let r = 0; r < rows; r++) {
        if (idx + 1 >= POOL_COUNT) break;
        const v = r / (rows - 1);
        const y = THREE.MathUtils.lerp(1.78, -1.88, v);
        const halfW = v < 0.42
          ? THREE.MathUtils.lerp(1.68, 1.56, v / 0.42)
          : Math.max(0.12, 1.56 * (1.0 - Math.pow((v - 0.42) / 0.58, 1.28)));
        const inflowOffset = (1.0 - formProgress) * 3.4;

        boxes[idx].pos.set(-halfW - inflowOffset, y, 0.1);
        boxes[idx].scale.set(0.22 * traceAlpha, 0.18 * traceAlpha, 0.18 * traceAlpha);
        boxes[idx].shade = 1.15;
        idx++;

        boxes[idx].pos.set(halfW + inflowOffset, y, 0.1);
        boxes[idx].scale.set(0.22 * traceAlpha, 0.18 * traceAlpha, 0.18 * traceAlpha);
        boxes[idx].shade = 1.15;
        idx++;
      }

      // Main 3D Heraldic Shield holding crisp silhouette before morphing back to Hero
      const shieldScale = 1.72 * formProgress * holdFadeOut;
      if (shieldScale > 0.01) {
        outroShieldGroup.visible = true;
        outroShieldGroup.scale.set(shieldScale, shieldScale, shieldScale);
        outroShieldGroup.position.set(0, 0.04, 0.12);
        outroShieldGroup.rotation.set(0, Math.sin(tNorm * Math.PI) * 0.12, 0);
      }

      if (returnToHero > 0.001) {
        evalHero(0.0, bufB, camStateB);
        spatialMorphBuffers(outBuf, bufB, '09_outro_shield->01_hero', returnToHero);
        outCam.pos.lerp(camStateB.pos, returnToHero);
        outCam.look.lerp(camStateB.look, returnToHero);
      }
    }

    const EVALUATORS = {
      '01_hero':         evalHero,
      '02_fidt_auth':    evalFIDT,
      '03_sky_sheet':    evalSkySheet,
      '04_e2ee':         evalE2EE,
      '05_piano':        evalPiano,
      '06_skycheckscam': evalCheckScam,
      '07_bots':         evalBots,
      '08_tools':        evalTools,
      '09_outro_shield': evalOutroShield
    };

    // =========================================================================
    // 5. SEAMLESS INTER-SCENE TRANSITION ENGINE
    // =========================================================================
    function blendArray(arrA, arrB, blend) {
      for (let k = 0; k < arrA.length; k++) {
        arrA[k].pos.lerp(arrB[k].pos, blend);
        arrA[k].rot.x = THREE.MathUtils.lerp(arrA[k].rot.x, arrB[k].rot.x, blend);
        arrA[k].rot.y = THREE.MathUtils.lerp(arrA[k].rot.y, arrB[k].rot.y, blend);
        arrA[k].rot.z = THREE.MathUtils.lerp(arrA[k].rot.z, arrB[k].rot.z, blend);
        arrA[k].scale.lerp(arrB[k].scale, blend);
        arrA[k].shade = THREE.MathUtils.lerp(arrA[k].shade, arrB[k].shade, blend);
      }
    }

    function blendBuffers(bufTarget, bufNext, blend) {
      blendArray(bufTarget.boxes, bufNext.boxes, blend);
      blendArray(bufTarget.heads, bufNext.heads, blend);
      blendArray(bufTarget.stems, bufNext.stems, blend);
    }

    function syncInstancedPool(targetMesh, dataArr) {
      for (let i = 0; i < dataArr.length; i++) {
        const item = dataArr[i];
        dummyObj.position.copy(item.pos);
        dummyObj.rotation.copy(item.rot);
        dummyObj.scale.copy(item.scale);
        dummyObj.updateMatrix();
        targetMesh.setMatrixAt(i, dummyObj.matrix);

        const s = Math.max(0.15, Math.min(1.3, item.shade));
        tempColor.setRGB(s, s, s);
        targetMesh.setColorAt(i, tempColor);
      }
      targetMesh.instanceMatrix.needsUpdate = true;
      if (targetMesh.instanceColor) targetMesh.instanceColor.needsUpdate = true;
    }

    function applyBufferToInstances(buf, camState) {
      camera.position.copy(camState.pos);
      camera.lookAt(camState.look);

      syncInstancedPool(instancedMesh, buf.boxes);
      syncInstancedPool(noteHeadMesh, buf.heads);
      syncInstancedPool(noteStemMesh, buf.stems);
    }

    const spatialMorphCache = new Map();
    function activeShape(obj) { return obj.scale.lengthSq() > .003; }
    function buildMorphPlan(source, target) {
      const from=source.map((o,i)=>({o,i})).filter(q=>activeShape(q.o));
      const to=target.map((o,i)=>({o,i})).filter(q=>activeShape(q.o));
      const unused=new Set(to.map(q=>q.i));
      const usedFrom=new Set();
      const pairs=[];
      const cost=(a,b)=> a.pos.distanceToSquared(b.pos) + .1*a.scale.distanceToSquared(b.scale);
      for (const src of from) {
        let best=-1, bestCost=Infinity;
        for (const ti of unused) {
          const c=cost(src.o,target[ti]);
          if (c<bestCost) { best=ti; bestCost=c; }
        }
        if (best>=0) unused.delete(best);
        usedFrom.add(src.i);
        pairs.push({from:src.i,to:best,spawn:-1});
      }
      const freeSlots=[];
      for(let i=0;i<source.length;i++) if(!usedFrom.has(i)) freeSlots.push(i);
      for(const ti of unused) {
        const slot=freeSlots.shift();
        if (slot===undefined) break;
        let nearest=-1,bestCost=Infinity;
        for(const src of from) {
          const c=cost(src.o,target[ti]);
          if(c<bestCost) {nearest=src.i;bestCost=c;}
        }
        pairs.push({from:slot,to:ti,spawn:nearest});
      }
      return pairs;
    }
    function lerpAngle(a,b,t) {
      let d=((b-a+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI;
      return a+d*t;
    }
    // Reused float snapshots remove hundreds of temporary Vec3/Euler allocations per frame.
    const morphSourceSnapshots=new WeakMap();
    function spatialMorphArray(source,target,plan,t) {
      let origins=morphSourceSnapshots.get(source);
      if(!origins){ origins=new Float32Array(source.length*7); morphSourceSnapshots.set(source,origins); }
      for(let i=0;i<source.length;i++){
        const o=source[i],j=i*7;
        origins[j]=o.pos.x;origins[j+1]=o.pos.y;origins[j+2]=o.pos.z;
        origins[j+3]=o.rot.x;origins[j+4]=o.rot.y;origins[j+5]=o.rot.z;
        origins[j+6]=o.shade;
      }
      for(const pair of plan) {
        const o=source[pair.from];
        if(pair.spawn>=0) {
          const j=pair.spawn*7;
          o.pos.set(origins[j],origins[j+1],origins[j+2]);
          o.rot.set(origins[j+3],origins[j+4],origins[j+5], 'XYZ');
          o.scale.set(.0001,.0001,.0001);
          o.shade=origins[j+6];
        }
        if(pair.to<0) {
          o.scale.multiplyScalar(1-t);
          continue;
        }
        const b=target[pair.to];
        o.pos.lerp(b.pos,t);
        // A shared S-shaped transition gives particles a continuous handoff arc.
        // Angle shifts are deterministic, so a scrubbed/exported frame is repeatable.
        const bridge=Math.sin(Math.PI*t);
        const offset=Math.sin(pair.from*2.39996)*.17;
        o.pos.y += bridge*(.30 + offset);
        o.pos.z += bridge*(.40*Math.cos(pair.from*1.7304));
        o.rot.set(lerpAngle(o.rot.x,b.rot.x,t),lerpAngle(o.rot.y,b.rot.y,t),lerpAngle(o.rot.z,b.rot.z,t));
        o.scale.lerp(b.scale,t);
        o.shade=THREE.MathUtils.lerp(o.shade,b.shade,t);
      }
    }
    function spatialMorphBuffers(source,target,sceneKey,blend) {
      let plan=spatialMorphCache.get(sceneKey);
      if(!plan) {
        plan={boxes:buildMorphPlan(source.boxes,target.boxes),
              heads:buildMorphPlan(source.heads,target.heads),
              stems:buildMorphPlan(source.stems,target.stems)};
        spatialMorphCache.set(sceneKey,plan);
      }
      spatialMorphArray(source.boxes,target.boxes,plan.boxes,blend);
      spatialMorphArray(source.heads,target.heads,plan.heads,blend);
      spatialMorphArray(source.stems,target.stems,plan.stems,blend);
    }


    renderer.setSize(1920,1080,false);
    const pixels = new Uint8Array(1920*1080*4);
    let sceneIndex=0,phase=0,disposed=false;
    const lost=e=>{e.preventDefault();onLost();};
    canvas.addEventListener('webglcontextlost',lost);
    function render(index,norm) {
      if(disposed)return;
      sceneIndex=index;phase=norm;
      outroShieldGroup.visible=false;
      EVALUATORS[SCENES[index].id](norm,bufA,camStateA);
      applyBufferToInstances(bufA,camStateA);
      renderer.setRenderTarget(renderTarget);
      renderer.clear();renderer.render(scene3D,camera);
      renderer.setRenderTarget(null);
      // Full-strength source ASCII: no transition dimming or image crossfade.
      dotMatrixMaterial.uniforms.uBaseOpacity.value=1;
      renderer.render(quadScene,orthoCamera);
      return canvas;
    }
    function sample(index,norm) {
      render(index,norm);
      renderer.readRenderTargetPixels(renderTarget,0,0,1920,1080,pixels);
      const texel=(x,y)=>{x=Math.max(0,Math.min(1919,x));y=Math.max(0,Math.min(1079,y));const k=(y*1920+x)*4;return (pixels[k]*.299+pixels[k+1]*.587+pixels[k+2]*.114)/255;};
      // Match the source render target's bilinear sampler, including half texels.
      const lum=(x,y)=>{const x0=Math.floor(x),y0=Math.floor(y),fx=x-x0,fy=y-y0;return (texel(x0,y0)*(1-fx)+texel(x0+1,y0)*fx)*(1-fy)+(texel(x0,y0+1)*(1-fx)+texel(x0+1,y0+1)*fx)*fy;};
      const points=[];const pitch=window.innerWidth>700?4.8:6.5,delta=pitch*.65;
      for(let y=pitch/2;y<1080;y+=pitch)for(let x=pitch/2;x<1920;x+=pitch){
        const l=lum(x-.5,y-.5),gx=lum(x+delta-.5,y-.5)-lum(x-delta-.5,y-.5),gy=lum(x-.5,y+delta-.5)-lum(x-.5,y-delta-.5);
        const edge=Math.hypot(gx,gy)*(2.5*.85);
        if(l<.025&&edge<.06)continue;
        const tone=Math.min(1,Math.pow(l,.86)*1.25+edge*.45);
        points.push(x/1920*2-1,y/1080*2-1,0,tone);
      }
      if(!points.length)throw Error('Empty V7 surface: '+SCENES[index].id);
      return new Float32Array(points);
    }
    function dispose(){
      if(disposed)return;disposed=true;canvas.removeEventListener('webglcontextlost',lost);
      const geometries=new Set(),materials=new Set();
      for(const scene of [scene3D,quadScene])scene.traverse(o=>{if(o.geometry)geometries.add(o.geometry);if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>materials.add(m));if(o.isInstancedMesh)o.dispose();});
      geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());renderTarget.dispose();renderer.dispose();renderer.forceContextLoss();
    }
    return {render,sample,dispose,pointer:(x,y)=>dotMatrixMaterial.uniforms.uPointer.value.set(x,y),lose:()=>renderer.forceContextLoss(),
      audit:()=>({sceneId:SCENES[sceneIndex].id,phase,engine:'live-v7-evaluators',shieldVisible:outroShieldGroup.visible,
        matrices:Array.from(instancedMesh.instanceMatrix.array.slice(0,48)),calls:renderer.info.render.calls})};
}
