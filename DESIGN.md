# Workouts: design

A library of exercises with moving drawings, and a page for the phone where a workout is one short link. No account, no server.

- **Status:** a plan. Building starts when I say so. See [PROGRESS.md](PROGRESS.md).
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
- **What is written twice:** the page has to read and write the code of a workout, and run the clock, in JavaScript. The same list of example codes tests both sides.

## 3. One repository, and how the private program uses it

- **Why public:** the page shows the drawings and texts to anyone in any case, so a private library would hide only the code that draws them. In one public repository an exercise and the page change together, GitHub builds and publishes the page, and nobody needs a token.
- **The private program stays private,** and takes the library as a **git submodule**: a folder that points at one exact version of the public repository, used with an ordinary `ProjectReference`. It works in the Docker build and in the Windows build, without publishing a package.
- **The price:** a changed exercise reaches the private program in two steps, first the public repository, then moving the submodule to the new version.
- **NuGet only if someone else wants the library.** On nuget.org a package can be hidden but not really deleted; GitHub Packages needs a token to download even a public one.
- **A license is not decided** (§11). Without one, others may look at the code but have no permission to use it.

## 4. A workout

- A name, a kind (core, strength, mobility, warm-up, jump rope, after a run, and more later), a number of rounds, and steps in order.
- **A step:** an exercise, by seconds or by repetitions, and the rest after it. With repetitions the clock waits for a tap. The same exercise can appear twice.
- One amount and one rest for the whole workout, and a step may have its own.
- Exercises held on one side say "change sides" in the middle, as today.

## 5. The code in the link

Only an example; the exact form is decided when building:

    https://<page>/#1.c.40-20.x3.5-12-7-21
                    | | |     |  the exercises, in order
                    | | |     rounds
                    | | 40 seconds of work, 20 of rest
                    | kind
                    version of the code

- **Every exercise gets a fixed public number.** It never changes and is never given to another exercise, even after one is removed. The private program stores exercises by name today, so the numbers are new; the place in the C# enum must not serve as the number.
- **The version comes first,** and old versions stay readable, so an old link keeps working.
- **After the `#`:** a browser doesn't send that part to the server.
- **A link is input from a stranger:** limits on length, number of steps, seconds and rounds; an unknown number shows "this exercise isn't here, refresh the page"; a name is shown as plain text only.
- The name can be in the link, if the sender wants it. No date, no person and no health data.
- The link is also the backup of a workout.

## 6. Making, editing and keeping

- **Editing never changes an existing workout:** saving makes a new one with its own code. So a link that was sent always opens the same workout. The new one can keep the name with a number after it, and the old one can be deleted from the list.
- **On the page:** workouts and ticks stay in that browser. Clearing its data or changing the phone loses them, so there is "copy all my workouts" and "bring them back". An iPhone may clear a site that isn't on the home screen.
- **In the private program:** workouts are kept in the person's own database, and a workout can also be brought in by pasting a link.
- **From the private program to the phone:** a link and a QR code beside each workout, and a button in the morning email for the workout of the day.
- **Ticks on the phone don't come back to the private program** in the first version. A later option is a file in the person's own Google Drive. A server only if something shared by a group is wanted.

## 7. The page

- **First screen:** the proposed belly workout of the day, my workouts, the collection.
- **Making a workout:** choose a kind, tap exercises to add them, move them, set times and rounds, then start, save or send.
- **While training:** a large drawing, numbers that can be read from the floor, what comes next, a beep at each change, large pause and skip buttons. The screen stays on where the browser allows it.
- Hebrew and English, on the home screen, and without a connection after the first visit.
- A short note: for healthy adults, stop when something hurts, not medical advice.
- No statistics about visitors, no cookies and nothing loaded from other sites. GitHub itself sees visits, as any host does.

## 8. The collection

- One file in the public repository; every entry is checked when the page is built (the code reads well, all exercises exist, names in both languages).
- The private program carries a copy from its own build, so it needs no internet for it.
- Adding a workout is adding a line. A friend sends a link, and I decide whether it goes in.

## 9. What goes public

- The library, the page builder, the page, the collection and their tests. Not the private program's other code, health data, names, email addresses or local paths.
- **A clean start:** a new repository without the private program's history. Texts and comments that mention that program's design or anyone's own training are rewritten first.
- **Private first:** the repository is private until the first page works and everything has been scanned, because what was public once can't be taken back.
- Its own privacy scan and `gitleaks` before every commit and push, and GitHub's free security services on.
- Making the repository public is a step I approve separately.

## 10. Order of building (proposed)

1. **The library:** copy the exercises, texts and drawings out of the private program, cleaned, with fixed numbers. Done on my PC, because only it has that program. The program itself isn't touched yet.
2. **Workout and code:** the model, reading and writing the code, limits, example codes for tests.
3. **Page, first version:** the workout of the day, open a link, the clock. Then the scan, making the repository public, and GitHub Pages. This already answers "see it on the phone while training".
4. **Making and keeping workouts** on the page, with sending and backup.
5. **The private program:** use the library as a submodule instead of its own copy (saved picks and ticks stay), then make, keep and bring in workouts, with a link, a QR code and the button in the email.
6. **The collection,** then more exercises and kinds.

## 11. Open questions

| # | Question | Proposed |
| --- | --- | --- |
| W1 | A license for the public repository? | None at first; decide before friends add code |
| W2 | Name and address of the page | `core-workout` is too narrow now; `workouts` |
| W3 | By repetitions in the first version, or only by time? | The code allows both from the start; the first page only by time |
| W4 | Which kinds come after core? | Strength for runners, mobility, warm-up: the exercises exist |
| W5 | Ticks back to the private program? | Not at first |
