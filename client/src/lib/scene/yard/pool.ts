// The howz: a tiled turquoise pool with rippling water, a fountain, a floating watermelon and
// fish. Pots of geraniums stand around it and along the porch.
import * as T from 'three';
import { box, ball, lathe, mat, tex } from '../kit';
import { PD, PH, PW, PZ, type YardContext } from './context';

const WATER_VERTEX =
  'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const WATER_FRAGMENT =
  'varying vec2 v;uniform float t;void main(){vec2 p=v*vec2(3.4,2.);vec2 q=p+.035*vec2(sin(p.y*9.+t*1.3),cos(p.x*8.+t*1.1));vec2 g=abs(fract(q*5.)-.5);float l=smoothstep(.46,.5,max(g.x,g.y));float w=sin(p.x*7.+t*1.2+sin(p.y*6.-t))*sin(p.y*9.-t*.9+sin(p.x*5.+t*.7));float d=length((p-vec2(1.7,1.))*vec2(1.,1.1));float rp=sin(d*26.-t*5.)*exp(-d*2.2);vec3 c=mix(vec3(.03,.42,.5),vec3(.16,.72,.74),.5+.4*w+.2*v.y);c=mix(c,vec3(.5,.88,.86),l*.28);c+=smoothstep(.72,1.,w)*.35+rp*.16;gl_FragColor=vec4(c,1.);}';

/** Drops of the fountain's jet. */
const JET = 90;

export function pool(
  { sc, add, grp, m }: YardContext,
  pot: (x: number, y: number, z: number, q: number) => void,
) {
  const tile = tex(
    128,
    128,
    (c) => {
      c.fillStyle = '#fff3d4';
      c.fillRect(0, 0, 128, 128);
      c.fillStyle = '#14808a';
      c.fillRect(3, 3, 122, 122);
      c.save();
      c.translate(64, 64);
      c.fillStyle = '#1b3f8c';
      for (let q = 0; q < 2; q++) {
        c.rotate(Math.PI / 4);
        c.fillRect(-34, -34, 68, 68);
      }
      c.fillStyle = '#f0c24e';
      c.fillRect(-13, -13, 26, 26);
      c.restore();
    },
    10,
    1,
  );
  const tm = mat(0xffffff, { map: tile, roughness: 0.35 });
  for (const s of [-1, 1]) {
    add(box(PW * 2 + 0.5, 0.34, 0.25), tm, 0, 0.17, PZ + s * (PD + 0.125));
    add(box(PW * 2 + 0.6, 0.07, 0.34), m.stoneM, 0, 0.37, PZ + s * (PD + 0.13));
    add(box(0.25, 0.34, PD * 2), tm, s * (PW + 0.125), 0.17, PZ);
    add(box(0.34, 0.07, PD * 2), m.stoneM, s * (PW + 0.13), 0.37, PZ);
  }

  const time = { value: 0 };
  const wm = new T.ShaderMaterial({
    uniforms: { t: time },
    vertexShader: WATER_VERTEX,
    fragmentShader: WATER_FRAGMENT,
  });
  const water = add(new T.PlaneGeometry(PW * 2, PD * 2), wm, 0, 0.27, PZ, true);
  water.rotation.x = -Math.PI / 2;

  // The fountain basin and its jet of drops.
  add(
    lathe([
      [0, 0],
      [0.12, 0],
      [0.1, 0.12],
      [0.07, 0.3],
      [0.28, 0.38],
      [0.3, 0.43],
      [0.24, 0.42],
      [0, 0.4],
    ]),
    m.stoneM,
    0,
    0.22,
    PZ,
  );
  const jp = new Float32Array(JET * 3);
  const jg = new T.BufferGeometry();
  jg.setAttribute('position', new T.BufferAttribute(jp, 3));
  const jet = new T.Points(
    jg,
    new T.PointsMaterial({
      color: 0xf4ffff,
      size: 0.05,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    }),
  );
  jet.frustumCulled = false;
  sc.add(jet);

  const melon = add(
    ball(0.2),
    mat(0xffffff, {
      roughness: 0.4,
      map: tex(128, 32, (c) => {
        c.fillStyle = '#2f6a35';
        c.fillRect(0, 0, 128, 32);
        c.fillStyle = '#8fbf5a';
        for (let q = 0; q < 8; q++) c.fillRect(q * 16, 0, 5, 32);
      }),
    }),
    1.05,
    0.31,
    PZ + 0.45,
  );

  const fish: T.Group[] = [];
  for (let i = 0; i < 6; i++) {
    const f = grp(0, 0.285, PZ);
    const fb = add(ball(0.07, 12), mat(i % 3 ? 0xe8502a : 0xf7a52c), 0, 0, 0, true, f);
    fb.scale.set(0.6, 0.25, 1.5);
    const fa = add(new T.ConeGeometry(0.05, 0.1, 6), mat(0xf27a3c), 0, 0, -0.13, true, f);
    fa.rotation.x = Math.PI / 2;
    fish.push(f);
  }

  for (const q of [
    [-2.85, PZ - 1.7],
    [2.85, PZ - 1.7],
  ] as const)
    pot(q[0], 0, q[1], 1.15);
  for (const x of [-3.2, -0.95, 0.95, 3.2]) pot(x, PH + 0.04, -4.2, 0.8);

  return {
    /** What `live` moves. The water and the jet are drawn by their own materials. */
    moving: [melon, ...fish, water, jet],
    /** The water ripples, the melon bobs, the fish swim and the fountain sprays. */
    live(t: number) {
      time.value = t;
      melon.position.y = 0.31 + Math.sin(t * 1.4) * 0.015;
      melon.rotation.z = t * 0.1;
      fish.forEach((f, n) => {
        const a = t * (0.35 + n * 0.05) + n * 1.1;
        f.position.x = Math.cos(a) * (0.75 + n * 0.1);
        f.position.z = PZ + Math.sin(a * 1.3 + n) * 0.62;
        f.rotation.y = Math.atan2(-Math.sin(a), Math.cos(a * 1.3 + n) * 0.9);
      });
      for (let n = 0; n < JET; n++) {
        const u = (t * 0.75 + n / JET) % 1;
        const a = n * 2.4;
        const v = 0.1 + (n % 7) * 0.02;
        jp[n * 3] = Math.cos(a) * v * u * 1.6;
        jp[n * 3 + 1] = 0.62 + 2.3 * u - 2.7 * u * u;
        jp[n * 3 + 2] = PZ + Math.sin(a) * v * u * 1.6;
      }
      jg.getAttribute('position').needsUpdate = true;
    },
  };
}
