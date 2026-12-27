# Workouts: design

A library of exercises with moving drawings, and a page for the phone where a workout is one short link. No account, no server.

- **Status:** steps 1 to 3 of §10 are built and the page is at https://haimkr.github.io/workouts/. See [PROGRESS.md](PROGRESS.md).
- **"The private program"** below is a separate program of mine that already has these exercises and will use this library.

## 1. What I want

- See a workout on the phone while training, with the moving drawings and the clock.
- Make a workout in the private program, and also on a general page that needs no account, server or storage service.
- Both use the same library of exercises (a DLL). It is public, because that is simpler (§3).
- Room for many more kinds of workouts than belly and core.
- A workout is one short link. Sending the link sends the workout.
- Editing a workout makes a new one.
- A collection of proposed workouts in the public repository.

## 2. The parts

| Part | What it is | Where |
| --- | --- | --- |
| **Library** | C#, no dependency on the private program, a database or Blazor: exercises, texts (Hebrew, English), drawings, the code of a workout, the steps of the clock | Public repository |
| **The private program** | Uses the library instead of its own exercise code; makes, keeps and ticks workouts | Private repository, as today |
| **Page builder** | A small console program that uses the library and writes the page's files | Public repository |
| **Public page** | Ready files only: HTML, CSS, JavaScript and one data file with all exercises, texts and drawings | Built from the public repository by GitHub Actions, shown by GitHub Pages |
| **Collection** | Proposed workouts, each a name, a kind and a code | One file in the public repository |

- **The page doesn't load the DLL.** Running .NET in the browser means some megabytes at the first visit. The builder uses the DLL once, at build time, so the exercises are still written in one place.
- **What is written twice:** reading the code of a workout, in C# and in JavaScript. The same list of example codes ([tests/codes.json](tests/codes.json)) tests both sides. The clock is only in JavaScript for now, and the workouts of the day are written into the data file by the builder.
- **All the page's files but `index.html` are in a folder named by their content,** so a browser never mixes two versions.

## 3. One repository, and how the private program uses it

- **Why public:** the page shows the drawings and texts to anyone in any case, so a private library would hide only the code that draws them. In one public repository an exercise and the page change together, GitHub builds and publishes the page, and nobody needs a token.
- **The private program stays private,** and takes the library as a **git submodule**: a folder that points at one exact version of the public repository, used with an ordinary `ProjectReference`. It works in the Docker build and in the Windows build, without publishing a package.
- **The price:** a changed exercise reaches the private program in two steps, first the public repository, then moving the submodule to the new version.
- **NuGet only if someone else wants the library.** On nuget.org a package can be hidden but not really deleted; GitHub Packages needs a token to download even a public one.
- **A license is not decided** (§11). Without one, others may look at the code but have no permission to use it.

## 4. A workout

- A name, a kind (a label only), a number of rounds, and steps in order. The same exercise can appear twice.
- **A step:** an exercise, by seconds or by repetitions, and the rest after it. One amount and one rest for the whole workout, and a step may have its own.
- **What an amount means:** seconds are the whole step, both sides together; repetitions are of each side. This can't change later, because sent links depend on it.
- **Rest** comes after every step but the very last of the workout, so the rest of the last step is the one between rounds.
- **Sides:** each exercise says how its sides change: not at all, at every repetition, or halfway. Halfway is one set of two sides: the clock counts each side by itself, and between them there are five seconds to turn over, which are added to the time of the step. There is no rest there, because one side rests while the other works.
- **Ready workouts** (`ReadyWorkouts`): 94, each with a name, a line about it, a goal, a level and its own times, from about 5 to about 20 minutes.
  - **Belly** (21): lying on a mat, small crunches or an easy movement first, then diagonals and legs, and a plank to finish. One is a challenge: four planks of a minute and then a side plank. It keeps its order, and the choice of the order isn't shown there.
  - **Strength for running** (33): standing first and then on the floor, so nobody gets up and lies down all the time. Two of them are for before a run: light movement, and running drills in place.
  - **Strength for skaters** (6, two of each level): at home and without the skates or any equipment. Squats and lunges, the side of the hip, one leg at a time, and a plank. Among 191 inline skaters, age, sex and how often they skate went with balance more than the strength of the hip did ([2025](https://pmc.ncbi.nlm.nih.gov/articles/PMC12452686/)), and we found no study of strength exercises for skaters, so the choice is our judgement and nothing is promised.
  - **Upper body** (13): push-ups on the wall, on the knees, in full and in a pike, and after a push usually comes work for the back. Without equipment there is little to pull with, so there it is pulls lying on the belly; a long band or dumbbells give more.
  - **Flexibility and release** (10): stretches, easy movement, and slow rolling on a roller or a tennis ball. All of one level, once through. A stretch is held for half a minute on each side, which is our own judgement.
  - **Outdoor gym** (11): with a pull-up bar, parallel bars and a bench. Pulling and pushing take turns, with long rests and short work. Two are for those who can't do a pull-up or a dip yet, and one is for a stop in the middle of a run. They go by the kind of equipment, not by the place, since no two gyms are the same. The machines are left out: they differ by maker, and each has a sign.
  - No exercise is harder than the level of the workout. 53 need equipment: the bars and the bench, a release roller, a tennis ball, an exercise ball, a loop band, a long band, a step, dumbbells, a rope, a balance disc or a chair. Balance and step exercises are for healthy adults too: they are not a treatment, and the page doesn't say so.
  - The workout of the day is one of those that need nothing, in turn, for the goal and the level that were chosen. For the outdoor gym, where all of them need its bars and benches, it is one of them all.
  - The choice, the order and the times are our judgement, with the advice of an AI in the role of a coach. The page says that no professional checked them, and promises nothing about injuries or speed: what we found about that is mixed, and we read only summaries of it.
- **What we found about these** (from summaries of reviews, not from the papers in full):
  - Balance exercises: fewer ankle sprains in sport, about 46% in one review of 8 studies ([2018](https://pubmed.ncbi.nlm.nih.gov/30038824/)), mostly shown for people who had one before ([2015](https://pubmed.ncbi.nlm.nih.gov/24831756/) is unsure about the others).
  - Exercise programs for endurance runners: no clear effect on injuries in general, and perhaps some with supervision ([2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC11127851/)). So the page promises nothing about it.
  - Warm-up: it helped in 79% of what was measured in a review of 32 studies of performance ([2010](https://pubmed.ncbi.nlm.nih.gov/19996770/)), and whether it prevents injuries in adults isn't settled ([2006](https://pubmed.ncbi.nlm.nih.gov/16679062/)). So the warm-ups say when to do them, and promise nothing. Their exercises and length are our judgement, and so is which exercises are marked as suiting a warm-up (`WarmUps.cs`): easy movement without equipment, nothing that is held.
  - Calf raise with a bent knee: the upper calf muscle works a little less and the deep one about the same ([1995](https://pubmed.ncbi.nlm.nih.gov/7498381/)), and the difference may be too small to matter ([48 people, 2012](https://pubmed.ncbi.nlm.nih.gov/22190157/)). The page says "a little".
  - Strength twice a week or more, for all the large muscles, is the general advice for adults ([NHS](https://www.nhs.uk/live-well/exercise/physical-activity-guidelines-for-adults-aged-19-to-64/)). It is why there is a goal of the whole body.
  - Still without a source of our own: that a chin-up is easier than a pull-up for many, that slow ways down lead to a first pull-up, that a leg that goes numb on a ball is a reason to move it, and the list of signs to stop at in the safety text. They are common and careful advice, and are written as such. We found hospitals and clinics that give the same signs, and not one official list.
  - Rolling: a little more movement in the joints after it and after some weeks, though not in the ankle ([2022](https://pubmed.ncbi.nlm.nih.gov/35616852/)); no difference in performance ([2022](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9517147/)). A tennis ball under the foot is hardly studied: 12 people, no change. We found no comparison of a smooth roller with one with bumps; that the second presses harder is our own judgement.
  - Stretching: more range of movement, at once and over weeks, and strength exercises do the same; the experts of a consensus don't advise it for preventing injuries, for quicker recovery or for posture ([2025](https://pubmed.ncbi.nlm.nih.gov/40513717/), and the [university's summary](https://www.uni-bayreuth.de/en/press-release/scientific-recommendations-stretching)). A review of 11 studies found no clear difference between strength exercises and stretching in range ([2021](https://pubmed.ncbi.nlm.nih.gov/33917036/)). For a lasting change [their announcement](https://www.eurekalert.org/news-releases/1110660) speaks of three times two minutes for each muscle, much more than our workouts have, so the page promises no lasting change.
  - Running drills (high knees, heels to the buttocks, skips): we found no study of what they alone do, so they are shown as a warm-up and as practice. **We don't correct anyone's running style:** the page can't see how a person runs, a review doesn't advise uninjured people who land on the heel to change it ([2020](https://pubmed.ncbi.nlm.nih.gov/31823338/)), and quicker steps lower the load of landing, but only two trials showed fewer injuries ([2022](https://pubmed.ncbi.nlm.nih.gov/35128941/)).
  - Outdoor gyms: small gains in strength of the arms and the legs in a review of 14 studies, mostly of older adults ([2026](https://pubmed.ncbi.nlm.nih.gov/41810291/)). We found no study that compares ways to reach a first pull-up; slow ways down and rows are common practice, and the order is our judgement.
  - Dips: in a dip behind the back on a bench the shoulder went to the end of its range, and on parallel bars to about 88% of it ([2022](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9603242/)). It measured movement, not injuries. So we have dips only on bars, down to a right angle, and not the one on a bench.
  - Bare feet: 10 of 19 runners who changed to very thin shoes had more signs of stress in the bones of the foot after 10 weeks, more than those who kept their shoes ([2013](https://pubmed.ncbi.nlm.nih.gov/23439417/)). That is about running, and we found no study of beginners who hop barefoot. So the page says to get used to it slowly, and doesn't say that it is dangerous.
- **A focus is only more of one kind.** Two small studies with electrodes found no exercise that works only the upper or the lower part of the belly muscle ([4 men, 1993](https://pubmed.ncbi.nlm.nih.gov/16558218/); [8 adults, 2003](https://pubmed.ncbi.nlm.nih.gov/12930172/)), and other studies differ. Six weeks of belly exercises alone didn't reduce belly fat ([24 adults, 2011](https://pubmed.ncbi.nlm.nih.gov/21804427/)). The page says both.
- **The workout of the day** is one of the six in turn, by the person's own date.

## 5. The code in the link

**Version 2 is what is written now,** for one workout and for a program: `2.`, the packed bits, and a `z`. It says the same as version 1 in about two thirds of the characters (next part: how it is packed). The library writes it too.

    https://<page>/#2.<packed>z

**Version 1 is only read.** Links that were sent with it work for ever, and the shared examples check it. When one is opened the address becomes the short one, and so do the workouts that were kept with it. It is also the easiest way to see what is in a code:

    https://<page>/#1.c.s40p20.3.5-12r10-7s60p30-21.z
                    | | |      | |                  the end mark
                    | | |      | the exercises in order, some with their own amount or rest
                    | | |      rounds
                    | | 40 seconds (s) or repetitions (r), and 20 seconds of rest (p)
                    | kind, one letter
                    version of the code

- A name is optional, between the rounds and the exercises: `n` and the name in base64url, so the link has only plain characters.
- **The end mark:** a link that was cut on the way is broken, and doesn't open another workout.
- **One way to write each workout.** Everything else is refused: a leading zero, an amount that repeats the default, other digits. The page takes away only what a message adds around a code (spaces, a full stop, direction marks).
- **Limits:** 700 characters, 30 steps, 5 to 1800 seconds, 200 repetitions, 600 seconds of rest, 20 rounds, 2 hours in all. A name is up to 40 characters: plain Latin, Hebrew letters and a few marks, with no hidden or direction characters.
- **Every exercise has a fixed public number,** the value in the C# enum. It never changes and is never given to another exercise. A published exercise is never deleted. Its texts, level, usual amounts and drawing may be corrected. It may also be marked as not recommended, with the reason and a newer exercise to do instead: it isn't proposed any more, and an old link with it still works. A link keeps the amounts it was sent with. A different exercise gets a new number. The names in the enum don't change either, because programs store them.
- **An old link says what changed.** Each exercise has a revision, a number that goes up when a person with an old link should know: it changed in a way that matters, or isn't recommended any more. A step keeps the revision its maker saw (`14v2`; without it, 0). When there is a newer one, the page says so before the start, and for each exercise offers to replace it or to keep it, and makes an updated link. A kept exercise isn't asked about again until it changes again; that it isn't recommended is still written in its details.
- **A later version of the code** or an unknown exercise says so and asks to refresh the page.
- **After the `#`:** a browser doesn't send that part to the server.
- **The address is as permanent as the code:** changing the name of the repository would break every link that was sent. So the name is final before the page is public.
- No date, no person and no health data. The link is also the backup of a workout.

### A program in one link

A few workouts for a few weeks, that can be shared and kept like one workout, also by a coach with a whole group.

    https://<page>/#2.<packed>z

- **What is in it:** a name, 1 to 12 weeks, up to 6 different workouts, their order in a week of up to 7, and how it gets harder: from one week on, so many more seconds in each exercise (on each side of one that has two), so many more rounds, or both. The same week comes again every week. A workout that would grow over the limits of a workout stays as it was.
- **It is packed:** each number takes as many bits as it needs, a common letter of a name takes five, and six bits make one character of the link. With our own ready workouts and Hebrew names, the whole link of a program of three workouts is about 150 characters and of six about 230 (290 with the longest). Written like the code of a workout it would be 317 and 521. One workout is packed in the same way.
- **Safe on the way:** two characters at the end come from all the others, and there is one way to write each program. A link that was cut, or in which one letter changed, doesn't open. The last character is always a `z`, because a message may leave a dash at the end out of the link.
- **Room for later:** the code says what is inside (now only a program) and whether something more comes after it. A page that doesn't know what it finds asks to refresh.
- **What a page from before does:** it says that the link is from a newer version and asks to refresh. With a connection it finds the new version by itself, so this is rare. That is what the number at the start is for.
- **No days of the week and no dates:** "the next workout" and not "Sunday". Who missed a day goes on from the same place.
- **The place in a program is only on the phone,** and not in the link: whoever gets it begins at the start. What was done is kept apart from the place: a workout of the program that was finished is marked as done and moves it on, and each workout of the week also has a button that marks it or takes the mark back. Moving on or back by hand marks nothing. A program that was kept before there were marks begins without them.
- **Changing a program makes a new one,** as with a workout. Whoever has the old link keeps the old program. So a coach who changes something sends a new link.
- **Whoever sends it is responsible for the choice.** A program or a workout that isn't one of ours says that the sender chose the exercises and that the page didn't check that they suit the person, beside the usual safety text.
- **Ready programs:** 15 of four weeks, made of ready workouts: without equipment, with a chair, a backpack, dumbbells or a band, and three for an outdoor gym, one after the other. Each shows what it needs, and the list can be narrowed by goal and equipment. The choice, the order and the growth are our judgement, and the page says so and promises no result.
- `Packed.cs` and `ProgramCode.cs` in C# and `packed.js` and `program.js` on the page do the same, and `tests/programs.json` holds both to the same answers. A list of common times or letters never changes, because old links are read with it.

## 6. Making, editing and keeping

- **Not only the proposed workout:** I also want to put together and edit my own belly workout. On the page this is step 4, and in the private program it comes after step 5.
- **Editing never changes an existing workout:** saving makes a new one with its own code. So a link that was sent always opens the same workout. The new one can keep the name with a number after it, and the old one can be deleted from the list.
- **What I did:** a workout that was finished (also without the voice) is written under "mine": the day, the workout and the minutes. Only in this browser, up to 300, and each line or all of them can be deleted. No goals, no days in a row and no reminders: it is a list and not a judge. It isn't in the copy of the workouts.
- **On the page:** workouts and ticks stay in that browser. Clearing its data or changing the phone loses them, so there is "copy all my workouts" and "bring them back". An iPhone may clear a site that isn't on the home screen.
- **In the private program:** workouts are kept in the person's own database, and a workout can also be brought in by pasting a link.
- **From the private program to the phone:** a link and a QR code beside each workout, and a button in the morning email for the workout of the day.
- **Ticks on the phone don't come back to the private program** in the first version. A later option is a file in the person's own Google Drive. A server only if something shared by a group is wanted.

## 7. The page

- **A menu on every page** (at the bottom on a phone): today, ready workouts, mine. Making a workout is the first button in "mine".
- **The first screen invites, and isn't a form:** one line about what this is, belly or strength for running, a level, and one card with a moving drawing, a few facts, the short safety note and one large start button, all without scrolling on a common phone. The rest is below: listening, the exercises, more workouts, installing.
- **Thirteen exercises are worked out in space**, only where both the depth and the direction of the knees or the chest matter (the four squats, the reverse lunge, up and down a step or a bench, standing up from a chair, the two one leg stands and the two seated twists). The step, the bench, the chair and the disc are drawn in space too. Eight more are seen from above, because from the side their turn or bend is hidden: the diagonal crunch, the side heel reaches, the bicycle, the shoulder taps, the back turn on all fours, and three on a wall (140, 143, 144). The other planks, crunches, push-ups and bridges stay from the side, which shows best if the back is straight; the pull-ups keep a view from behind, for the width of the grip: each joint has a depth too, and it is seen half from the side, so one figure shows both how deep it goes and which way the knees go. The result is the same flat drawing.
- **A second view only where the side hides something:** which way the knees go, a level pelvis, or how wide the grip is. The others that need one have it, in the same drawing, so both move together. Two figures make each smaller, so the others have one view, and a small picture in a list shows only the side.
- **The figure** is framed closely, so that it is large on a phone. Its back bends where a real one does: in a crunch the lower back stays on the floor and the chest curls up.
- **The figure has the shape of a person:** a thigh is thicker than a shin, there is a face, hands and shoes, and knees, elbows, ankles and wrists are drawn where the limb bends. It stays a flat drawing made by our own code. A limb is one still shape that is moved and turned, so it costs little; all the data of the page is about 390 KB compressed, and was about 205 KB.
- **What the drawing shows is what the text says:** fingertips beside the ears and not behind the neck, hands under the lower back, a flat palm on a floor or a wall, a fist on a bar or a weight, and the face up under a low bar.
- **Shoes or bare feet:** on a mat, in stretches, balance and rolling the feet are bare; with weights and bands, on a step, in jumps, in the rope and in the outdoor gym there are shoes. A foot is about 15% of the height, and it bends at the toes when the heel comes up. For 7 kinds of jumps the page says that shoes are better, and where the feet push against the floor it says that socks may slip (`Footwear.cs`).
- **The orange marks come from the same list as the small picture of the body** (the parts that do most of the work), and are at the right side of the limb: front or back of the thigh and the arm, belly, sides or back. A part that this view hides isn't marked.
- **One figure for everybody.** A choice of figures was considered and put off: it would make the data larger or add a setting, and it doesn't show the movement better.
- **Where an exercise is felt** is shown in its explanation, on a small front and back of the body, and in words (`Muscles.cs`). It is general anatomy, not a measurement.
- **All the exercises of a workout can be seen in its picture,** with small arrows on its sides and the name under it, without scrolling to the list. A tap on the picture opens all about the exercise over the page, and a button in its corner stops the movement.
- **From one workout of today to the next** with two arrows in its card, beside the words "today's workout". No swiping: at the edges of the screen a phone takes it for going back.
- **Building a workout has its own place in the menu.** A new one that isn't saved yet is kept while the page is open, and the menu goes back to it.
- **One exercise alone.** Beside the ready workouts there is a list of all the exercises. "Practise" opens one as a small workout of its own, two or three sets as it says, with everything a workout has: the clock, the voice that explains, the music and a link to send. The panel that opens from a picture has the same button.
- **The order of a list is from easy to hard,** of exercises and of ready workouts (and there the shorter first). In the list of exercises one can also choose hard to easy, or by name.
- **Equipment is tags.** Each exercise and each ready workout shows a tag for every thing it needs. In the list one marks all that one has, as many as one wants, and sees the workouts for which that is enough; "no equipment" is a tag too. The same tags, with "mark all" and "clear", are in the editor.
- **A song can be heard before it is marked:** the button beside it plays from its 30th second.
- **Only one drawing moves by itself.** The lists have still ones. A tap stops it, and opening an exercise stops it too.
- **The ready workouts** are chosen by goal, length, level and equipment.
- **An idea, a wish or a mistake** goes through the small speech bubble at the top of every page, and through a button with words at the bottom and in the help, to a short Google form in the language of the page, which opens in its own tab. The page writes in it only the place, the exercise on the screen and the version, and the person sees that before sending; never the name of a workout that a person made up. No sign-in and no address. Under the name of the site, at the top, is the version and when it was published, so a picture of the screen shows it too.
- **A new version loads by itself.** Whenever the page is opened, comes back to the screen, comes back from the history or goes to another of its pages, it asks the server for its version and loads the new one. It waits while someone trains, makes a workout or has a spoken workout ready, and loads it on the next page. An old page whose files are gone asks for itself again, once.
- **The recorded sounds have their own addresses,** one for the voice and one for the songs, and each changes only when its sounds do. A running workout brings its next song only when it is needed, so a new recording of the voice must not move the songs. So a page that is still open from before a publish finds them, and a phone doesn't bring them again. If they are gone all the same, the page looks for a new version of itself.
- **While making a workout the person marks the equipment they have,** and only exercises that fit are offered. It is kept in the browser.
- **A button "App" at the top of every page** until it is opened as one. It first says in three lines what that is (a picture on the home screen, without a connection, no store and no account), because "install" alone sounds like a file to download. Then it adds the page, or where the browser gives no offer explains how.
- **Each exercise a few times in a row, or in rounds.** In a row is the default. How many times goes by the exercise (`Exercise.Sets`, two or three, our own judgement of what is usual), with the seconds of the workout; or the person chooses two or three times, for 30 or 45 seconds or a minute. One side and then the other count as two times, and no side works more than a minute at once. A short workout, of one round, stays short: each exercise once. The choice holds for all the ready workouts. The link holds the workout as it is shown. Which is better isn't known to us: the reviews we found (summaries only) show no clear difference in strength between ways of ordering the sets, and that more than one set gives more than one alone. Rounds rest a muscle while others work; in a row is simpler to follow.
- **The voice** explains an exercise once, and gives a short reminder each time it comes back.
- **Colours:** warm paper and white cards, teal for what is tapped, a light stage behind the figure in both themes. Orange is the working muscle, and only small marks besides it. What is tapped stands a little above the page, each choice a button of its own with a space around it, and the chosen one has fine lines as of cloth.
- **Exercises by muscle:** in the list of exercises a button opens a drawn body, front and back (`page/body.js`, our own drawing). A tap on one of 17 parts shows first the exercises where it does most of the work and then those where it helps, by the same `Muscles.cs` that the small picture in the details uses. It goes together with the other filters. Beside the picture there is always the list of names, for a part that is small to hit and for whoever doesn't see the picture. The parts are areas and not single muscles, and which works the most is our judgement.
- **A workout as a PDF** (`page/paper.js`), for whoever wants to keep it, send it, print it or train without a phone in hand. It is made in the phone when somebody asks, and nothing is sent anywhere.
  - Each exercise has its drawing in every position where a movement begins or ends: two for most, and up to four when the sides take turns or a rope goes round. They come from the moving drawing, so there is nothing more to draw.
  - Each page has a QR code and a place to tap that open the workout itself, and the date, because paper doesn't change when an explanation does.
  - A page is a JPEG picture at 150 dots to an inch, 100 to 170 KB. So Hebrew looks as on the screen, with no font in the file and no library: the QR code and the PDF are written by us (`page/qr.js`, `page/pdf.js`). What it costs: the words in the file can't be searched or read aloud. Whoever needs that has the page itself.
- **"Add to a workout" and "Add to a program"** (`page/add-to.js`), so who finds a good exercise in the list doesn't have to remember it and look for it again in the editor.
  - In the details of an exercise there is "Add to a workout", and in an open workout "Add to a program". Not in the lists: a button in each row would crowd them.
  - A tap opens a short list of the person's own workouts, or programs, and "a new one" at its end. Whoever has none reads that there are none yet and gets one button, that makes one with this exercise or workout already in it.
  - The exercise goes to the end, with the times of that workout. Where each exercise is done a few times in a row, so is the new one. A workout or program that is full says so and can't be chosen.
  - **It changes the one that is kept** and doesn't leave a copy with a number after its name. A short message says where it was added, with "undo". A link that was already sent doesn't change, as always.
  - In a program that has begun, the person stays in the same week and at the same workout, although each week is now longer.
- **"Build me a workout"** (`page/builder.js` chooses, `page/build-page.js` asks): a few questions, one at a time: a regular workout or a rhythm routine, how long, what equipment there is, what to work on (an area, or one muscle on the picture) and how hard. Each can be left to us. It opens with two or three marked warm-up exercises, one that moves the whole body and then those for what the workout is for, and they change from one workout to the next.
- **Rhythm routines with a count** (kind `b`, `page/beat.js`): three or four exercises, mostly for the belly, 20 or 30 seconds each, with short rests and three or four rounds. A coach counts in English, one number every second beat. After "Eight more" come exactly eight numbers, from eight down to one; where there is no time for that, only the last five go down. The place of the beat was measured in all our songs, and the 19 in which the drum is clearly on it are offered; another song moves the count to its own beat. At first only trance, and club and techno, are marked, and the choice for routines is kept apart from that of the other workouts. All the words are one recording, `page/sound/beat.mp3`. The rests don't grow, so the exercises are explained only on the screen. A hold has only the last numbers.
- **A warm-up before any workout** (`page/warm.js`): quiet (marching, a squat, a hip hinge, no jumps) or running in place, three or four minutes, by the person's choice. It becomes steps of the workout itself, so the voice, the music and the link know it, and no code changed. The rounds of the workout are written out after it, and the page shows them as rounds again. The choice is remembered for the ready workouts and for the programs; the link of a program doesn't have it. Not offered where there is no place for it: stretching, one exercise, a workout with a warm-up of its own, or one that would be too long for a link.
  - The result is an ordinary workout, with a link, a voice and a PDF, and it can be changed and kept. "Another workout" gives the next one for the same answers.
  - **Fixed rules, no server and no AI:** only exercises of that level or easier, and only with the equipment that was marked; the level and the equipment that were asked for come first; two exercises in a row don't work the same muscle where there is a choice; easy movements first when there are ten minutes or more; and as many exercises and times as come nearest to the time.
  - Where little fits, it says so, and what equipment would help. It doesn't fill the time with exercises that weren't asked for.
  - **A rhythm routine** has three to five exercises in rounds, 5, 10 or 15 minutes, without equipment, so it isn't asked about. They come from a list of our own of simple movements that can be counted on the beat, with no holds, balance or stretching. Those that are done standing come first, and those on a wall come only with each other, because ten seconds aren't enough to go there and back.
  - "Make it a four-week program" takes this workout and two more for the same answers.
  - **It doesn't ask about pain, health, age or weight.** The answers stay on the phone. The rules are our judgement, and the page says so.
- **Sharing says what is sent.** Where one thing is open there is a button with words: send the workout, the exercise or the program. In a list, while editing and when the clock is paused it is one small icon. Both open the phone's own share menu with the kind, the name, the facts, a line that these are common exercises from a general list and not a personal plan or professional advice, and the link. Where there is no such menu, it copies them.
- **Making a workout:** choose a kind, tap exercises to add them, move them, set times and rounds, then start, save or send.
- **While training:** a large drawing, numbers that can be read from the floor, what comes next, a beep at each change, large pause and skip buttons. The screen stays on where the browser allows it.
- **The screen stays on in every workout,** with the voice too: the page asks the phone for it (Screen Wake Lock), so nobody changes a setting, and it says so under the buttons, or that the phone refused. The person may still lock it, and then the voice goes on.
- **Large screen:** any workout that runs can fill the whole glass, on its side, with one figure, the clock and what comes next (`page/tv.js`). With the phone's own wireless projection it is a workout on a television. A tap stops and goes on, and at the edge there are a few small buttons without words: close, pause, skip and the next song.
- **No videos for a television** (decided 2026-12-26, after a trial). One family workout was made as a video of 7.5 minutes: 16 MB for each language, about 3 minutes to make, and a new one after every change of a drawing or the voice, while the old one stays in the history of the repository. About 25 such workouts in two languages would fill what GitHub Pages allows (1 GB). It also can't show a workout that a person has just made, and a video for each link would need a server that makes and keeps them. The large screen does all of it without a file. If projecting turns out to be poor, the next thing to look at is a small page registered with Google for its televisions, which opens any link by itself. What the trial left (`tools/video/make.mjs`, `FamilyWorkouts.cs` and the page `#family`) stays asleep: without a video in `page/video` nothing of it is seen.
- **When the phone is locked or another app is opened, the clock stops** and waits for a tap, because a locked phone makes no sound.
- **A hold is drawn still while the clock runs:** a drawing that goes down would tell the person to stop.
- **Sound is not the only sign:** the whole colour changes too, with a large word. An iPhone in silent mode makes no sound.
- A link opens the list of the workout first, and never starts by itself.
- Hebrew and English. The "App" button appears where the page can be installed and isn't yet, on a phone and on a computer. An iPhone gives no such offer, so there the button explains how.
- **Without a connection:** the browser keeps the page after the first visit, and each sound after its first use (`page/root/sw.js`). With a connection it always asks for the newest page.
- **A note before the exercises of every workout:** for healthy adults, when to stop, when to ask a professional first; that no professional has checked the content, where it comes from, and that using it is at one's own responsibility. The README says the same.
- **Texts say only what works in an exercise.** A claim about health or performance needs a source. The pelvic floor exercise has its number, but waits for a text with a source for everyone.
- Names from links are only ever shown as text, and a Content-Security-Policy lets in only the page's own files.
- **Counting, and only two numbers:** the page was opened, and a workout was started. The second says more about whether it is of use. It is done with Cloudflare Web Analytics, without cookies. Its script reads the address of the page it is in, and here the address holds the workout. So it runs in `count-opened.html` or `count-started.html`, in a frame, and sends only the address of that small page (checked by watching what is sent). A frame without an origin (`sandbox`) would also keep it from ever reaching our page, but Cloudflare refuses requests from one, so this rests on trust in Cloudflare's script. Blockers and use without a connection aren't counted, so the numbers are low estimates. `#uncounted`, or a mark on the help page, leaves a browser out, and then a small sign is beside the name of the site.
- No cookies, and nothing else is loaded from other sites. GitHub itself sees visits, as any host does.

## 8. The collection

- One file in the public repository; every entry is checked when the page is built (the code reads well, all exercises exist, names in both languages).
- The private program carries a copy from its own build, so it needs no internet for it.
- Adding a workout is adding a line. A friend sends a link, and I decide whether it goes in.

## 9. What goes public

- The library, the page builder, the page, the collection and their tests. Not the private program's other code, health data, names, email addresses or local paths.
- **A clean start:** a new repository without the private program's history. Texts and comments that mention that program's design or anyone's own training are rewritten first.
- **Other people's work:** nothing of others is in the page or the library. A new package, font, picture or text needs its licence checked and written in the README.
- **Private first:** the repository was private until the first page worked and everything was scanned, because what was public once can't be taken back. I approved making it public on 2026-12-25.
- Its own privacy scan and `gitleaks` before every commit and push, and GitHub's free security services on.

## 10. Order of building (proposed)

1. **The library** (built): copy the exercises, texts and drawings out of the private program, cleaned, with fixed numbers. Done on my PC, because only it has that program. The program itself isn't touched yet.
2. **Workout and code** (built): the model, reading and writing the code, limits, example codes for tests.
3. **Page, first version** (built): the workout of the day, open a link, the clock. Then the scan, making the repository public, and GitHub Pages. This already answers "see it on the phone while training".
4. **Making and keeping workouts** on the page, with sending and backup, installing, and use without a connection (built). An iPhone keeps the storage of a home-screen page apart from Safari, so a link has to be pasted there.
5. **The private program:** use the library as a submodule instead of its own copy (saved picks and ticks stay), then make, keep and bring in workouts, with a link, a QR code and the button in the email.
6. **The collection,** then more exercises and kinds.

7. **A workout that is heard** (being tried): see below.
8. **Exercises with equipment, and a larger collection** (built for belly and running): each exercise says what it needs (step, exercise ball, dumbbells, loop band, jump rope), and the ready workouts have filters. Later, if wanted: warm-up, mobility and whole-body workouts, and a long band.

### A workout that is heard

A whole workout led by voice, from the phone or from a speaker connected to it, for people who aren't in front of the screen. It also has to go on when the phone is locked.

- **A trial is built** for all the belly and core exercises and the bridge, so for every ready workout, in Hebrew and in English (`page/track.js`, `page/spoken.js`). Still to be tried on a locked iPhone and on Android. The English lines are the texts of the page, and a changed text needs a new recording in both languages.
- **What is said:** first which workout it is ("starting a belly workout: ..."). From there to the first exercise it takes at most half a minute, and less where the explanation is short: it starts three seconds after the words, and how long the exercise is, is said only if there is time. Then "the next exercise: plank", and the first time also how it is done, in three or four short sentences. Then how long it is ("for 40 seconds", or "30 seconds on each side"), "starting in ten seconds", and "starting!". In the exercise "half a minute more", "change sides", and in every one "ten more seconds". At its end "done", because a beep alone wasn't clear. The voice says how long each rest is ("that's the exercise, rest for half a minute"). When the same exercise comes again right after it, one sentence at the beginning of the rest says so ("that's the set, rest for 45 seconds, and then the same exercise again"), and nothing more: "the same exercise, for one minute" sounded as if it begins at once. The second time an exercise comes there is one short word instead of the explanation. An exercise of 50 seconds or more has a reminder also the first time, and later one more word, such as to keep breathing. Never two at once. Beeps mark each change and the last three seconds of a rest.
- **The rest waits for the voice.** Before a new exercise it gets as long as the explanation and ten seconds after it, up to a round number of seconds, so a spoken workout is longer than the same one with the clock alone.
- **The music** has nothing to do with training: a beat, or an ordinary song in English. Lyrics about the exercise were tried and sounded silly. Songs of motivation (work, push, run) are a genre of their own that a person can leave out: a melody that carries, with few words or none, felt less forced.
- **The voice: small recorded files,** a few for each exercise and some for all of them ("change sides", "rest", numbers), in Hebrew and in English. Decided: not the phone's own reading voice, which isn't good enough in Hebrew. They can be read by a person or made once by a paid service; Google's has Hebrew, and its free monthly amount is far more than these texts need. Before using one, check that its terms allow publishing the files. A file belongs to the text it says, so a test must fail when a text changes and its file doesn't.
- **The lock: one long sound.** A phone stops the page's clock and its sound effects when it locks, and one sound that starts another isn't reliable then. So before the start the page puts the voice, the beeps and the music together into one sound as long as the workout, and plays it like a song. The clock on the screen follows the place in the sound. To be tried on an iPhone early, before recording everything: there are reports of trouble when the page is opened from the home screen.
- **Music: our own.** `tools/music/make.mjs` makes four tunes by arithmetic alone (steady 120 beats a minute, calm 84, drive 140, gym 152), each a loop of about a minute and a half. Nothing of others is in them. The music goes down while the voice speaks. Free music sites are not a simple answer: Pixabay, for one, doesn't allow passing its files on as they are, which a public repository does. Only music marked CC0 fits, checked for each file.
- **Preparing the sound says how far it is,** and in the end how much came and how long it took, on the phone only. On a slow connection nearly all of the time is for the songs. So the songs that the phone keeps come first. New ones come in the background: up to five while a page of a workout is open, and one more during each workout; only for those who used the voice before, and not when the browser says that the connection is paid by its size (a browser that can't say is taken as Wi-Fi). Each sound has an address made of its content, so a new song or a corrected line doesn't make the phone bring the others again. And a download is left only when nothing comes any more, not after a fixed time.
- **Music with singing** can also be made in Google Flow Music. Decided: such a song may be published like our other content, and the page then says that it was made with AI. Google claims no ownership of it, and marks it with a hidden sign. Twenty-six are in the spoken workout (124 to 160 beats a minute), cut to whole bars and shown by genre, and a whole genre can be marked at once. Another is calm: it is offered only where at least half the exercises are stretching or rolling, and there it is the one that is marked at first. One woman's voice came back in many of the first ones, so the later ones have men, groups and a choir in harmony, five of them with animals (three are about jackals: not to feed them, not to fear them, and to leave them room; all have howls of real jackals, from CC0 recordings; the one in rock doesn't push enough for a hard workout, and isn't offered in the ready ones of that level), and four are chases in trance with only a few spoken words. Her songs come at most once in three while there are others. The songs are mixed, in another order each time, and a genre doesn't come twice in a row while there is a choice. Only as many as the workout is long are brought. The person marks the songs they like, and only those are heard; a beat without singing can be added, and with none marked there is no music. What is kept is which songs are off, so a new song is heard by everyone. While the workout goes on the screen shows the song's name, and "next song" makes the rest of the one long sound again from that moment, in a few seconds, and goes on from the same place. A song that doesn't come is left out and another one is heard, first of all one that is already in the phone; only when there is none the button says that it didn't work. Preparing the sound is mostly work for the phone and not for the connection: a song is about three minutes, so a workout brings only as many as it needs, together with the voice, and how many are marked hardly matters.
- **The buttons that start** (alone, or with the voice) are always on the screen: on a phone in a bar above the menu, on a wide screen in a panel beside the workout. The top bar with the report of a mistake and the language stays too. The list of songs is closed, with how many are chosen, and opens with a tap. While a workout runs the drawing is only as high as leaves the pause and skip buttons in sight.
- **Not now:** playing from a paid music account inside the page. It needs a sign-in and code from that company, against "nothing loaded from other sites" (§7).

## 11. Open questions

Ideas and faults that wait are GitHub issues since 2026-12-26. They are public: nothing about a person, and an answer from the form is never copied there as it was written. What was decided is written here, and what was done in PROGRESS.md.

| # | Question | Proposed |
| --- | --- | --- |
| W1 | A license for the public repository? | Decided: none for now. Decide before accepting code from others, or when someone asks to use it |
| W2 | Name and address of the page | `workouts`. Final (§5) |
| W3 | By repetitions in the first version, or only by time? | The code allows both. The first page shows a workout with repetitions as a list, without the clock |
| W4 | Which kinds come after core? | Built: strength for runners, upper body, outdoor gym, flexibility and release |
| W5 | Ticks back to the private program? | Not at first |
| W6 | The spoken workout: who reads the recorded files, a person or a service? | Try one exercise both ways and listen |
