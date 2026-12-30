// How the figure looks: every colour in one place, as it is seen (0xrrggbb). The shapes of the body, the face and the hair are at the top of body3d.js.
export const LOOK = {
    skin: 0xd49c74, mouth: 0xc58468, hair: 0xb48e56, brows: 0x7d5c38, lashes: 0x46332b, iris: 0x7c8453,
    shirt: 0x2f7d95, shorts: 0x4f6883, shoes: 0xc8452f, soles: 0xf3efe8, socks: 0xf3efe8, floor: 0xdcd6ca,
    muscleDark: 0xef771a, muscleLight: 0xff8f23, // the working muscles, between the fibres and on them
};
/** The same colour as three fractions of light. */
export const linear = h => [16, 8, 0].map(s => (((h >> s & 255) / 255 + 0.055) / 1.055) ** 2.4);
