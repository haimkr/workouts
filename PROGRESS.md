# Progress

Read this first in every session, and update it at the end of one.

- **Where it stands:** steps 1 to 3 and 8 of [DESIGN.md](DESIGN.md) §10 are built: the library (143 exercises, the next free number is 145), 122 ready workouts, 15 programs, the code of a workout, and the first page, at https://haimkr.github.io/workouts/. An old link can be updated when an exercise changes.
- **Not checked yet:** a real phone. The sound, the screen that stays on and the lock have to be tried on an iPhone and on Android, and the screen stays on only over https.
- **Built from step 4:** making, changing, saving, sending and backing up workouts, and tabs for each exercise (how, why and for whom, easier or harder).
- **Next, first of all:** listen to the rhythm routines on a real phone: is the count on the beat, does the voice sound free, and does the count down from eight after "Eight more" sound good (its 8, 7 and 6 are cut from the count up). The count is in `page/beat.js`, all its words in `page/sound/beat.mp3` with a table of times that has to change together with it.
- **Also to try on a real phone:** the warm-up before a workout, the PDF, "Build me a workout", and on an iPhone the spoken workout with a locked screen (issue 4).
- **Ideas that wait for a decision:** a program of rhythm routines, a fourth level, a PDF of a whole program, songs in Hebrew and music from free playlists (issues 5, 6, 7, 9 and 10). None is begun.
- **Waiting in GitHub:** two pull requests of Dependabot.
- **Work goes on in the branch `flexibility`,** and a push of it to `main` publishes. Each publish needs a yes of its own.
- **Revisions:** links have been sent to people since 2026-12-26, so the rule in DESIGN §5 holds: an exercise that changes in a way that matters gets a higher revision.
- **How to run:** `tools/docker.sh test`, `page` and `serve`. It downloads no images; see the top of the file for using others.

| Date | What |
| --- | --- |
| 2026-12-25 | Repository created (private), with the plan, the working rules and the scans. |
| 2026-12-25 | The plan was reviewed by several advisors and corrected. Library, code and first page built and tested. |
| 2026-12-25 | Before the first push: files and history read again for anything revealing, licences of others checked, and where the content comes from and the responsibility notice added to the page and the README. |
| 2026-12-25 | Exercises got a revision, and an old link can be updated. Approved and made public, without a license for now. |
| 2026-12-25 | Making and keeping workouts, tabs for each exercise, and three tunes of our own for the spoken workout. |
| 2026-12-25 | A trial of a workout that is heard: voice, beeps and music in one sound that goes on when the phone is locked. |
| 2026-12-25 | After listening: the voice now really explains each new exercise and counts down, the song about training is gone, and the drawing of a hold goes up once and stays. |
| 2026-12-25 | The voice for all the belly and core exercises and the bridge, so every proposed daily workout can be heard. |
| 2026-12-25 | A choice of music behind the voice: two songs in English, a beat without singing, or none. |
| 2026-12-25 | Nine lying belly exercises (crunches, diagonals, bicycle, leg movements), six ready workouts in three levels, a menu, an install button, and use without a connection. |
| 2026-12-25 | With the advice of a UX and a sport adviser (both AI): a new look and first screen, 12 more exercises (some with a step, a ball, dumbbells or a band), 24 ready workouts for belly and for running with filters, and the voice for all of them. |
| 2026-12-25 | A new version of the page loads by itself, also in a tab that was left open, and the install button is at the top. |
| 2026-12-25 | First try on a real Android phone: the voice failed because the open page was from before a publish. The sounds now keep their address. Marking the equipment one has while making a workout. |
| 2026-12-25 | The voice works on a real Android phone. A reminder each time an exercise comes back, and a choice: each exercise a few times in a row (the default, two or three times by the exercise), or in rounds. |
| 2026-12-25 | 29 more ready workouts: 16 with equipment for belly and running, and 13 for the upper body, a new goal. 22 more exercises with drawings and voice, a long band as equipment, and a small share icon wherever a workout is seen. |
| 2026-12-25 | 11 exercises with a balance disc, a chair or a step, and 9 ready workouts with them. |
| 2026-12-25 | Release, a new goal: rolling on a roller and on a tennis ball, stretches and mobility, 10 exercises and 7 ready workouts. |
| 2026-12-25 | The voice says how long each exercise is, "ten seconds more" in every one (it was every second one), and "done" at its end. |
| 2026-12-25 | Three new songs, and all four in turn in one workout. The voice opens with the kind and the name of the workout and when it starts. |
| 2026-12-25 | Five more kinds of rope jumping and three workouts with them. At the bottom of the page: sharing the site, and a link to the project. |
| 2026-12-25 | The buttons that start a workout, alone or with the voice, stay in sight. The name of the song is shown, with a button for the next song, and the person marks which songs are heard. |
| 2026-12-25 | An outdoor gym, a new goal: 13 exercises on a pull-up bar, parallel bars and a bench, and 11 ready workouts, with the voice. A second view beside 13 drawings, and a button to hear each song before choosing it. |
| 2026-12-26 | The README explains what is kept and how sharing works. `main` is protected from deletion and force-pushing. Counting of opens and of started workouts with Cloudflare, from small pages that don't have the workout in their address. |
| 2026-12-26 | The voice in English too. Ten new songs, one of them calm and only for release, and all of them by genre. The voice says that the set or the exercise is over and that now is a rest. In the picture of a workout, small arrows go through its exercises. The back bends in crunches, the figure is larger, and each explanation has a small picture of the parts of the body that work. |
| 2026-12-26 | A tap on the picture of an exercise opens all about it over the page, with arrows to the next one. Six more songs with men, groups and a choir, two of them silly, with animals; the songs of the one singer come only every third time. |
| 2026-12-26 | Equipment as tags: beside each exercise and workout, and to mark several at once in the list and in the editor, with "mark all" and "clear". |
| 2026-12-26 | A workout opens at its top, and going back returns to the same place in the list. The start buttons are right under the picture. The drawing of a running workout leaves its buttons in sight. |
| 2026-12-26 | Building a workout has its own place in the menu, and a new one is kept while the page is open. |
| 2026-12-26 | A list of all the exercises, and each can be practised alone with the clock, the voice and the music. The front view of a squat is drawn again: the knees stay over the feet. |
| 2026-12-26 | All the drawings were reviewed against their texts, and about forty were corrected. Two chase songs in trance with a few spoken words. The songs are mixed in another order each time, and a genre doesn't come twice in a row. |
| 2026-12-26 | A small beetle at the top opens a form for reporting a mistake, in the language of the page, and the version is written at the top. The top bar and the start buttons are always on the screen, and the list of songs is closed until it is opened. An exercise alone takes its own time: a few hard repetitions or a hop on one leg are short. |
| 2026-12-26 | A trial: the squat, with and without a dumbbell, is worked out in space and seen half from the side, in one figure instead of two. Two more songs in trance, one with dogs and one with ants. |
| 2026-12-26 | A fuller figure in all the drawings, with joints, a face, hands and shoes. Each drawing was compared with its text and corrected (hands in crunches, palms, grips, the row under a low bar), and the marked muscles come from the list of the parts that work. From the front the legs are as long as from the side, and the picture of an exercise is larger on a phone. |
| 2026-12-26 | Smaller shoes, and bare feet in the exercises on a mat; a foot that bends at the toes; in the exercises on the knees the shins and the feet rest on the floor. A line about shoes, bare feet and socks where it matters. |
| 2026-12-26 | The trial of drawings in space goes on with three more: the reverse lunge, the seated twist and the squat with a band. One larger figure in place of two small ones. |
| 2026-12-26 | Eight more in space, where it fits: step up, step down, step-up on a bench, stand up from a chair, squat on a disc, one leg stand on the floor and on a disc, and also the twist with a dumbbell. The step, bench, chair and disc have depth. |
| 2026-12-26 | For a television: "Large screen" in any workout that runs, for a phone that projects its screen, and a trial of one family workout as a video that the browser sends to the television (not published). The screen stays on with the voice too. |
| 2026-12-26 | Decided: no videos for a television. They are heavy, have to be made again after each change, and can't show a workout that a person has just made. The large screen with the phone's own projection takes their place (DESIGN §7). |
| 2026-12-26 | Eight stretches and movements without equipment (chest, upper back, shoulders, side, inner thigh, buttock, front of the thigh, calf), three workouts with them, and the goal is now called "Flexibility and release". |
| 2026-12-26 | Five running drills in place (marching, easy run, heels to the buttocks, high knees, skips) and a warm-up with them. No advice on a personal running style (DESIGN §4). |
| 2026-12-26 | Projecting a phone to a television works. The large screen got small buttons at its edge (close, pause, skip, next song), and the songs an address of their own: "next song" failed in a workout that was open while a new version was published. A song that doesn't come is now left out by itself, and another one is heard. |
| 2026-12-26 | A ready challenge, "Plank before lunch": four planks of a minute with a rest, and a side plank. |
| 2026-12-26 | A new kind of ready workouts, strength for skaters: six, done at home, from the exercises that were already here. |
| 2026-12-26 | The sound of a workout is prepared about four times quicker, the name on the screen is always that of the song that is heard, and "plank" is said with a hard P (nine lines recorded again). The opening of a spoken workout takes at most half a minute, the voice says how long each rest is, and a long exercise has a word in the middle. An exercise of two sides is one set, with five seconds to turn over. The buttons have depth, a light texture and a space between them. Preparing the sound shows how far it is, and on a slow connection a song no longer begins again from its start; new songs come in the background. A help page, and a small sign on a device that isn't counted. Three songs about jackals, a list of the songs beside their files, and a new sound no longer makes the phone bring all the others again. |
| 2026-12-26 | Exercises are found by a part of their name, in both languages and by common other names, in the list and while building a workout, where there is also a choice of level. A workout that was finished is written under "Mine", only in that browser, and can be deleted. Two new goals: the whole body (six workouts, three levels) and a warm-up (three), all without equipment and with the voice. Health wording was checked again: two texts were corrected, sources were added, and what has none is listed (DESIGN §4). |
| 2026-12-26 | A whole program in one short link: a few workouts a week for a few weeks, that grow with time (DESIGN §5). The page keeps the place, shows the next workout, also on the first page, and has an editor for programs and three ready ones. The code is packed, so three workouts take about as many characters as one did. Whoever gets a link is told that the sender chose the exercises. A trance song for coders, "Push More". |
| 2026-12-26 | Version 2 of the code is now also for one workout (DESIGN §5): shorter links, and the same packing as a program. Links of version 1 keep working and become short when they are opened. |
| 2026-12-26 | Clearer for someone who is here for the first time: buttons that say what is sent, "App" with a short explanation instead of "Install", and a speech bubble for ideas, wishes and mistakes, with the same words in both forms. What is sent says that these are common exercises and not a personal plan. |
| 2026-12-26 | Planned, not built: "Add to a workout" and "Add to a program" (DESIGN §7). Why there are no videos for a television is in DESIGN §7 too. |
| 2026-12-26 | "Add to a workout" in the details of an exercise and "Add to a program" in a workout, with undo; whoever has none yet can make one with it inside. Ideas that wait are now GitHub issues. |
| 2026-12-26 | Exercises by muscle: a drawn body, front and back, on which a part is chosen, or by its name. |
| 2026-12-27 | A workout as a PDF, with every position of each exercise and a QR code. Not tried on a real phone. |
| 2026-12-27 | "Build me a workout": four questions and a workout by fixed rules, which can become a four-week program. 11 more ready programs, with what each needs. Not tried on a real phone. |
| 2026-12-27 | 13 more exercises, most for the upper body: without equipment, with a backpack (new equipment), with dumbbells, and on the bars; with drawings and the voice. Eight ready workouts and a program with them. "Only without equipment" is now a choice of its own beside the equipment. Published; not tried on a real phone. |
| 2026-12-27 | Exercises that suit a warm-up are marked, and the list can show only them. "Build me a workout" chooses its warm-up from them, a different one each time. Published; not tried on a real phone. |
| 2026-12-27 | A warm-up that can be put before any workout and before those of a program: a quiet one, or running in place. Published; not tried on a real phone. |
| 2026-12-27 | Rhythm routines with a count on the beat: 10 ready ones, numbered by how hard they are, 4 exercises with the feet on a wall (139-142). The count fits 19 songs, those in which the drum is clearly on the beat. The voice was recorded again after listening: lower, and not squeezed. Published; not tried on a real phone. |
| 2026-12-27 | After a try on a real Android phone: "Eight more" was followed by thirteen numbers, and now by eight, down to one. Routines begin with trance and club songs, with a choice of their own. The foot keeps its shape in "Knee to the chest from the wall". The exercise is now called "ברכיים לחזה מהקיר", because "ברך" didn't sound right. Not published yet. |
| 2026-12-27 | Two exercises to the sides with the legs on a wall (143, 144), drawn in space, and a routine with them. "Build me a workout" can also make a rhythm routine. Not published yet, and not tried on a real phone. |
