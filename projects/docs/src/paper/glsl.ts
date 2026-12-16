import { BATCH, COARSE, FLOC, INK, LEAN, LIGHT, LONG, PER, PRINT, SIZE, SOAK, TONE } from './const'
import light from './light.json'

const num = (v: number) => v.toFixed(5)

const row = (list: number[]) => 'float[8](' + list.map(num).join(', ') + ')'

export const RAIN = `precision highp float;
precision highp int;
in float position;
uniform float uBatch;
uniform float uTop;
out vec4 vMass;
uint stir(uint x) {
        x ^= x >> 16;
        x *= 0x7feb352dU;
        x ^= x >> 15;
        x *= 0x846ca68bU;
        x ^= x >> 16;
        return x;
}
float rnd(uint n) {
        return float(stir(n)) / 4294967296.0;
}
float knot(vec2 cell, float wrap) {
        vec2 c = mod(cell, wrap);
        return rnd(uint(c.x) * 7919u + uint(c.y) * 104729u + uint(wrap) * 31u);
}
float cloud(vec2 p, float wrap) {
        vec2 i = floor(p * wrap);
        vec2 f = fract(p * wrap);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(knot(i, wrap), knot(i + vec2(1.0, 0.0), wrap), f.x), mix(knot(i + vec2(0.0, 1.0), wrap), knot(i + vec2(1.0, 1.0), wrap), f.x), f.y);
}
void main() {
        uint id = uint(position);
        uint fiber = uint(uBatch) * ${BATCH}u + id / 8u;
        uint part = id % 8u;
        uint copy = part / 2u;
        vec2 start = vec2(rnd(fiber * 5u), rnd(fiber * 5u + 1u));
        float bell = rnd(fiber * 5u + 2u) + rnd(fiber * 5u + 3u) + rnd(fiber * 5u + 4u) - 1.5;
        float angle = bell * 3.14159265 * ${num(1 - LEAN)};
        vec2 dir = vec2(cos(angle), sin(angle));
        float coarse = step(rnd(fiber * 7u + 17u), ${num(COARSE.odds)});
        float len = mix(${num(LONG[0])}, ${num(LONG[1])}, rnd(fiber * 7u + 11u)) * mix(1.0, ${num(COARSE.long)}, coarse) / ${num(SIZE)};
        vec2 shift = vec2(float(copy % 2u), float(copy / 2u)) * -sign(dir);
        vec2 at = start + dir * len * float(part % 2u) + shift;
        float floc = 1.0 + ${num(FLOC)} * ((cloud(start, 60.0) + cloud(start + 0.37, 158.0) * 0.6 + cloud(start + 0.11, 23.0) * 0.8) / 2.4 - 0.5) * 2.0;
        float weight = floc * (0.6 + 0.8 * rnd(fiber * 7u + 13u)) / (${num(PER)} * max(abs(dir.x), abs(dir.y)));
        vMass = vec4(1.0, cos(2.0 * angle), sin(2.0 * angle), uTop + coarse * ${num(COARSE.lift)}) * weight;
        gl_Position = vec4(at * 2.0 - 1.0, 0.0, 1.0);
}`

export const DROP = `precision highp float;
in vec4 vMass;
out vec4 outColor;
void main() {
        outColor = vMass;
}`

export const FLAT = `precision highp float;
in vec3 position;
in vec2 uv;
out vec2 vUv;
void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
}`

export const VIEW = `precision highp float;
uniform sampler2D uSheet;
uniform sampler2D uPage;
uniform sampler2D uInk;
uniform float uSlip;
uniform vec2 uView;
uniform vec3 uLamp;
uniform float uDrift;
uniform float uScroll;
uniform float uScale;
uniform float uDone;
uniform float uInlay;
in vec2 vUv;
out vec4 outColor;
const vec2 RING[8] = vec2[8](vec2(1.0, 0.0), vec2(0.7, 0.7), vec2(0.0, 1.0), vec2(-0.7, 0.7), vec2(-1.0, 0.0), vec2(-0.7, -0.7), vec2(0.0, -1.0), vec2(0.7, -0.7));
const float TILT[8] = ${row(light.tilt.map((v) => (v * Math.PI) / 180))};
const float GAIN[8] = ${row(light.gain)};
float high(vec2 at) {
        vec4 s = texture(uSheet, at);
        return s.r + ${num(LIGHT.top)} * s.a;
}
float glow(float tilt) {
        float got = GAIN[0];
        for (int i = 0; i < 7; i++) if (tilt > TILT[i]) got = mix(GAIN[i], GAIN[i + 1], clamp((tilt - TILT[i]) / (TILT[i + 1] - TILT[i]), 0.0, 1.0));
        return got;
}
void main() {
        vec2 spot = vec2(vUv.x, 1.0 - vUv.y) * uView;
        vec2 p = spot + vec2(0.0, uScroll);
        vec2 at = p * uScale / ${num(SIZE)};
        float gain = 1.0 / max(uDone, 0.01);
        float ready = smoothstep(0.0, 0.3, uDone);
        vec4 sheet = texture(uSheet, at) * gain;
        float mass = clamp(sheet.r - 1.0, -1.0, 2.0) * ready;
        float top = sheet.a * ready;
        vec2 rough = vec2(0.0);
        for (int i = 0; i < 8; i += 2) rough += RING[i] * high(at + RING[i] * ${num(LIGHT.soft)} / ${num(SIZE)});
        rough *= gain * ready / ${num(2 * LIGHT.soft)};
        float near = floor((p.y - 0.5 * uView.y - uDrift) / uLamp.y + 0.5);
        float lux = 0.0;
        float relief = 0.0;
        vec3 l = vec3(0.0);
        for (int i = -1; i <= 1; i++) {
                vec3 ray = vec3(uLamp.x - p.x, 0.5 * uView.y + uDrift + (near + float(i)) * uLamp.y - p.y, uLamp.z);
                float reach = length(ray.xy);
                float tilt = atan(uLamp.z, reach);
                float e = sin(tilt) / dot(ray, ray);
                lux += e;
                relief -= e * glow(tilt) * dot(rough, ray.xy / max(reach, 1.0));
                l += e * normalize(ray);
        }
        l = normalize(l);
        float fall = 1.0 + ${num(LIGHT.cast)} * clamp(relief / lux, -0.6, 0.6);
        vec3 n = normalize(vec3(-rough * ${num(LIGHT.bump)}, 1.0));
        float ndh = max(dot(n, normalize(l + vec3(0.0, 0.0, 1.0))), 0.0);
        float spec = pow(ndh, ${num(light.power)}) * ${num(LIGHT.sheen)} * (1.0 + ${num(LIGHT.spark)} * min(1.0, top * 8.0));
        vec3 lit = vec3(${TONE.map(num).join(', ')}) * (1.0 + ${num(LIGHT.form)} * mass) * (1.0 - ${num(LIGHT.shive)} * clamp(top * 3.0 - 0.6, 0.0, 1.0)) * fall;
        vec4 page = texture(uPage, vUv);
        vec3 blur = vec3(0.0);
        for (int i = 0; i < 8; i += 2) blur += texture(uPage, vUv + RING[i] * ${num(SOAK.halo)} / (uView * uScale)).rgb / 4.0;
        float wet = (1.0 - page.a) * uInlay;
        float lay = clamp(1.0 + ${num(PRINT.lay)} * (0.6 * mass + ${num(PRINT.top)} * (top - 0.09)), 0.35, 1.7) * mix(${num(PRINT.pit)}, 1.0, smoothstep(-0.5, -0.22, mass));
        vec3 ink = 1.0 - min((1.0 - sqrt(page.rgb * (0.25 * blur + 0.75 * page.rgb))) * lay, 1.0) * ${num(1 - PRINT.floor)};
        ink = mix(vec3(1.0), ink, uInlay);
        vec2 base = vUv - vec2(0.0, uSlip);
        vec2 cell = ${num(INK.cell * 0.5)} / uView;
        vec3 pa = texture(uInk, base + cell).rgb;
        vec3 pb = texture(uInk, base + cell * vec2(-1.0, 1.0)).rgb;
        vec3 pc = texture(uInk, base + cell * vec2(1.0, -1.0)).rgb;
        vec3 pd = texture(uInk, base - cell).rgb;
        vec3 pool = (pa + pb + pc + pd) * 0.25;
        float film = clamp(pool.r * 1.5, 0.0, 1.0);
        float tooth = clamp(1.0 + ${num(INK.tooth)} * (mass + 6.0 * (top - 0.09)), 0.0, 3.0);
        float load = pool.g + pool.b;
        float dye = 1.0 - exp(-${num(INK.dense)} * max(load * mix(tooth, 1.0, smoothstep(0.2, 0.9, load)) - ${num(INK.skip)}, 0.0));
        vec3 col = lit * ink * (1.0 - 0.05 * wet) + spec * (1.0 + ${num(PRINT.gloss)} * (1.0 - ink) + 3.0 * wet);
        col = mix(col, vec3(0.1, 0.1, 0.11) * fall * (1.0 - 0.3 * film), dye) * (1.0 - 0.08 * film * (1.0 - dye));
        vec2 lean = vec2(pa.r + pc.r - pb.r - pd.r, pa.r + pb.r - pc.r - pd.r);
        float shine = pow(max(dot(normalize(vec3(-lean.x * 2.0, lean.y * 2.0, 1.0)), normalize(l + vec3(0.0, 0.0, 1.0))), 0.0), 14.0);
        outColor = vec4(col + (1.0 - col) * shine * film * 0.16, 1.0);
}`

export const SPOT = `precision highp float;
in vec3 position;
in vec2 uv;
uniform vec4 uRect;
out vec2 vUv;
out vec2 vAt;
void main() {
        vUv = uv;
        vAt = uRect.xy + uv * uRect.zw;
        gl_Position = vec4(vAt * 2.0 - 1.0, 0.0, 1.0);
}`

export const PART = `precision highp float;
uniform sampler2D uCur;
uniform sampler2D uOld;
uniform sampler2D uSheet;
uniform vec2 uView;
uniform vec2 uTexel;
uniform float uScroll;
uniform float uScale;
uniform float uDone;
uniform float uAge;
uniform float uFront;
uniform vec2 uCrop;
uniform vec4 uBox;
in vec2 vUv;
in vec2 vAt;
out vec4 outColor;
const vec2 RING[8] = vec2[8](vec2(1.0, 0.0), vec2(0.7, 0.7), vec2(0.0, 1.0), vec2(-0.7, 0.7), vec2(-1.0, 0.0), vec2(-0.7, -0.7), vec2(0.0, -1.0), vec2(0.7, -0.7));
vec3 tone(sampler2D from, vec2 at) {
        vec4 t = texture(from, at);
        return t.rgb * t.a + (1.0 - t.a);
}
vec3 past(vec2 at) {
        return tone(uOld, uBox.xy + at * uBox.zw);
}
float change(vec2 at) {
        return clamp(length(tone(uCur, at) - past(at)) * 3.0, 0.0, 1.0);
}
void main() {
        vec2 at = vec2(vAt.x * uView.x, (1.0 - vAt.y) * uView.y + uScroll) * uScale / ${num(SIZE)};
        vec4 sheet = texture(uSheet, at) / max(uDone, 0.01);
        float mass = clamp(sheet.r - 1.0, -1.0, 2.0) * smoothstep(0.0, 0.3, uDone);
        vec2 from = vec2(vUv.x, 1.0 - vUv.y) * uCrop;
        float cloud = clamp(texture(uSheet, at * 0.07).r / max(uDone, 0.01) - 0.5, 0.0, 1.0);
        float reachAt = 0.62 * (0.55 * vUv.x + 0.45 * (1.0 - vUv.y)) + 0.38 * cloud;
        float soak = uAge * 1.25 - 0.25 * clamp(0.5 - mass * 1.5, 0.0, 1.0);
        float age = mix(soak, (uAge * (1.0 + ${num(SOAK.edge)}) - reachAt) / ${num(SOAK.edge)}, uFront);
        float reach = ${num(SOAK.grow)} * (1.0 - smoothstep(0.0, 0.7, age));
        float grown = change(from);
        float damp = 0.0;
        for (int i = 0; i < 8; i++) {
                grown = min(grown, change(from + RING[i] * reach * uTexel));
                damp += change(from + RING[i] * (2.0 + ${num(SOAK.damp)} * clamp(age, 0.0, 1.0)) * uTexel) / 8.0;
        }
        float take = max(grown * smoothstep(0.0, 0.5, age), smoothstep(0.85, 1.0, age)) * smoothstep(0.0, 0.25, age * 1.3 + 0.7 * clamp(mass, -0.5, 0.5) - 0.2);
        float wet = max(damp, grown) * smoothstep(0.0, 0.15, age) * (1.0 - smoothstep(0.6, 1.2, age));
        outColor = vec4(mix(past(from), tone(uCur, from), take), 1.0 - wet);
}`

export const FLOW = `precision highp float;
uniform sampler2D uState;
uniform sampler2D uSheet;
uniform sampler2D uStamp;
uniform vec2 uGrid;
uniform vec2 uView;
uniform float uBase;
uniform float uScale;
uniform float uDone;
uniform float uShift;
uniform float uUse;
in vec2 vUv;
out vec4 outColor;
vec3 pool(ivec2 q) {
        ivec2 from = q - ivec2(0, int(uShift));
        bool isIn = from.x >= 0 && from.y >= 0 && from.x < int(uGrid.x) && from.y < int(uGrid.y);
        return isIn ? texelFetch(uState, from, 0).rgb : vec3(0.0);
}
vec3 fiber(ivec2 q) {
        vec2 spot = vec2((float(q.x) + 0.5) / uGrid.x, 1.0 - (float(q.y) + 0.5) / uGrid.y) * uView + vec2(0.0, uBase);
        vec4 s = texture(uSheet, spot * uScale / ${num(SIZE)}) / max(uDone, 0.01);
        return vec3(clamp(0.5 + (s.r - 1.0) * 1.5, 0.05, 1.0), s.g / max(s.r, 0.05), -s.b / max(s.r, 0.05));
}
vec2 flow(ivec2 q, ivec2 d, float ca, float sa, float wt, vec3 sc, vec3 fc) {
        vec3 sn = pool(q + d);
        vec3 fn = fiber(q + d);
        float gin = (sc.r > ${num(INK.damp)} || sn.r > mix(${num(INK.gate[0])}, ${num(INK.gate[1])}, fc.r)) ? 1.0 : 0.0;
        float gout = (sn.r > ${num(INK.damp)} || sc.r > mix(${num(INK.gate[0])}, ${num(INK.gate[1])}, fn.r)) ? 1.0 : 0.0;
        float fin = ${num(INK.flow)} * fc.r * (1.0 + ${num(INK.along)} * (ca * fc.g + sa * fc.b)) * wt * mix(${num(INK.slow)}, 1.0, clamp(sn.r, 0.0, 1.0)) * max(sn.r - sc.r, 0.0) * gin;
        float fout = ${num(INK.flow)} * fn.r * (1.0 + ${num(INK.along)} * (ca * fn.g + sa * fn.b)) * wt * mix(${num(INK.slow)}, 1.0, clamp(sc.r, 0.0, 1.0)) * max(sc.r - sn.r, 0.0) * gout;
        return vec2(fin - fout, fin * sn.g / max(sn.r, 0.0001) * ${num(INK.carry)} - fout * sc.g / max(sc.r, 0.0001) * ${num(INK.carry)});
}
void main() {
        ivec2 q = ivec2(floor(vUv * uGrid));
        vec3 sc = pool(q);
        vec3 fc = fiber(q);
        vec2 sum = vec2(0.0);
        sum += flow(q, ivec2(1, 0), 1.0, 0.0, 1.0, sc, fc);
        sum += flow(q, ivec2(-1, 0), 1.0, 0.0, 1.0, sc, fc);
        sum += flow(q, ivec2(0, 1), -1.0, 0.0, 1.0, sc, fc);
        sum += flow(q, ivec2(0, -1), -1.0, 0.0, 1.0, sc, fc);
        sum += flow(q, ivec2(1, 1), 0.0, 1.0, 0.5, sc, fc);
        sum += flow(q, ivec2(-1, -1), 0.0, 1.0, 0.5, sc, fc);
        sum += flow(q, ivec2(1, -1), 0.0, -1.0, 0.5, sc, fc);
        sum += flow(q, ivec2(-1, 1), 0.0, -1.0, 0.5, sc, fc);
        float w = sc.r + sum.x;
        float p = max(sc.g + sum.y, 0.0);
        float f = sc.b;
        float rate = ${num(INK.fix[0])} + ${num(INK.fix[1])} * (1.0 - smoothstep(0.0, 0.15, w));
        f += rate * p;
        p -= rate * p;
        w = max(w - ${num(INK.dry)}, 0.0);
        if (w <= 0.0) {
                f += p;
                p = 0.0;
        }
        vec4 st = texture(uStamp, vUv) * uUse;
        w += st.r * st.a * ${num(INK.load[0])};
        p += st.r * st.a * ${num(INK.load[1])};
        outColor = vec4(w, p, f, 1.0);
}`
