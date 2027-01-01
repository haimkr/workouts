// Finds exercises by a part of their name, and workouts and programs by their name and tags, in both languages. Pure, so it is tested in Node.

/** Other names that people use, beside the one that is written on the page. */
const ALSO = [
    [[6, 46, 57, 76], 'סקווט כריעה squat'],
    [[7, 44, 83], "לאנג' לאנג'ים lunge מכרע"],
    [[60, 61, 62, 65, 111], 'פוש אפ push up press up'],
    [[65], 'פייק pike v הפוך'],
    [[103, 104, 105], 'פול אפ עליות מתח pull up chin up'],
    [[108, 109], 'דיפס dips'],
    [[8, 41, 47], 'דדליפט deadlift rdl'],
    [[9, 42, 52, 56, 58, 77, 79, 81], 'הרמת אגן glute bridge hip raise'],
    [[14, 15, 21, 22, 23, 59, 78], 'פלנק plank'],
    [[31, 32, 33, 37, 49, 51, 55, 80], "קראנץ' בטן crunch abs"],
    [[45, 54], 'רשיאן טוויסט russian twist'],
    [[29], 'מאונטן קליימבר mountain climber'],
    [[26], 'דד באג dead bug חיפושית'],
    [[16], 'בירד דוג bird dog'],
    [[20], 'קט קאו cat cow'],
    [[30], 'סופרמן superman back extension'],
    [[1, 2, 3, 40, 53], 'תאומים calf raise'],
    [[5, 95, 96, 97, 98, 99], 'דלגית חבל קפיצה skipping jump rope'],
    [[69, 72], 'ביצפס יד קדמית biceps curl'],
    [[68, 71], 'כתפיים shoulder press'],
    [[67, 70, 102], 'חתירה row'],
    [[85, 86, 87, 88, 89], 'פואם רולר foam roller'],
    [[12, 43, 84, 112], 'step up סטפ'],
    [[82], 'sit to stand כיסא'],
    [[93], 'המסטרינג hamstring'],
    [[18, 87, 119], 'ארבע ראשי quads quadriceps'],
];

/** What people write for a tag, beside the words of the tag itself. */
const TAGS = {
    'level1': 'קלה מתחילים beginner', 'level2': 'קלה מתחילים beginner', 'level3': 'בינונית', 'level4': 'מתקדמים advanced', 'level5': 'מתקדמים advanced',
    'sport-run': 'ריצה רץ running', 'sport-skate': 'החלקה סקייט skating', 'sport-swim': 'שחייה שחיין swimming', 'sport-climb': 'טיפוס מטפס קיר climbing bouldering', 'sport-aerobic': 'קרדיו cardio',
    'needs-rope': 'דלגית skipping', 'needs-dumbbells': 'משקולת weights', 'needs-pullupbar': 'מתח', 'needs-None': 'ללא without', 'needs-wheel': 'גלגלת גלגול roller rollout', 'needs-spinboard': 'ספינר סיבוב spinner turning board',
};

const FINAL = { ך: 'כ', ם: 'מ', ן: 'נ', ף: 'פ', ץ: 'צ' };

/** Without what people write in different ways: vowel marks, capitals, quotes, hyphens, final letters and doubled letters. */
export const plain = text => text.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase()
    .replace(/['"’‘`״׳]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').replace(/[ךםןףץ]/g, letter => FINAL[letter])
    .replace(/וו/g, 'ו').replace(/יי/g, 'י').trim();

const ending = word => word.length > 2 ? word.replace(/s$/, '') : word;

/** Whether all the words that were written are in the name, each of them in any place and also only a part of it. */
export function fits(number, name, written) {
    const words = plain(written.slice(0, 60)).split(' ').filter(Boolean).map(ending);
    const all = plain([name.he, name.en, ...ALSO.filter(([numbers]) => numbers.includes(number)).map(([, names]) => names)].join(' '));
    return words.every(word => all.includes(word)) || all.replaceAll(' ', '').includes(words.join(''));
}

const OFFERED = 4;
/** The tags that the word being written begins, in the language of the page: first those that begin with it, and none that is already there. */
export function suggest(tags, written, language) {
    const word = written.split(/\s+/).at(-1);
    if (!plain(word)) {
        return [];
    }
    const none = { he: '', en: '' };
    return tags.filter(tag => fitsTags(none, [tag], word) && !plain(written).includes(plain(tag[1][language])))
        .map(tag => tag[1][language]).sort((a, b) => plain(b).startsWith(plain(word)) - plain(a).startsWith(plain(word))).slice(0, OFFERED);
}

/** What was written, with the tag in the place of its beginning: also of two words of it, as in "no eq". */
export function complete(written, tag) {
    const words = written.trim().split(/\s+/);
    let last = 1;
    while (last < words.length && fitsTags({ he: tag, en: '' }, [], words.at(-last - 1))) {
        last++;
    }
    return [...words.slice(0, -last), tag].join(' ') + ' ';
}

/**
 * Whether each word that was written begins a word of the name or of a tag, in any order. Only the beginning, because "easy" in
 * Hebrew is also the end of "weight"; but a letter that is joined before a Hebrew word ("for runners") may be left out.
 * @param {{he: string, en: string}} name
 * @param {[string, {he: string, en: string}][]} tags the key of each, and its words
 */
export function fitsTags(name, tags, written) {
    const words = plain(written.slice(0, 60)).split(' ').filter(Boolean).map(ending);
    const all = plain([name, ...tags.map(([, text]) => text)].flatMap(text => [text.he, text.en]).concat(tags.map(([key]) => TAGS[key] ?? '')).join(' ')).split(' ');
    return words.every(word => all.some(one => /^\d+$/.test(word) ? one === word : one.startsWith(word) || (/^[בהולמכש]/.test(one) && word.length > 1 && one.slice(1).startsWith(word))));
}
