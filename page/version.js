/** The folder of the version in an address or in the page itself, such as v-0123456789. */
export const versionIn = text => /\bv-[0-9a-f]{10}(?=\/)/.exec(text)?.[0] ?? null;
