// Records the lines of lines.json with Google Cloud Text-to-Speech, as one WAV for each. Only for making new files: the page never calls it.
//   TOKEN=$(gcloud auth print-access-token) PROJECT=<project> LANGUAGE=<he or en> node tools/voice/say.mjs <folder> [voice] [names...]
// The service has to be on in the project for as long as this runs. Then make each an MP3 without tags, and put it in page/sound/<language>/.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const LOCALE = { he: 'he-IL', en: 'en-US' };
const [folder, voice = 'Fenrir', ...only] = process.argv.slice(2);
const language = process.env.LANGUAGE ?? 'he';
const lines = JSON.parse(readFileSync(new URL('./lines.json', import.meta.url), 'utf8'))[language];
mkdirSync(folder, { recursive: true });
for (const [name, text] of Object.entries(lines).filter(([name]) => only.length === 0 || only.includes(name))) {
    const response = await fetch('https://texttospeech.googleapis.com/v1/text:synthesize', {
        method: 'POST',
        headers: { Authorization: `Bearer ${process.env.TOKEN}`, 'x-goog-user-project': process.env.PROJECT, 'Content-Type': 'application/json' },
        body: JSON.stringify({
            input: { text }, voice: { languageCode: LOCALE[language], name: `${LOCALE[language]}-Chirp3-HD-${voice}` },
            audioConfig: { audioEncoding: 'LINEAR16', sampleRateHertz: 24000, speakingRate: 1.05 },
        }),
    });
    if (!response.ok) {
        throw new Error(`${name}: ${response.status} ${await response.text()}`);
    }
    writeFileSync(join(folder, `${name}.wav`), Buffer.from((await response.json()).audioContent, 'base64'));
    console.log(name);
}
