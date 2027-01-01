// The push-up challenge: a test of the most you can do, a plan that fits the result, and the first workout two days later. Only data.
export const STEPS = [
    { id: 'pu-1', chapter: { en: 'The challenge', he: 'האתגר' }, say: { en: 'How many push-ups can you do at once?', he: 'כמה שכיבות סמיכה אפשר לעשות ברצף?' } },
    { id: 'pu-2', say: { en: 'The push-up challenge builds a plan around your number.', he: 'אתגר שכיבות הסמיכה בונה תוכנית לפי המספר הזה.' }, press: 'main a[href="#challenge"]', opens: '#challenge' },
    { id: 'pu-3', say: { en: 'Pick the kind that suits you, like push-ups on the knees.', he: 'בוחרים את הסוג שמתאים, למשל על הברכיים.' }, press: { text: { en: 'Push-up on the knees', he: 'שכיבות סמיכה על הברכיים' } }, now: true },
    { id: 'pu-4', chapter: { en: 'The test', he: 'המבחן' }, say: { en: 'It starts with a test. Do as many as you can, at your own pace.', he: 'מתחילים במבחן: כמה שיותר, בקצב שלכם.' }, point: { text: 'challengeTestStart' } },
    { id: 'pu-5', say: { en: 'Already know your number? Write it down.', he: 'כבר יודעים כמה? כותבים את המספר.' }, press: { text: 'challengeKnown' }, now: true, shows: 'input[type=number]' },
    { id: 'pu-6', say: { en: "Let's say, twelve.", he: 'נניח, שתים־עשרה.' }, write: { in: 'input[type=number]', text: '12' }, now: true },
    { id: 'pu-7', chapter: { en: 'Your plan', he: 'התוכנית' }, say: { en: 'Keep it, and your plan is ready.', he: 'שומרים, והתוכנית מוכנה.' }, press: { text: 'challengeKeep' }, check: 'planned', shows: '.challenge-next' },
    { id: 'pu-8', say: { en: 'Six workouts in two weeks, and then a new test.', he: 'שישה אימונים בשבועיים, ואז מבחן חדש.' }, point: '.challenge-weeks li.is-now' },
    { id: 'pu-9', say: { en: 'Today was the test, and that is enough. Now rest.', he: 'היום היה מבחן, וזה מספיק. עכשיו נחים.' }, point: '.challenge-next .message' },
    { id: 'pu-10', chapter: { en: 'Two days later', he: 'כעבור יומיים' }, days: 2, say: { en: 'Two days later, your first workout waits on the Today page.', he: 'כעבור יומיים, האימון הראשון מחכה בדף היום.' }, press: 'nav a[href="#"]', now: true, shows: 'main a[href="#challenge"]' },
    { id: 'pu-11', say: { en: 'Open it, and see every set and how many to do.', he: 'פותחים, ורואים כל סט וכמה לעשות.' }, press: 'main a[href="#challenge"]', now: true, opens: '#challenge', then: '.challenge-steps li' },
    { id: 'pu-12', say: { en: 'Then press Start, and go.', he: 'ואז לוחצים על התחלה, ויוצאים לדרך.' }, point: { text: 'start' } },
];
