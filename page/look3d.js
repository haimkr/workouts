// How the figures look: every colour in one place, as it is seen (0xrrggbb). The shapes of the man are in body3d.js and those of the woman in woman3d.js.
export const LOOKS = {
    man: {
        skin: 0xd49c74, mouth: 0xc58468, hair: 0xb48e56, brows: 0x7d5c38, lashes: 0x46332b, iris: 0x7c8453,
        shirt: 0x2f7d95, shorts: 0x4f6883, shoes: 0xc8452f, soles: 0xf3efe8, socks: 0xf3efe8, tie: 0x2f7d95,
        arch: 0.3, brow: [0.4, 0.14], apple: 1, lines: 1, sleek: false, nail: 0xdba88c, veins: 0.075, tendons: 0.11, // how high and how thick the eyebrows are, how much the throat stands out, how deep the lines of the face are, and hair that is combed back (shine: the lighter strands in it)
    },
    woman: {
        skin: 0xd8a27c, mouth: 0xb8645c, hair: 0xa3784a, shine: 0xd0a86c, brows: 0x6f4c2e, lashes: 0x2a1c16, iris: 0x6f4d2c,
        shirt: 0x7d4f9e, shorts: 0x36425e, shoes: 0x2f97a0, soles: 0xf3efe8, socks: 0xf3efe8, tie: 0x7d4f9e,
        arch: 0.5, brow: [0.25, 0.09], apple: 0.15, lines: 0.25, sleek: true, nail: 0xe2a596, veins: 0.018, tendons: 0.07, // how much the veins and the tendons of the back of the hand stand out, in centimetres
    },
};
/** For all the figures: the working muscles between the fibres and on them, and the floor. */
export const SHARED = { muscleDark: 0xef771a, muscleLight: 0xff8f23, floor: 0xdcd6ca };
/** The same colour as three fractions of light. */
export const linear = h => [16, 8, 0].map(s => (((h >> s & 255) / 255 + 0.055) / 1.055) ** 2.4);
