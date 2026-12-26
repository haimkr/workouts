// A PDF whose pages are JPEG pictures, with places that open a link. Written by hand, so no library is loaded. Pure, so it is
// tested in Node.
const A4 = [595.28, 841.89]; // in points

const hex = text => `<feff${[...text].flatMap(c => c.length === 1 ? [c.charCodeAt(0)] : [c.charCodeAt(0), c.charCodeAt(1)]).map(n => n.toString(16).padStart(4, '0')).join('')}>`;

/**
 * @param {{title: string, language: 'he'|'en', pages: {jpeg: Uint8Array, width: number, height: number, links: {x: number, y: number, width: number, height: number, url: string}[]}[]}} file
 *   the places of the links are parts of the page, from 0 to 1, from its top left corner
 * @returns {Uint8Array}
 */
export function pdf({ title, language, pages }) {
    const encoder = new TextEncoder();
    const parts = [];
    const starts = [];
    let length = 0;
    const put = part => {
        const bytes = typeof part === 'string' ? encoder.encode(part) : part;
        parts.push(bytes);
        length += bytes.length;
    };
    const object = (number, ...body) => {
        starts[number] = length;
        put(`${number} 0 obj\n`);
        body.forEach(put);
        put('\nendobj\n');
    };
    const stream = (about, bytes) => [`<<${about}/Length ${bytes.length}>>\nstream\n`, bytes, '\nendstream'];
    const [wide, high] = A4;
    const n = value => (Math.round(value * 100) / 100 + 0).toFixed(2); // and never -0.00
    const first = page => 4 + page * 3; // the page, what is drawn on it, its picture

    put('%PDF-1.4\n%');
    put(Uint8Array.of(0xe2, 0xe3, 0xcf, 0xd3, 10)); // so nothing on the way takes it for text
    object(1, `<</Type/Catalog/Pages 2 0 R/Lang(${language})/ViewerPreferences<</DisplayDocTitle true/Direction/${language === 'he' ? 'R2L' : 'L2R'}>>>>`);
    object(2, `<</Type/Pages/Count ${pages.length}/Kids[${pages.map((_, i) => `${first(i)} 0 R`).join(' ')}]>>`);
    object(3, `<</Title${hex(title)}>>`);
    pages.forEach(({ jpeg, width, height, links }, i) => {
        const at = first(i);
        const places = links.map(link => `<</Type/Annot/Subtype/Link/Border[0 0 0]/Rect[${n(link.x * wide)} ${n((1 - link.y - link.height) * high)} ${n((link.x + link.width) * wide)} ${n((1 - link.y) * high)}]/A<</S/URI/URI(${encodeURI(decodeURI(link.url)).replace(/[()\\]/g, c => '\\' + c)})>>>>`);
        object(at, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${wide} ${high}]/Resources<</XObject<</P ${at + 2} 0 R>>>>/Contents ${at + 1} 0 R/Annots[${places.join('')}]>>`);
        object(at + 1, ...stream('', encoder.encode(`q ${wide} 0 0 ${high} 0 0 cm /P Do Q`)));
        object(at + 2, ...stream(`/Type/XObject/Subtype/Image/Width ${width}/Height ${height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode`, jpeg));
    });
    const table = length;
    put(`xref\n0 ${starts.length}\n0000000000 65535 f \n${starts.slice(1).map(start => `${String(start).padStart(10, '0')} 00000 n \n`).join('')}`);
    put(`trailer\n<</Size ${starts.length}/Root 1 0 R/Info 3 0 R>>\nstartxref\n${table}\n%%EOF\n`);

    const file = new Uint8Array(length);
    let at = 0;
    for (const part of parts) {
        file.set(part, at);
        at += part.length;
    }
    return file;
}
