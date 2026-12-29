// Shows a figure with WebGL 2, without a library: one sun with a soft shadow, a light from behind, and light from the sky and the floor.
import { Body, Figure, parts } from './body3d.js';

// The colours in the shader are linear, three fractions each: many phones keep only 16 bits of a whole number there.
const LIGHTS = `const vec3 SUN = normalize(vec3(-60., 160., 90.)), BACK = normalize(vec3(90., 90., -120.));`;
const VERTEX = `#version 300 es
layout(location=0) in vec3 at; layout(location=1) in vec3 normal; layout(location=2) in vec3 made;
uniform mat4 bone, camera, sun; uniform bool shade; out vec3 vNormal, vMade, vAt, vWorld; out vec4 vSun; ${LIGHTS}
void main() {
    vec4 p = bone * vec4(at, 1.); vNormal = mat3(bone) * normal; vMade = made; vAt = at; vWorld = p.xyz;
    vSun = sun * vec4(p.xyz + normalize(vNormal) * .7, 1.); gl_Position = (shade ? sun : camera) * p;
}`;
const FRAGMENT = `#version 300 es
precision highp float; precision highp int; precision highp sampler2DShadow;
in vec3 vNormal, vMade, vAt, vWorld; in vec4 vSun; uniform vec3 colour, eye; uniform int kind; uniform float glow; uniform bool shade; uniform sampler2DShadow shadow; out vec4 seen; ${LIGHTS}
vec3 lit(vec3 base, vec3 n, vec3 v, vec3 l) {
    vec3 h = normalize(l + v); float nl = max(dot(n, l), 0.), nv = max(dot(n, v), .01), nh = max(dot(n, h), 0.), a = kind == 4 ? .015 : .37, d = nh * nh * (a - 1.) + 1.;
    float g = .5 / (nl * sqrt(a + (1. - a) * nv * nv) + nv * sqrt(a + (1. - a) * nl * nl) + 1e-4);
    return (base + a / (d * d) * g * (.04 + .96 * pow(1. - max(dot(v, h), 0.), 5.))) * nl;
}
float dice(vec2 p) { p = fract(p * vec2(.1031, .1130)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(dice(i), dice(i + vec2(1, 0)), f.x), mix(dice(i + vec2(0, 1)), dice(i + vec2(1, 1)), f.x), f.y); }
/** Hairs: finer the nearer it is seen, and even from far. */
float hairs(vec2 p) { float w = max(fwidth(p.x), fwidth(p.y)); return mix(noise(p), .5, smoothstep(.35, 1.2, w)); }
float stroke(vec2 p, vec2 a, vec2 b) { vec2 d = b - a; return length(p - a - d * clamp(dot(p - a, d) / dot(d, d), 0., 1.)); }
/** How far a point is from the letters Run@WD, which are 1.9 high and 10 long. */
float arch(vec2 p) { vec2 q = p - vec2(.45, .8); return min(q.y > 0. ? abs(length(q) - .45) : 9., min(stroke(p, vec2(0), vec2(0, 1.25)), stroke(p, vec2(.9, .8), vec2(.9, 0)))); }
float letters(vec2 p) {
    if (p.x < -.6 || p.x > 10.6 || p.y < -.8 || p.y > 2.5) return 9.;
    vec2 o = p - vec2(5.35, .85), w = p - vec2(6.85, 0.), d = p - vec2(8.8, 0.);
    float r = min(min(stroke(p, vec2(0, 0), vec2(0, 1.9)), stroke(p, vec2(0, 1.9), vec2(.8, 1.9))), min(stroke(p, vec2(.8, 1.9), vec2(1.2, 1.45)), stroke(p, vec2(1.2, 1.45), vec2(.8, 1))));
    r = min(r, min(stroke(p, vec2(.8, 1), vec2(0, 1)), stroke(p, vec2(.55, 1), vec2(1.2, 0))));
    r = min(r, min(min(stroke(w, vec2(0, 1.9), vec2(.35, 0)), stroke(w, vec2(.35, 0), vec2(.78, 1.35))), min(stroke(w, vec2(.78, 1.35), vec2(1.2, 0)), stroke(w, vec2(1.2, 0), vec2(1.55, 1.9)))));
    r = min(r, min(min(stroke(d, vec2(0, 0), vec2(0, 1.9)), stroke(d, vec2(0, 1.9), vec2(.7, 1.9))), min(stroke(d, vec2(.7, 1.9), vec2(1.25, 1.3)), stroke(d, vec2(1.25, 1.3), vec2(1.25, .6)))));
    r = min(r, min(arch(vec2(2.45, 1.25) - p), arch(p - vec2(2.95, 0))));
    float ring = o.x > .35 && o.y < -.35 ? 9. : abs(length(o) - 1.1);
    r = min(r, min(min(ring, abs(length(o) - .42)), min(stroke(o, vec2(.42, .42), vec2(.46, -.3)), stroke(o, vec2(.46, -.3), vec2(1.04, -.35)))));
    return min(r, min(stroke(d, vec2(1.25, .6), vec2(.7, 0)), stroke(d, vec2(.7, 0), vec2(0, 0))));
}
void main() {
    if (shade) { seen = vec4(1.); return; }
    if (kind == 8) { seen = vec4(12.92 * colour * step(colour, vec3(.0031308)) + (1.055 * pow(colour, vec3(1. / 2.4)) - .055) * step(vec3(.0031308), colour), 1.); return; }
    vec3 base = colour, n = normalize(vNormal), v = normalize(eye - vWorld);
    if (kind == 1) {
        float e = fwidth(vMade.x) + .001, f = fwidth(vMade.y) + .001, a = smoothstep(-e, e, vMade.x), b = smoothstep(-f, f, vMade.y);
        base = mix(mix(base, vec3(0.0782, 0.1384, 0.2270), b), vec3(0.0284, 0.2051, 0.3005), a);
        base *= 1. - .22 * (b * (1. - smoothstep(.7, 1.1, vMade.y)) + a * (1. - smoothstep(.5, .9, vMade.x)));
        base = mix(base, vec3(1.0000, 0.2542, 0.0137), glow * .92 * smoothstep(.2, .75, vMade.z));
    }
    if (kind == 2) {
        base *= 1. - .3 * max(smoothstep(-.1, .1, -1.6 - .35 * vAt.y - vAt.z), smoothstep(-.1, .1, vAt.z - 11.2 + .12 * vAt.x * vAt.x));
        float side = sign(vAt.x), y = vAt.y + 4.3; vec2 p = vec2((side > 0. ? 7.8 - vAt.z : vAt.z + .4) - .16 * y, y) / .8; // read from left to right on both sides of the shoe
        float far = letters(p), e = max(fwidth(p.x), fwidth(p.y)) + .01; if (abs(vAt.x) > 1.2) base = mix(base, vec3(.9, .87, .82), 1. - smoothstep(.17 - e, .17 + e, far));
    }
    if (kind == 5) base = mix(vec3(.05), base, smoothstep(-6.45, -6.35, vAt.y - .9 * smoothstep(10.5, 16.5, vAt.z)));
    vec2 way = abs(vAt.y) < 40. ? mix(vec2(vAt.z * 7., vAt.y * 1.6), vec2(vAt.x * 7., vAt.z * 1.2), smoothstep(6., 8.5, vAt.y)) : vec2(0.);
    if (kind == 7) base *= .82 + .36 * hairs(way);
    if (kind == 6) { float h = vMade.x + .5 * (hairs(way * 1.3) - .5); base = mix(base, vec3(0.4564, 0.2705, 0.0931) * (.82 + .36 * hairs(way)), smoothstep(-.12, .55, h) * mix(.62, 1., smoothstep(.3, 3.2, vMade.x))); }
    if (kind == 6 && vAt.z > 0.) { // eyebrows and the inside of the nostrils, painted on the skin
        float x = abs(vAt.x), t = clamp((x - 1.2) / 3.4, 0., 1.), middle = 2.72 + .3 * sin(3.14159 * min(1., .05 + .75 * t)) - .2 * t * t, wide = mix(.4, .14, t * t) * smoothstep(-.02, .14, t + .03);
        float inside = 1. - smoothstep(wide * .55, wide + .06, abs(vAt.y - middle));
        base = mix(base, vec3(0.2051, 0.1070, 0.0395), inside * .88 * smoothstep(1.05, 1.35, x) * (1. - smoothstep(4.4, 4.65, x)));
        base = mix(base, vec3(.09, .025, .018), .9 * (1. - smoothstep(.75, 1.1, length(vec3((x - .62) / .34, (vAt.y + 2.95) / .5, (vAt.z - 7.85) / .68)))));
    }
    if (kind == 4) { float r = length(vec2(abs(vAt.x) - 2.55, vAt.y - .33)); base = mix(vec3(.012), mix(vec3(.13, .06, .025), vec3(.72, .69, .66), smoothstep(.6, .68, r)), smoothstep(.27, .33, r)); }
    vec3 s = vSun.xyz * .5 + .5; float light = 0.;
    for (int i = -2; i <= 2; i++) for (int j = -2; j <= 2; j++) light += texture(shadow, vec3(s.xy + vec2(i, j) * .0008, s.z - .0012));
    vec3 all = vec3(1.0000, 0.9047, 0.7758) * 2.3 * light / 25. * lit(base, n, v, SUN) + vec3(0.7379, 0.8796, 1.0000) * 1.1 * lit(base, n, v, BACK) + base * 2.1 * mix(vec3(0.5841, 0.5210, 0.4452), vec3(1.), n.y * .5 + .5);
    all = clamp(all / 3.14159265, 0., 1.); seen = vec4(mix(12.92 * all, 1.055 * pow(all, vec3(1. / 2.4)) - .055, step(.0031308, all)), 1.);
}`;

// Matrices, by columns.
const times = (a, b) => { const r = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) r[4 * i + j] += b[4 * i + k] * a[4 * k + j]; return r; };
const unit = v => { const l = Math.hypot(...v); return v.map(x => x / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const lookAt = (eye, to) => { const z = unit(eye.map((v, i) => v - to[i])), x = unit(cross([0, 1, 0], z)), y = cross(z, x); return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, eye), -dot(y, eye), -dot(z, eye), 1]; };
const linear = h => [16, 8, 0].map(s => (((h >> s & 255) / 255 + 0.055) / 1.055) ** 2.4);
const COLOURS = { skin: [0xd49c74, 0], face: [0xd49c74, 6], cloth: [0xd49c74, 1], shoe: [0xc8452f, 2], sole: [0xf3efe8, 5], sock: [0xf3efe8, 0], eye: [0xffffff, 4], hair: [0xb48e56, 7], lash: [0x46332b, 0], mouth: [0xc58468, 0], floor: [0xdcd6ca, 0], line: [0x0b6a83, 8] };
const STILL = { o: [0, 0, 0], x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };

/** Worked out once, also when the figure is seen in two places. */
const made = {}, figures = new Map();

/** Without a background, what is behind the canvas is seen. */
export function view(canvas, movement, background = [0xe4, 0xee, 0xf0]) {
    const gl = canvas.getContext('webgl2', { antialias: true }); if (!gl) throw new Error('WebGL 2');
    const program = gl.createProgram();
    for (const [kind, text] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) { const s = gl.createShader(kind); gl.shaderSource(s, text); gl.compileShader(s); gl.attachShader(program, s); }
    gl.linkProgram(program); if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) || gl.getAttachedShaders(program).map(s => gl.getShaderInfoLog(s)).join());
    gl.useProgram(program); const u = n => gl.getUniformLocation(program, n), at = Object.fromEntries(['bone', 'camera', 'sun', 'shade', 'colour', 'eye', 'kind', 'glow'].map(n => [n, u(n)]));
    const mesh = (bone, look, points, normals, index, made) => {
        const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
        const [p, n] = [points, normals, made].map((data, i) => { if (!data) return; const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, bone || i === 2 ? gl.STATIC_DRAW : gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 0, 0); return b; });
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW);
        return { bone, vao, p, n, count: index.length, colour: linear(COLOURS[look][0]), kind: COLOURS[look][1] };
    };
    const body = made.body ??= new Body(), solids = made.parts ??= parts(), figure = figures.get(movement) ?? new Figure(movement, body);
    figures.set(movement, figure);
    const soft = mesh('', 'cloth', figure.points, figure.normals, body.index, body.made), round = Array.from({ length: 72 }, (_, i) => i * Math.PI / 36);
    const all = [soft, ...solids.map(([bone, look, g]) => mesh(bone, look, g.points, g.normals, g.index, g.made)),
        mesh('floor', 'floor', new Float32Array([0, 0, 0, ...round.flatMap(a => [62 * Math.sin(a), 0, 62 * Math.cos(a)])]), new Float32Array(round.concat(0).flatMap(() => [0, 1, 0])), new Uint16Array(round.flatMap((_, i) => [0, i + 1, (i + 1) % 72 + 1])))];

    // One dash, six-sided, 1 long and 1 thick; a line is many of them.
    const six = Array.from({ length: 6 }, (_, i) => [Math.cos(i * Math.PI / 3) / 2, Math.sin(i * Math.PI / 3) / 2]), rim = [0, 1].flatMap(y => six.flatMap(([x, z]) => [x, y, z]));
    const dash = mesh('dash', 'line', new Float32Array(rim), new Float32Array(rim), new Uint16Array([...six.flatMap((_, i) => { const j = (i + 1) % 6; return [i, j, i + 6, j, j + 6, i + 6]; }), ...[0, 6].flatMap(a => [1, 2, 3, 4].flatMap(i => [a, a + i, a + i + 1]))]));
    const drawLines = lines => {
        gl.uniform3fv(at.colour, dash.colour); gl.uniform1i(at.kind, dash.kind); gl.bindVertexArray(dash.vao);
        for (const { from, to, size } of lines) {
            const way = to.map((v, i) => v - from[i]), long = Math.hypot(...way), y = unit(way), x = unit(cross(y, Math.abs(y[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0])), z = cross(x, y), thick = 1.1 * size;
            if (size > 0.02) for (let d = 0; d < long; d += 4.2) {
                gl.uniformMatrix4fv(at.bone, false, [...x.map(v => v * thick), 0, ...y.map(v => v * Math.min(2.6, long - d)), 0, ...z.map(v => v * thick), 0, ...from.map((v, i) => v + y[i] * d), 1]);
                gl.drawElements(gl.TRIANGLES, dash.count, gl.UNSIGNED_SHORT, 0);
            }
        }
    };

    const SHADOW = 2048, map = gl.createTexture(), frame = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, map); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SHADOW, SHADOW);
    for (const [k, v] of [[gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, map, 0);
    gl.uniformMatrix4fv(at.sun, false, times([1 / 90, 0, 0, 0, 0, 1 / 100, 0, 0, 0, 0, -2 / 390, 0, 0, -0.1, -410 / 390, 1], lookAt([-60, 210, 90], [0, 50, 0])));
    gl.enable(gl.DEPTH_TEST);
    const self = {
        figure, glow: 1, round: -35, high: 10, far: 365, target: [0, 66, 0], zoom: 1, lines: null,
        pose(t) { figure.pose(t); for (const [b, d] of [[soft.p, figure.points], [soft.n, figure.normals]]) { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, d); } },
        size(w, h, ratio) { canvas.width = Math.round(w * ratio); canvas.height = Math.round(h * ratio); },
        draw() {
            const { far, target } = self, r = self.round * Math.PI / 180, h = self.high * Math.PI / 180, eye = [target[0] + far * Math.sin(r) * Math.cos(h), target[1] + far * Math.sin(h), target[2] + far * Math.cos(r) * Math.cos(h)];
            const f = self.zoom / Math.tan(13 * Math.PI / 180), near = 10, end = 1500;
            gl.uniformMatrix4fv(at.camera, false, times([f * canvas.height / canvas.width, 0, 0, 0, 0, f, 0, 0, 0, 0, (end + near) / (near - end), -1, 0, 0, 2 * end * near / (near - end), 0], lookAt(eye, target)));
            gl.uniform3fv(at.eye, eye); gl.uniform1f(at.glow, self.glow);
            for (const shade of [1, 0]) {
                gl.bindFramebuffer(gl.FRAMEBUFFER, shade ? frame : null); gl.bindTexture(gl.TEXTURE_2D, shade ? null : map); gl.viewport(0, 0, shade ? SHADOW : canvas.width, shade ? SHADOW : canvas.height);
                gl.clearColor(...(background ? [...background.map(v => v / 255), 1] : [0, 0, 0, 0])); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.uniform1i(at.shade, shade);
                for (const m of all) {
                    if (shade && m.bone === 'floor') continue;
                    const { o, x, y, z } = figure.bones[m.bone] ?? STILL;
                    gl.uniformMatrix4fv(at.bone, false, [...x, 0, ...y, 0, ...z, 0, ...o, 1]); gl.uniform3fv(at.colour, m.colour); gl.uniform1i(at.kind, m.kind);
                    gl.bindVertexArray(m.vao); gl.drawElements(gl.TRIANGLES, m.count, gl.UNSIGNED_SHORT, 0);
                }
                if (!shade && self.lines) drawLines(self.lines(figure.bones));
            }
        },
    };
    self.pose(0);
    return self;
}
