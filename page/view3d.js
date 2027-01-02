// Shows a figure with WebGL 2, without a library: one sun with a soft shadow, a light from behind, and light from the sky and the floor.
import { Body, Figure, MAN, parts } from './body3d.js';
import { LOOKS, SHARED, linear } from './look3d.js';

// The colours in the shader are linear, three fractions each: many phones keep only 16 bits of a whole number there.
const LIGHTS = `const vec3 SUN = normalize(vec3(-60., 160., 90.)), BACK = normalize(vec3(90., 90., -120.));`;
const VERTEX = `#version 300 es
layout(location=0) in vec3 at; layout(location=1) in vec3 normal; layout(location=2) in vec3 made; layout(location=3) in vec3 fibre; layout(location=4) in float mark; layout(location=5) in vec4 place;
uniform mat4 bone, camera, sun; uniform bool shade; uniform vec4 life; out vec3 vNormal, vMade, vAt, vWorld, vFibre; out vec4 vSun, vPlace; out float vMark; ${LIGHTS}
void main() {
    float chest = smoothstep(8., 24., place.y) * (1. - smoothstep(35., 41., place.y)) * (1. - smoothstep(9., 13., abs(place.x))) * smoothstep(-3., 4., place.z); // it rises with the breath; 0 in the parts that are not soft
    vec4 p = bone * vec4(at + normal * chest * life.x, 1.); vNormal = mat3(bone) * normal; vMade = made; vFibre = fibre; vMark = mark; vPlace = place; vAt = at; vWorld = p.xyz;
    vSun = sun * vec4(p.xyz + normalize(vNormal) * .7, 1.); gl_Position = (shade ? sun : camera) * p;
}`;
/** The colours and the shirt of a figure are written into the text, and where a whole printed shirt (flags3d.js) is read, if there is one. */
const fragment = (look, { shirt, knot, open, flat, hand: fist }, cloth) => { const all = { ...SHARED, ...look }, paint = name => `vec3(${linear(all[name]).map(c => c.toFixed(4)).join()})`, S = shirt.map(s => s.toFixed(3)), number = n => n.toFixed(3); return `#version 300 es
precision highp float; precision highp int; precision highp sampler2DShadow; uniform mat4 bone;
in vec3 vNormal, vMade, vAt, vWorld, vFibre; in vec4 vSun, vPlace; in float vMark; uniform vec3 colour, eye; uniform float marked; uniform int kind; uniform vec4 glow; uniform bool shade; uniform vec4 life, waist, waistX, chestX, chestY; uniform sampler2DShadow shadow; uniform sampler2D print; out vec4 seen; ${LIGHTS}
float rough = .37, gloss = 1.; // of the material: skin, cloth, hair and leather are not equally smooth
vec3 lit(vec3 base, vec3 n, vec3 v, vec3 l) {
    vec3 h = normalize(l + v); float nl = max(dot(n, l), 0.), nv = max(dot(n, v), .01), nh = max(dot(n, h), 0.), a = rough, d = nh * nh * (a - 1.) + 1.;
    float g = .5 / (nl * sqrt(a + (1. - a) * nv * nv) + nv * sqrt(a + (1. - a) * nl * nl) + 1e-4);
    return (base + gloss * a / (d * d) * g * (.04 + .96 * pow(1. - max(dot(v, h), 0.), 5.))) * nl;
}
float dice(vec2 p) { p = fract(p * vec2(.1031, .1130)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(dice(i), dice(i + vec2(1, 0)), f.x), mix(dice(i + vec2(0, 1)), dice(i + vec2(1, 1)), f.x), f.y); }
/** Hairs: finer the nearer it is seen, and even from far. */
float hairs(vec2 p) { float w = max(fwidth(p.x), fwidth(p.y)); return mix(noise(p), .5, smoothstep(.35, 1.2, w)); }
/** The light on hair: a band across the strands, and not a spot. t goes along them. */
float sheen(vec3 t, vec3 h, float power) { float c = dot(t, h); return pow(sqrt(max(0., 1. - c * c)), power); }
/** The fibres of a muscle, 0 dark and 1 light; p is across and along them. From far only their middle colour is left. */
float fibres(vec2 p) { return mix(.75, smoothstep(.1, .7, noise(vec2(p.x * 2.3, p.y * .13)) * .6 + noise(vec2(p.x * 5., p.y * .25 + 7.)) * .4), 1. - smoothstep(.4, 1.5, fwidth(p.x) * 2.3)); }
float oval(float a, float b) { a = abs(a); b = abs(b); return pow(a * a * a + b * b * b, 1. / 3.); }
/** How high the skin of the knee is: the edge of the kneecap, a hollow at each side under it, and small folds over it. p is from the middle of the kneecap. */
float knee(vec2 p) {
    float r = length(vec2(p.x / (3.9 + .16 * p.y), p.y / 4.1)), folds = sin((p.y + .12 * p.x * p.x + .5 * noise(p * .9)) * 4.6) * smoothstep(4., 5., p.y) * (1. - smoothstep(6.4, 7.6, p.y)) * (1. - smoothstep(2.2, 4., abs(p.x)));
    return .55 * (1. - smoothstep(.5, 1.3, r)) - .4 * exp(-dot(vec2(abs(p.x) - 2.7, p.y + 4.3), vec2(abs(p.x) - 2.7, p.y + 4.3)) / 2.6) + .035 * folds + .012 * (noise(p * 2.2) - .5) * (1. - smoothstep(.6, 1.3, r));
}
/** The normal of a surface that has this height over it, without more points. */
vec3 bump(vec3 n, float h) { vec3 px = dFdx(vWorld), py = dFdy(vWorld), a = cross(py, n), b = cross(n, px); float d = dot(px, a); return normalize(abs(d) * n - sign(d) * (dFdx(h) * a + dFdy(h) * b) + 1e-9); }
/** The same from the slope of a height at q, a place on the skin: even also where the height changes quickly. */
vec3 bend(vec3 n, vec2 slope, vec2 q) {
    vec3 px = dFdx(vWorld), py = dFdy(vWorld); vec2 qx = dFdx(q), qy = dFdy(q); slope /= max(1., pow((length(qx) + length(qy)) / (length(px) + length(py) + 1e-6), 2.));
    vec3 s1 = cross(py, n), s2 = cross(n, px); float area = dot(px, s1);
    return normalize(n - (s1 * dot(slope, qx) + s2 * dot(slope, qy)) * sign(area) / max(abs(area), 1e-6));
}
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
/** How high the skin of the back of the hand is, in centimetres: the tendons to the knuckles, the veins between them and the folds over the knuckles. p is across (the thumb is ahead) and along; the wrist is at 0 and the knuckles are at -7. */
float veins(vec2 p) {
    p += .5 * (vec2(noise(p * .9 + 3.), noise(p * .9 + 11.)) - .5); // no vein is straight
    float d = min(min(stroke(p, vec2(1.7, -6.1), vec2(1.15, -4.3)), stroke(p, vec2(.1, -6.2), vec2(1.15, -4.3))), stroke(p, vec2(1.15, -4.3), vec2(.75, -2.)));
    d = min(d, min(min(stroke(p, vec2(-1.7, -5.8), vec2(-1.25, -4.1)), stroke(p, vec2(.1, -6.2), vec2(-1.25, -4.1))), stroke(p, vec2(-1.25, -4.1), vec2(-1.1, -2.))));
    return exp(-d * d / .035) * smoothstep(-6.3, -5.5, p.y) * (1. - smoothstep(-3.2, -2.2, p.y));
}
float back(vec2 p) {
    float h = ${number(look.veins)} * veins(p), to = smoothstep(-7.1, -6.2, p.y) * (1. - smoothstep(-3.6, -2.2, p.y));
    for (int i = 0; i < 4; i++) {
        vec2 root = vec2(-2.6 + 1.73 * float(i), i == 0 ? -6.1 : i == 1 ? -6.8 : i == 2 ? -7. : -6.75), k = p - root; float d = stroke(p, root, vec2(.3 * root.x, -2.));
        h += ${number(look.tendons)} * exp(-d * d / .09) * to + .022 * sin(k.y * 11. + 2.5 * noise(p * 1.6)) * exp(-dot(k, k) / .32);
    }
    return h;
}
/** How far inside the shirt a point of the standing body is, as in body3d.js. */
float shirtAt(vec3 p) { float w = abs(p.x); return min(min(p.y - ${S[0]}, length(vec3(p.x, .8 * min(0., p.y - ${S[1]} + clamp(p.z, -3., 0.)), (p.z - 1.6) * .2)) - ${S[2]}), min((length(vec2((w - ${S[3]}) / ${S[5]}, (p.y - ${S[4]}) / ${S[6]})) - 1.) * ${S[5]}, ${S[7]} - w + max(0., 22. - p.y))); }
/** How high the skin of the throat is: the collarbones, the hollows over them and between them, the two muscles to the ears and the larynx. p is on the standing body, from the neckline up. */
float throat(vec2 p) {
    float x = abs(p.x), bone = stroke(vec2(x, p.y), vec2(1.5, 40.4), vec2(8.5, 42.2)), cord = stroke(vec2(x, p.y), vec2(1.2, 41.), vec2(3.6, 49.));
    return .34 * exp(-bone * bone / .5) - .34 * exp(-(x - 4.6) * (x - 4.6) / 5. - (p.y - 43.) * (p.y - 43.) / 1.) - .5 * exp(-x * x / .8 - (p.y - 41.3) * (p.y - 41.3) / 1.2) + .26 * exp(-cord * cord / .35) + ${number(0.4 * look.apple)} * exp(-x * x / .9 - (p.y - 46.6) * (p.y - 46.6) / 1.5);
}
void main() {
    if (shade) { seen = vec4(1.); return; }
    float top = -1., rest = -1.;
    if (kind == 1) { rest = top = shirtAt(vPlace.xyz); if (vPlace.y < 9.) top = min(vPlace.y + 2.5, dot(vWorld, waist.xyz) + waist.w) - ${S[0]}; } // the hem is level round the hips, also where the skin under it is stretched
    vec3 base = colour, n = normalize(vNormal), v = normalize(eye - vWorld);
    if (kind == 1) {
        float e = fwidth(top) + .001, f = fwidth(vMade.y) + .001, a = smoothstep(-e, e, top), b = smoothstep(-f, f, vMade.y);
        if (vPlace.y > 0. && vPlace.y < 14. && abs(vPlace.x) < 14.) b = max(b, 1. - a); // between the hem and the skin there is always the waist of the shorts
        ${cloth ? `float upper = smoothstep(8., 26., vPlace.y); vec2 cm = mix(vec2(dot(vWorld, waistX.xyz) + waistX.w, dot(vWorld, waist.xyz) + waist.w), vec2(dot(vWorld, chestX.xyz) + chestX.w, dot(vWorld, chestY.xyz) + chestY.w), upper), per = vec2(${(1 / cloth.WIDE / 2).toFixed(6)}, ${(-1 / cloth.HIGH).toFixed(6)}); // by the bones and not by the skin, so the edges are straight
        vec2 spot = vec2(clamp((vPlace.z > 0. ? cm.x : -cm.x) / ${cloth.WIDE}. + .5, .01, .99) * .5 + (vPlace.z > 0. ? 0. : .5), 1. - (cm.y - ${cloth.LOW.toFixed(1)}) / ${cloth.HIGH}.);
        vec3 flag = textureGrad(print, spot, dFdx(cm) * per, dFdy(cm) * per).rgb; flag = pow(flag, vec3(2.2));` : ''}
        base = mix(mix(base, ${paint('shorts')}, b), ${cloth ? 'flag' : paint('shirt')}, a);
        base *= 1. - .22 * (b * (1. - smoothstep(.7, 1.1, vMade.y)) * step(vPlace.y, -3.) + a * (1. - smoothstep(.5, .9, top)));
        float z = vMade.z, h = 3.5 - vMade.y, low = 1. - smoothstep(-1.6, -.6, rest), side = abs(vFibre.x), out1 = abs(vFibre.z);
        // The belly is an oval and not a square: at its edges it is less high. The same for its sides. Not behind, where the angle around the body jumps from one end to the other.
        float belly = glow.z * smoothstep(-3.5, -2., z) * (1. - smoothstep(.72, 1., oval((h - 14.) / 11.5, side / 15.5))), flank = glow.w * (1. - smoothstep(.6, 1., oval((h - 14.) / 10.5, (z - 1.) / 5.5)));
        // Straight in the middle of the belly, and from the ribs down to the middle at its sides, on both sides alike.
        float slant = fibres(vec2(side - vFibre.y, side + vFibre.y) * .7), straight = fibres(vFibre.xy), line = max(1. - smoothstep(.1, .6, out1), max(1. - smoothstep(.1, .5, abs(h - 13.7)), 1. - smoothstep(.1, .5, abs(h - 18.3)))) * (1. - smoothstep(4.4, 5.2, out1));
        float way = a > .5 ? mix(straight, slant, smoothstep(4.6, 5.8, out1)) : straight;
        vec3 muscle = mix(${paint('muscleDark')}, ${paint('muscleLight')}, way); if (a > .5) muscle = mix(muscle, vec3(1., .42, .12), .22 * line);
        vec2 q = vec2(vFibre.x, vFibre.y + 31.6);
        float near = top < -20. && vMade.y < .2 ? 1. - smoothstep(6.5, 9., length(q)) : 0.;
        if (near > 0.) {
            // The skin is bent as if it had this height, and is a little redder on the kneecap and darker in the hollows.
            float k = knee(q), e = .12; vec2 slope = vec2(knee(q + vec2(e, 0.)) - k, knee(q + vec2(0., e)) - k) / e * near;
            n = bend(n, slope, q);
            float cap = 1. - smoothstep(.2, 1.3, length(q / vec2(4.2, 4.4)));
            base = mix(base, base * vec3(1.02, .86, .80), near * cap * (.55 + .35 * noise(q * 1.7))); base *= 1. + near * .5 * min(k, 0.);
        }
        float bare = (1. - a) * (1. - b), up = bare * smoothstep(35., 38., vPlace.y) * (1. - smoothstep(49., 52., vPlace.y)) * smoothstep(-.5, 1.5, vPlace.z) * (1. - smoothstep(9., 11., abs(vPlace.x)));
        if (up > 0.) { vec2 q = vPlace.xy; float high = throat(q) * up, e = .1; n = bend(n, (vec2(throat(q + vec2(e, 0.)), throat(q + vec2(0., e))) * up - high) / e, q); base *= 1. + .45 * min(high, 0.); }
        float fold = vPlace.w * bare; // the armpit: darker and a little redder, with creases
        base *= mix(vec3(1.), vec3(.66, .52, .47), .8 * fold); n = bump(n, .16 * fold * noise(vec2(vPlace.y * 1.3 + abs(vPlace.x) * .6, vPlace.z * .3)));
        base = mix(base, muscle, .92 * max(marked * vMark, max(a * max(belly, flank), low * (1. - smoothstep(6., 10., vFibre.y)) * smoothstep(.2, .75, max(z * glow.x, -z * glow.y))))); // not at the neckline, where the shirt meets the skin
        vec2 word = vec2((dot(vWorld, chestX.xyz) + chestX.w) * (vPlace.z > 0. ? 1. : -1.), 29. - dot(vWorld, chestY.xyz) - chestY.w) / vec2(${number(shirt[3] * 1.5)}, ${number(shirt[3] * 0.75)}) + .5; // a greeting, on the chest and on the back; straight, also where the skin under it is stretched
        ${cloth ? 'float ink = 0.;' : 'float ink = texture(print, word).a;'} // read everywhere, and not only inside: at the edge of an if, a phone guesses the size wrong and draws a thin frame
        if (all(greaterThan(word, vec2(.01))) && all(lessThan(word, vec2(.99)))) base = mix(base, vec3(.93, .88, .78), a * .96 * ink);
        vec3 p = vec3(dot(vWorld, chestX.xyz) + chestX.w, dot(vWorld, chestY.xyz) + chestY.w, vPlace.z), folded = bump(n, .075 * (1. - smoothstep(12., 26., p.y)) * (sin(p.y * 1.25 + 1.1 * sin(p.x * .33 + .8) + p.z * .22) + .6 * sin(p.y * 2.1 - p.x * .42 + .9 * sin(p.z * .4)))); if (top > 0.) n = folded; // soft folds at the waist
    }
    if (kind == 2) {
        base *= 1. - .3 * max(smoothstep(-.1, .1, -1.6 - .35 * vAt.y - vAt.z), smoothstep(-.1, .1, vAt.z - 11.2 + .12 * vAt.x * vAt.x));
        float side = sign(vAt.x), y = vAt.y + 4.3; vec2 p = vec2((side > 0. ? 7.8 - vAt.z : vAt.z + .4) - .16 * y, y) / .8; // read from left to right on both sides of the shoe
        float far = letters(p), e = max(fwidth(p.x), fwidth(p.y)) + .01; if (abs(vAt.x) > 1.2) base = mix(base, vec3(.9, .87, .82), 1. - smoothstep(.17 - e, .17 + e, far));
    }
    if (kind == 5) base = mix(vec3(.05), base, smoothstep(-6.45, -6.35, vAt.y - .9 * smoothstep(10.5, 16.5, vAt.z)));
    vec3 crown = vAt - vec3(0., 9., -4.5), comb = vec3(0.); vec2 way = abs(vAt.y) < 40. ? vec2(abs(atan(crown.x, crown.z)) * 44., length(crown) * 1.2) : vec2(0.); // from the crown to every side
    ${knot ? `if (kind != 1 && abs(vAt.y) < 40.) { // combed to the knot, round in it, and down in the locks beside the face
        vec3 q = vAt - vec3(${knot.map(v => v.toFixed(2))}); float up = dot(q, vec3(0., .92, .39)), deep = dot(q, vec3(0., .39, -.92)), far = length(vec2(q.x, up)), turn = abs(atan(q.x, up));
        comb = deep > -.9 || vAt.z > 2.4 + .25 * vAt.y && vAt.y < 6.5 ? vec3(0.) : q; // in the bun and the locks it is worked out from the strands themselves
        way = kind == 7 && deep > -.9 && far < 4.4 ? vec2((far + .8 * deep) * 6., turn * 2.4) : mix(vec2(turn * 44. + q.x * .6, deep * .8), vec2(vAt.z * 7. + vAt.x * 3., vAt.y * .8), step(2.4 + .25 * vAt.y, vAt.z) * step(vAt.y, 6.5));
    }` : ''}
    vec3 strand = vec3(0.);
    if (kind == 7) { vec3 px = dFdx(vWorld), py = dFdy(vWorld); strand = px * dFdy(way.x) - py * dFdx(way.x) + 1e-9;
        if (dot(comb, comb) > 0.) strand = mat3(bone) * comb; // along the hair: from the crown or to the knot
        strand = normalize(strand - n * dot(strand, n));
        base *= (.80 + .40 * hairs(way * vec2(1., .45))) * mix(.72, 1.2, hairs(way * vec2(2.3, .35) + 3.)) * mix(.85, 1.1, hairs(way * vec2(.3, .2) + 11.)); n = bump(n, ${look.sleek ? '.11' : '.07'} * hairs(way * 1.3)); ${look.shine ? `base = mix(base, ${paint('shine')}, .45 * smoothstep(.45, .9, hairs(way * vec2(.8, .5) + 7.))); ` : ''}}
    float nail = 0.;
    if (kind == 9 || kind == 10) { // a hand, open or closed
        vec2 p = vAt.zy * (kind == 9 ? vec2(${number(2.6 / (0.86 * flat.knuckles))}, ${number(7 / flat.palm)}) : vec2(1.08, .92) / ${number(fist)}); float s = vMade.x, a = vMade.y, over = smoothstep(.15, .65, vMade.z), hand = over * (1. - smoothstep(.05, .35, s)), even = 1. - smoothstep(1., 2., length(vec2(dFdx(s), dFdy(s))) / (length(dFdx(vAt)) + length(dFdy(vAt)) + 1e-6)), from = even * (1. - smoothstep(.06, .2, fwidth(vAt.y) + fwidth(vAt.z))); // from far only the large shapes are left, and nothing where one finger meets another
        float h = back(p), e = .05; n = bend(n, vec2(back(p + vec2(e, 0.)) - h, back(p + vec2(0., e)) - h) / e * hand, p);
        base *= mix(vec3(1.), vec3(.90, .95, .97), ${number(look.veins * 9)} * veins(p) * hand); // a vein is a little colder than the skin round it
        float joint = exp(-pow((s - 1.) * 4.2, 2.)) + .75 * exp(-pow((s - 2.) * 5., 2.)), top = even * joint * over * smoothstep(-.1, .15, s), under = smoothstep(.1, .6, -vMade.z) * smoothstep(-.1, .1, s), knuckle = exp(-pow(s * 3.2, 2.)) * over * (1. - smoothstep(.5, 1.1, abs(a)));
        base *= mix(vec3(1.), vec3(1.02, .86, .80), min(1., .55 * top + .5 * knuckle + .35 * smoothstep(2.3, 3., s))); // redder on the joints and at the fingertips
        float folds = sin((s + .04 * a * a) * 46. + 1.5 * noise(vec2(a * 2., s * 3.))), crease = exp(-pow((s - 1.) * 22., 2.)) + exp(-pow((s - 2.) * 22., 2.)) + .8 * exp(-pow((s - .28) * 20., 2.));
        base *= 1. - from * (.10 * top * smoothstep(.2, .9, folds) + .2 * under * crease);
        // The lines of the palm: round the thumb, and two across.
        float inner = smoothstep(.2, .6, -vMade.z) * (1. - smoothstep(-.1, .1, s)), line = min(min(stroke(p, vec2(2.5, -5.), vec2(1.1, -4.1)), stroke(p, vec2(1.1, -4.1), vec2(.5, -1.8))), min(min(stroke(p, vec2(2.5, -5.1), vec2(.2, -4.4)), stroke(p, vec2(.2, -4.4), vec2(-2., -3.3))), min(stroke(p, vec2(1.2, -6.2), vec2(-.4, -5.5)), stroke(p, vec2(-.4, -5.5), vec2(-2.9, -5.3)))));
        base *= mix(vec3(1.), vec3(1.04, .93, .90), inner * .6) * (1. - .2 * from * inner * (1. - smoothstep(.02, .13, line)));
        n = bump(n, from * (.03 * top * folds - .05 * under * crease + .016 * (noise(vec2(vAt.z * 6., vAt.y * 4.5)) + .6 * noise(vec2(vAt.z * 11. + vAt.y * 5., vAt.y * 9.)))));
        float round = oval(a / .74, (s - 2.98) / .5), edge = fwidth(round) + .02; nail = (1. - smoothstep(1. - edge, 1. + edge, round)) * smoothstep(.1, .35, vMade.z) * (kind == 9 ? 1. : 0.);
        base = mix(base * (1. - .22 * (1. - smoothstep(.02, .22, abs(round - 1.03))) * smoothstep(.1, .35, vMade.z) * (kind == 9 ? 1. : 0.)), mix(${paint('nail')}, vec3(.80, .68, .58), smoothstep(3.34, 3.42, s)), nail * .75);
    }
    if (kind == 8 || kind == 9 || kind == 10) base *= .95 + .1 * noise(vAt.yz * 1.3);
    if (kind == 6) { // redder where the blood is near, darker where little light comes, and pores from near
        float x = abs(vAt.x), y = vAt.y, z = vAt.z, red = exp(-(x - 3.7) * (x - 3.7) / 2.6 - (y + 2.) * (y + 2.) / 2.6) + .8 * exp(-x * x - (y + 2.1) * (y + 2.1)) * step(6., z);
        base *= mix(vec3(1.), vec3(1.04, .88, .86), .36 * red) * (.95 + .1 * noise(vAt.xy * .9 + z * .5));
        if (z > 0.) base *= (1. - ${number(0.2 * look.lines)} * exp(-(x - 2.3) * (x - 2.3) / 2. - (y - .6) * (y - .6))) * (1. - ${number(0.13 * look.lines)} * (1. - smoothstep(.05, .5, stroke(vec2(x, y), vec2(1.55, -2.7), vec2(2.8, -4.6))))) * (1. - .22 * exp(-x * x / 1.8 - (y + 6.55) * (y + 6.55) / .16));
        n = bump(n, .013 * (1. - smoothstep(.5, 1.4, fwidth(y) * 9.)) * noise(vec2(vAt.x * 7. + z * 5., y * 7.)));
    }
    if (kind == 6) { float h = vMade.x + .5 * (hairs(way * 1.3) - .5); base = mix(base, ${paint('hair')} * (.82 + .36 * hairs(way)), smoothstep(-.12, .55, h) * mix(.62, 1., smoothstep(.3, 3.2, vMade.x))); }
    if (kind == 6 && vAt.z > 0.) { // eyebrows and the inside of the nostrils, painted on the skin
        float x = abs(vAt.x), t = clamp((x - 1.2) / 3.4, 0., 1.), middle = 2.72 + ${number(look.arch)} * sin(3.14159 * min(1., .05 + .75 * t)) - .2 * t * t, wide = mix(${number(look.brow[0])}, ${number(look.brow[1])}, t * t) * smoothstep(-.02, .14, t + .03);
        float inside = 1. - smoothstep(wide * .55, wide + .06, abs(vAt.y - middle));
        base = mix(base, ${paint('brows')}, inside * .92 * mix(.62, 1., hairs(vec2(x * 6. - vAt.y * 5., vAt.y * 3.))) * smoothstep(1.05, 1.35, x) * (1. - smoothstep(4.4, 4.65, x)));
        base = mix(base, vec3(.09, .025, .018), .9 * (1. - smoothstep(.75, 1.1, length(vec3((x - .62) / .34, (vAt.y + 2.95) / .5, (vAt.z - 7.85) / .68)))));
    }
    float glint = 0., shut = 0.;
    if (kind == 4) {
        vec2 o = vec2(vAt.x - sign(vAt.x) * 2.55, vAt.y - .33), i = o - life.zw; float r = length(i), ray = noise(vec2(atan(i.y, i.x) * 7., r * 2.));
        vec3 iris = ${paint('iris')} * mix(.75, 1.7, smoothstep(.55, .28, r)) * (.8 + .4 * ray) * (1. - .6 * smoothstep(.48, .62, r)); // lighter near the pupil, with a dark ring round it
        base = mix(vec3(.012), mix(iris, vec3(.80, .76, .72) * (1. - .25 * smoothstep(.7, 1.2, abs(o.x))), smoothstep(.6, .7, r)), smoothstep(.25, .31, r));
        base *= 1. - .5 * smoothstep(.1, .5, vAt.y - .35); // the shadow of the upper lid
        glint = 1. - smoothstep(.07, .13, length(i - vec2(-.2, .2)));
        if (life.y > 0.) { // the upper lid comes down over the eye, and the lashes with it
            float u = (abs(vAt.x) - 2.55) / 1.2, edge = .27 + .08 * u + mix(${number(0.5 * open)}, -.4, life.y) * max(0., 1. - u * u);
            shut = smoothstep(-.03, .03, vAt.y - edge); base = mix(base, mix(${paint('lashes')}, ${paint('skin')} * .9, smoothstep(.08, .14, vAt.y - edge)), shut); glint *= 1. - shut;
        }
    }
    bool skin = kind == 6 || kind == 8 || kind == 9 || kind == 10 || kind == 1 && top < 0. && vMade.y < 0.;
    bool cloth = kind == 1 && !skin;
    if (kind == 4) { rough = shut > .5 ? .3 : .015; } else if (skin) { rough = mix(.24, .11, nail); gloss = .85; } else if (cloth) { rough = .8; gloss = .35; } else if (kind == 7) gloss = .2;
    vec3 s = vSun.xyz * .5 + .5; float light = 0.;
    for (int i = -2; i <= 2; i++) for (int j = -2; j <= 2; j++) light += texture(shadow, vec3(s.xy + vec2(i, j) * .0008, s.z - .0012));
    vec3 all = vec3(1.0000, 0.9047, 0.7758) * 2.6 * light / 25. * lit(base, n, v, SUN) + vec3(0.7379, 0.8796, 1.0000) * 1.1 * lit(base, n, v, BACK) + base * 1.95 * mix(vec3(0.5041, 0.4560, 0.4152), vec3(1.), n.y * .5 + .5);
    if (skin) { float e = dot(n, SUN) - .05; all += base * vec3(.44, .15, .08) * exp(-e * e * 8.) * (.35 + .65 * light / 25.); } // light that goes through the skin
    if (kind == 7) { float shift = .2 * (hairs(way * vec2(3., .3) + 5.) - .5); vec3 t1 = normalize(strand + n * (shift - .08)), t2 = normalize(strand + n * (shift + .18)), hs = normalize(SUN + v), hb = normalize(BACK + v);
        float lightOn = light / 25. * smoothstep(.05, .5, dot(normalize(vNormal), SUN)); all += (vec3(1., .92, .8) * .15 * sheen(t1, hs, 90.) + base * 1.6 * sheen(t2, hs, 22.)) * lightOn + base * .9 * sheen(t2, hb, 24.) * max(0., dot(n, BACK) + .2); }
    if (cloth) all += base * .5 * pow(1. - max(dot(n, v), 0.), 3.); // the fine hairs of a fabric catch light at its edge
    all = clamp(all / 3.14159265 + glint * .85, 0., 1.); seen = vec4(mix(12.92 * all, 1.055 * pow(all, vec3(1. / 2.4)) - .055, step(.0031308, all)), 1.);
}`; };

// Matrices, by columns.
const times = (a, b) => { const r = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) r[4 * i + j] += b[4 * i + k] * a[4 * k + j]; return r; };
const unit = v => { const l = Math.hypot(...v); return v.map(x => x / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const lookAt = (eye, to) => { const z = unit(eye.map((v, i) => v - to[i])), x = unit(cross([0, 1, 0], z)), y = cross(z, x); return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, eye), -dot(y, eye), -dot(z, eye), 1]; };
const colours = look => ({ skin: [look.skin, 8], hand: [look.skin, 9], fist: [look.skin, 10], face: [look.skin, 6], cloth: [look.skin, 1], shoe: [look.shoes, 2], sole: [look.soles, 5], sock: [look.socks, 0], eye: [0xffffff, 4], hair: [look.hair, 7], lash: [look.lashes, 0], mouth: [look.mouth, 0], tie: [look.tie, 0], petalPink: [0xe8648c, 0], petalWhite: [0xf6efe6, 0], petalYellow: [0xf4b63c, 0], heart: [0xc9781e, 0], leaf: [0x4f8a45, 0], board: [0x3b8fc4, 0], band: [0xd9583b, 0], pad: [0x2c3338, 0], bar: [0xb9c2c8, 0], step: [0x8fa9b5, 0], wood: [0xbf9463, 0], ball: [0x7f8fd0, 0], tennis: [0xc9d844, 0], roller: [0x3f9088, 0], rope: [0xd9583b, 0], pack: [0x3a6f94, 0], pocket: [0x2b5472, 0], bottle: [0x8cc6e4, 0], cap: [0x2f6fa8, 0], floor: [SHARED.floor, 0] });
const STILL = { o: [0, 0, 0], x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };

/** A curved plate along z: from this height over the middle, so thick, and so wide and long to each side. */
function plate(low, thick, wide, long) {
    const points = [], normals = [], index = [], N = 12, at = (i, x, y) => { const u = 2 * i / N - 1; return [x, low + y + 1.5 * u * u, long * u]; };
    const face = (a, b, c, d) => { const n = unit(cross(b.map((v, i) => v - a[i]), d.map((v, i) => v - a[i]))), k = points.length / 3; points.push(...a, ...b, ...c, ...d); normals.push(...n, ...n, ...n, ...n); index.push(k, k + 1, k + 2, k, k + 2, k + 3); };
    for (let i = 0; i < N; i++) for (const [[x0, y0], [x1, y1]] of [[[-wide, thick], [wide, thick]], [[wide, thick], [wide, 0]], [[wide, 0], [-wide, 0]], [[-wide, 0], [-wide, thick]]]) face(at(i, x0, y0), at(i + 1, x0, y0), at(i + 1, x1, y1), at(i, x1, y1));
    face(at(0, -wide, 0), at(0, -wide, thick), at(0, wide, thick), at(0, wide, 0)); face(at(N, -wide, 0), at(N, wide, 0), at(N, wide, thick), at(N, -wide, thick));
    return [new Float32Array(points), new Float32Array(normals), new Uint16Array(index)];
}

/** A round strip along y from 0 to 1, for a band that is stretched between two points. */
function tube(thick) {
    const points = [], normals = [], index = [], N = 10;
    for (let i = 0; i <= N; i++) for (const y of [0, 1]) { const a = 2 * Math.PI * i / N, n = [Math.cos(a), 0, Math.sin(a)]; points.push(thick * n[0], y, thick * n[2]); normals.push(...n); }
    for (let i = 0; i < 2 * N; i += 2) index.push(i, i + 1, i + 2, i + 1, i + 3, i + 2);
    return [new Float32Array(points), new Float32Array(normals), new Uint16Array(index)];
}

/** Something round along z, from the middle to both ends: pairs of how far and how thick, with a sharp edge at each. */
function turnedOnLathe(profile, isOneEnded = false) {
    const points = [], normals = [], index = [], N = 20, ring = (z, r, n) => { for (let i = 0; i <= N; i++) { const a = 2 * Math.PI * i / N, [c, s] = [Math.cos(a), Math.sin(a)]; points.push(r * c, r * s, z); normals.push(n[0] * c, n[0] * s, n[1]); } };
    const all = isOneEnded ? profile : [...profile.map(([z, r]) => [-z, r]).reverse(), ...profile];
    for (let i = 1; i < all.length; i++) {
        const [[z0, r0], [z1, r1]] = [all[i - 1], all[i]], long = Math.hypot(z1 - z0, r1 - r0); if (long === 0) continue;
        const n = [(z1 - z0) / long, (r0 - r1) / long], k = points.length / 3; ring(z0, r0, n); ring(z1, r1, n);
        for (let q = 0; q < N; q++) index.push(k + q, k + q + 1, k + N + 1 + q, k + q + 1, k + N + 2 + q, k + N + 1 + q);
    }
    return [new Float32Array(points), new Float32Array(normals), new Uint16Array(index)];
}
/** Five light spokes on each side of a wheel, so that one sees it turn. */
function spokes() {
    const points = [], normals = [], index = [];
    for (const s of [1, -1]) for (let i = 0; i < 5; i++) {
        const a = 2 * Math.PI * i / 5, [c, d] = [Math.cos(a), Math.sin(a)], k = points.length / 3;
        for (const [far, wide] of [[1.6, -0.5], [1.6, 0.5], [5.2, 0.8], [5.2, -0.8]]) { points.push(far * c - wide * d, far * d + wide * c, 2.75 * s); normals.push(0, 0, s); }
        index.push(k, k + 1, k + 2, k, k + 2, k + 3);
    }
    return [new Float32Array(points), new Float32Array(normals), new Uint16Array(index)];
}
/** A ball of the size 1; its bone makes it as large as it is. */
function globe() {
    const points = [], index = [], N = 28, M = 16;
    for (let i = 0; i <= M; i++) for (let q = 0; q <= N; q++) { const a = Math.PI * i / M, b = 2 * Math.PI * q / N; points.push(Math.sin(a) * Math.cos(b), Math.cos(a), Math.sin(a) * Math.sin(b)); }
    for (let i = 0; i < M; i++) for (let q = 0; q < N; q++) { const k = i * (N + 1) + q; index.push(k, k + 1, k + N + 1, k + 1, k + N + 2, k + N + 1); }
    return [new Float32Array(points), new Float32Array(points), new Uint16Array(index)];
}
/** A box with round sides, from -1 to 1: its bone gives the size. */
function cushion() {
    const [points, , index] = globe(), pow = (v, e) => Math.sign(v) * Math.abs(v) ** e;
    return [points.map(v => pow(v, 0.5)), points.map(v => pow(v, 1.5)), index];
}
/** The soft bumps on a disc: rings of small domes on its upper side and one on its edge. The bone makes it about 20 times as wide, and the normals allow for that. */
function bumps() {
    const points = [], normals = [], index = [], N = 8, wide = 20;
    for (const [far, high, many] of [[0, 4.4, 1], [0.17, 4.4, 6], [0.34, 4.4, 12], [0.51, 4.4, 18], [0.68, 4.4, 24], [0.885, 3.65, 30]]) for (let q = 0; q < many; q++) {
        const at = 2 * Math.PI * (q + far) / many, [x, y] = [far * Math.cos(at), far * Math.sin(at)], k = points.length / 3;
        for (const u of [0, 0.7]) for (let i = 0; i < N; i++) { const a = 2 * Math.PI * i / N, c = Math.sqrt(1 - u * u); points.push(x + 0.05 * c * Math.cos(a), y + 0.05 * c * Math.sin(a), high + 0.85 * u); normals.push(c * Math.cos(a) / wide, c * Math.sin(a) / wide, u); }
        points.push(x, y, high + 0.85); normals.push(0, 0, 1);
        for (let i = 0; i < N; i++) { const j = (i + 1) % N; index.push(k + i, k + j, k + N + i, k + j, k + N + j, k + N + i, k + N + i, k + N + j, k + 2 * N); }
    }
    return [new Float32Array(points), new Float32Array(normals), new Uint16Array(index)];
}
/** A box from the floor: its bone is the middle of it on the floor, and the lengths of the bone's sides are its own. */
function box() {
    const points = [], normals = [], index = [];
    for (const [n, u, v] of [[[0, 1, 0], [1, 0, 0], [0, 0, 1]], [[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[-1, 0, 0], [0, 1, 0], [0, 0, 1]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [1, 0, 0], [0, 1, 0]]]) {
        const k = points.length / 3; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { points.push(...[0, 1, 2].map(q => (n[q] + a * u[q] + b * v[q]) / 2 + (q === 1 ? 0.5 : 0))); normals.push(...n); }
        index.push(k, k + 1, k + 2, k, k + 2, k + 3);
    }
    return [new Float32Array(points), new Float32Array(normals), new Uint16Array(index)];
}

/** The lines of a greeting as large as they fit, to be put on the shirt. */
function printed(lines) {
    const c = document.createElement('canvas'), g = c.getContext('2d'), size = Math.min(230, ...lines.map(line => { g.font = '800 100px Arial, sans-serif'; return 80000 / g.measureText(line).width; }));
    [c.width, c.height] = [1024, 512];
    g.font = `800 ${size}px Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = /[\u05D0-\u05EA]/.test(lines[0]) ? 'rtl' : 'ltr';
    lines.forEach((line, i) => g.fillText(line, 512, 256 + (i - (lines.length - 1) / 2) * size * 1.02));
    return c;
}

/** Worked out once for each figure, also when it is seen in two places. */
const people = new Map();

/** Without a background, what is behind the canvas is seen. A gift is the lines on the shirt and the wreath on the head, and may have a whole printed shirt (cloth). */
export function view(canvas, movement, background = [0xe4, 0xee, 0xf0], who = MAN, gift = null) {
    const gl = canvas.getContext('webgl2', { antialias: true }); if (!gl) throw new Error('WebGL 2');
    if (!people.has(who)) people.set(who, { figures: new Map() });
    const made = people.get(who), { figures } = made, COLOURS = colours(LOOKS[who.name]);
    const program = gl.createProgram();
    for (const [kind, text] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, fragment(LOOKS[who.name], who, gift?.cloth)]]) { const s = gl.createShader(kind); gl.shaderSource(s, text); gl.compileShader(s); gl.attachShader(program, s); }
    gl.linkProgram(program); if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) || gl.getAttachedShaders(program).map(s => gl.getShaderInfoLog(s)).join());
    gl.useProgram(program); const u = n => gl.getUniformLocation(program, n), at = Object.fromEntries(['bone', 'camera', 'sun', 'shade', 'colour', 'eye', 'kind', 'glow', 'marked', 'life', 'waist', 'waistX', 'chestX', 'chestY'].map(n => [n, u(n)]));
    const mesh = (bone, look, points, normals, index, made, fibre) => {
        const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
        const [p, n] = [points, normals, made, fibre].map((data, i) => { if (!data) return; const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, bone || i >= 2 ? gl.STATIC_DRAW : gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 0, 0); return b; });
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW);
        return { bone, vao, p, n, count: index.length, colour: linear(COLOURS[look][0]), kind: COLOURS[look][1] };
    };
    const body = made.body ??= new Body(who), solids = made.parts ??= parts(who), figureOf = m => { if (!figures.has(m)) figures.set(m, new Figure(m, body)); return figures.get(m); };
    let figure = figureOf(movement);
    const soft = mesh('', 'cloth', figure.points, figure.normals, body.index, body.made, body.fibre), marks = gl.createBuffer(), round = Array.from({ length: 72 }, (_, i) => i * Math.PI / 36);
    const all = [soft, ...solids.concat(gift?.wreath(who).map(([look, g]) => ['head', look, g]) ?? []).map(([bone, look, g]) => mesh(bone, look, g.points, g.normals, g.index, g.made)),
        mesh('floor', 'floor', new Float32Array([0, 0, 0, ...round.flatMap(a => [62 * Math.sin(a), 0, 62 * Math.cos(a)])]), new Float32Array(round.concat(0).flatMap(() => [0, 1, 0])), new Uint16Array(round.flatMap((_, i) => [0, i + 1, (i + 1) % 72 + 1]))),
        mesh('wall', 'floor', new Float32Array([-30, 0, 0, 30, 0, 0, 30, 128, 0, -30, 128, 0]), new Float32Array([0, 1, 2, 3].flatMap(() => [0, 0, -1])), new Uint16Array([0, 1, 2, 0, 2, 3])), // for a hand that leans on it
        mesh('board', 'board', ...plate(0.05, 1.6, 4.8, 16)), mesh('board', 'pad', ...plate(1.5, 0.45, 4, 13.6)), ...['bandL', 'bandR', 'bandM'].map(n => mesh(n, 'band', ...tube(0.85))),
        ...['weightL', 'weightR', 'weightM'].flatMap(n => [mesh(n, 'bar', ...turnedOnLathe([[4.4, 1.05]])), mesh(n, 'pad', ...turnedOnLathe([[4.4, 1.05], [4.4, 3.4], [5, 4.1], [8.3, 4.1], [8.9, 3.4], [8.9, 0]]))]), mesh('step', 'step', ...box()), ...[1, 2, 3, 4, 5, 6].map(i => mesh('chair' + i, 'wood', ...box())),
        mesh('ball', 'ball', ...globe()), mesh('disc', 'board', ...turnedOnLathe([[1.6, 1], [3, 0.97], [4.5, 0.8], [4.5, 0]])), mesh('disc', 'board', ...bumps()),
        ...Array.from({ length: 6 }, (_, i) => mesh('pole' + (i + 1), 'bar', ...tube(1))), ...Array.from({ length: 14 }, (_, i) => mesh('loop' + (i + 1), 'band', ...tube(0.85))), ...Array.from({ length: 20 }, (_, i) => mesh('rope' + (i + 1), 'rope', ...tube(0.55))),
        mesh('wheel', 'pad', ...turnedOnLathe([[1.9, 7.5], [2.6, 6.8], [2.6, 5.6]])), mesh('wheel', 'board', ...turnedOnLathe([[2.6, 5.6], [2.6, 0]])), mesh('wheel', 'bar', ...spokes()), mesh('wheel', 'pad', ...turnedOnLathe([[14.5, 1.4], [14.5, 0]])),
        mesh('tennis', 'tennis', ...globe()), mesh('roller', 'roller', ...turnedOnLathe([[0.96, 1], [1, 0.9], [1, 0]])), mesh('pack1', 'pack', ...cushion()), mesh('pack2', 'pocket', ...cushion()), mesh('pack3', 'pocket', ...cushion()),
        mesh('bottle', 'bottle', ...turnedOnLathe([[0, 0], [0, 3], [0.6, 3.5], [13, 3.5], [17, 1.5], [18, 1.5]], true)), mesh('bottle', 'cap', ...turnedOnLathe([[18, 1.8], [20, 1.8], [20, 0]], true))];

    gl.bindVertexArray(soft.vao); gl.bindBuffer(gl.ARRAY_BUFFER, marks); gl.bufferData(gl.ARRAY_BUFFER, 4 * body.count, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(4); gl.vertexAttribPointer(4, 1, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, body.place, gl.STATIC_DRAW); gl.enableVertexAttribArray(5); gl.vertexAttribPointer(5, 4, gl.FLOAT, false, 0, 0);
    const SHADOW = 2048, map = gl.createTexture(), frame = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, map); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SHADOW, SHADOW);
    for (const [k, v] of [[gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, map, 0);
    gl.uniformMatrix4fv(at.sun, false, times([1 / 90, 0, 0, 0, 0, 1 / 100, 0, 0, 0, 0, -2 / 390, 0, 0, -0.1, -410 / 390, 1], lookAt([-60, 210, 90], [0, 50, 0])));
    gl.enable(gl.DEPTH_TEST);
    gl.uniform1i(u('print'), 1); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    if (gift) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, gift.cloth ? gift.cloth.flags(who.shirt, gift.words) : printed(gift.words)); gl.generateMipmap(gl.TEXTURE_2D); } else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gift ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.activeTexture(gl.TEXTURE0);
    const isBefore = (wall, eye) => !!wall && wall.z.reduce((sum, v, i) => sum + v * (eye[i] - wall.o[i]), 0) < 0;
    const self = {
        /** How bright the marked muscles are, from 0 to 1. */
        lit: 1,
        /** The breath (how far the chest is out), how much the eyes are shut, and where they look: to the side and up. */
        life: [0, 0, 0, 0], fine: [0, 0, 0, 0],
        /** Marks these muscles, by the names of Muscles.cs. The first four are drawn finer, in the shader. */
        mark(names) { self.fine = ['thighfront', 'buttocks', 'belly', 'sides'].map(n => Number(names.includes(n))); gl.bindBuffer(gl.ARRAY_BUFFER, marks); gl.bufferSubData(gl.ARRAY_BUFFER, 0, body.marks(names)); },
        hasFloor: true, round: -35, high: 10, far: 365, target: [0, 66, 0], zoom: 1,
        /** Another movement of the same body. */
        take(movement) { figure = figureOf(movement); },
        prepare() { figure.prepare(); },
        /** Gives the memory of the picture back. */
        close() { gl.getExtension('WEBGL_lose_context')?.loseContext(); },
        pose(t) { figure.pose(t); for (const [b, d] of [[soft.p, figure.points], [soft.n, figure.normals]]) { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, d); } },
        size(w, h, ratio) { canvas.width = Math.round(w * ratio); canvas.height = Math.round(h * ratio); },
        draw() {
            const { far, target } = self, r = self.round * Math.PI / 180, h = self.high * Math.PI / 180, eye = [target[0] + far * Math.sin(r) * Math.cos(h), target[1] + far * Math.sin(h), target[2] + far * Math.cos(r) * Math.cos(h)];
            const f = self.zoom / Math.tan(13 * Math.PI / 180), near = 10, end = 1500;
            gl.uniformMatrix4fv(at.camera, false, times([f * canvas.height / canvas.width, 0, 0, 0, 0, f, 0, 0, 0, 0, (end + near) / (near - end), -1, 0, 0, 2 * end * near / (near - end), 0], lookAt(eye, target)));
            gl.uniform3fv(at.eye, eye); gl.uniform4fv(at.glow, self.fine.map(f => f * self.lit)); gl.uniform1f(at.marked, self.lit); gl.uniform4fv(at.life, self.life);
            const plane = (o, way) => [...way, -o.reduce((sum, v, i) => sum + v * way[i], 0)], { torso, chest = torso } = figure.bones;
            gl.uniform4fv(at.waist, plane(torso.o, torso.y)); gl.uniform4fv(at.waistX, plane(torso.o, torso.x)); gl.uniform4fv(at.chestX, plane(chest.o, chest.x)); gl.uniform4fv(at.chestY, plane(chest.o, chest.y));
            for (const shade of [1, 0]) {
                gl.bindFramebuffer(gl.FRAMEBUFFER, shade ? frame : null); gl.bindTexture(gl.TEXTURE_2D, shade ? null : map); gl.viewport(0, 0, shade ? SHADOW : canvas.width, shade ? SHADOW : canvas.height);
                gl.clearColor(...(background ? [...background.map(v => v / 255), 1] : [0, 0, 0, 0])); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.uniform1i(at.shade, shade);
                for (const m of all) {
                    if (/^(board|step|ball|disc|tennis|roller|wheel|bottle|chair.|band.|weight.|fist.|pack.|pole.|loop..?|rope..?)$/.test(m.bone) && !figure.bones[m.bone] || m.bone.startsWith('hand') && figure.bones['fist' + m.bone.at(-1)]) continue;
                    if (m.bone === 'floor' && (shade || !self.hasFloor) || m.bone === 'wall' && (shade || !isBefore(figure.bones.wall, eye))) continue; // from behind it the wall would hide the person
                    const { o, x, y, z } = figure.bones[m.bone] ?? STILL;
                    gl.uniformMatrix4fv(at.bone, false, [...x, 0, ...y, 0, ...z, 0, ...o, 1]); gl.uniform3fv(at.colour, m.colour); gl.uniform1i(at.kind, m.kind);
                    gl.bindVertexArray(m.vao); gl.drawElements(gl.TRIANGLES, m.count, gl.UNSIGNED_SHORT, 0);
                }
            }
        },
    };
    self.pose(0);
    return self;
}
