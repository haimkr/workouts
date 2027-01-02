// A greeting for one person around a workout: gift.<name>.<code of the workout>, or gift-w. to be shown by the woman. Only the name is free, short and of letters alone,
// so nobody can put other words on the shirt. The name is in the link and nowhere else. Pure, so it is tested in Node.
const LINK = /^gift(-w)?\.([A-Za-z0-9_-]{2,60})\.(.+)$/;
const MOST = 14;
const NAME = /^(?:[\u05D0-\u05EA]+(?:[ '\u05BE\u05F3-][\u05D0-\u05EA]+)?\u05F3?|[A-Za-z]+(?:[ '-][A-Za-z]+)?)$/;

export const isGiftName = name => name.length >= 2 && name.length <= MOST && NAME.test(name);

/** The name, the code of the workout after it and whether the woman shows it, or null when it isn't such a link. */
export function readGift(text) {
    const [, woman, encoded, code] = LINK.exec(text) ?? [];
    if (!encoded) {
        return null;
    }
    try {
        const name = new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(atob(encoded.replaceAll('-', '+').replaceAll('_', '/')), c => c.charCodeAt(0)));
        return isGiftName(name) ? { name, code, isWoman: !!woman } : null;
    } catch {
        return null;
    }
}

export const writeGift = (name, code, isWoman = false) => isGiftName(name)
    ? `gift${isWoman ? '-w' : ''}.${btoa(String.fromCharCode(...new TextEncoder().encode(name))).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '')}.${code}` : null;

/** The two lines on the shirt, in the language of the name. */
export const wordsFor = name => /[\u05D0-\u05EA]/.test(name) ? ['מזל טוב', `ל${name}`] : ['Mazal tov', name];

/** For a while (since 2027-01-02) the shirts are two flags with a handshake and these words, by the language of the page (flags3d.js), also around the new year. null brings the plain shirt back. */
export const FLAGS = { he: ['ברית', 'אמת'], en: ['Covenant', 'of Truth'] };

/** What everybody's shirt says around the new year, from December 31 to January 2 on this device, and null on every other day. */
export const newYear = day => day.getMonth() === 11 && day.getDate() === 31 || day.getMonth() === 0 && day.getDate() <= 2 ? ['Happy', 'New Year'] : null;
