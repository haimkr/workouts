# Workouts

**The page: https://haimkr.github.io/workouts/** (Hebrew and English)

A library of strengthening exercises with moving drawings, and a page for the phone where a workout is one short link: belly, strength for running, upper body, an outdoor gym, flexibility and release. A clock leads the workout, and a voice (in Hebrew or in English) and music can too, also when the phone is locked.

## Your training is your own business

This was planned so that nobody has to be trusted with your workouts, because we don't get them. There is no account, no sign-in, and no server or database of ours.

- **What is kept, and where:** the workouts and programs you save, your place in a program, and your choices (language, level, equipment, songs) are kept only by your own browser, on your own device. We can't see them. They aren't cookies, so they aren't sent with each visit either.
- **What you did:** a workout that you finish is written under "Mine", with its day and its minutes, also only by your own browser. We can't see it, but whoever uses the same device can. You can delete one line or all of it.
- **What is counted:** how many times the page was opened, and how many times a workout was started, so we know whether it is of use. When the live guide fails, the step where it stopped is counted too. This is done with [Cloudflare Web Analytics](https://www.cloudflare.com/web-analytics/), which uses no cookies. Its script runs in a small page of its own beside ours, and sends the address of that small page, not the one with the workout. Like any service, Cloudflare sees that a browser called it, and learns general things such as the country and the kind of browser. Opening the page with `#uncounted` at the end of the address leaves that browser out. A mark on the help page does the same, and only taking it off counts the browser again.
- **The price of it:** nothing moves by itself to another phone, and clearing the browser's data deletes your workouts. The page can copy all of them as text, to keep elsewhere and bring back.
- **What we don't control:** GitHub hosts the page and, like any host, sees that an address visited it. Starting a workout with a voice downloads its recordings from there, each when it is first needed: the exercises, the times and the rests. So GitHub could work out from these requests what is in the workout. A name that you typed is not sent. Except for the counting, nothing is loaded from other sites.

## How sharing works without saving anything

The link is the workout. All of it is written in the link itself, after the `#`: the exercises by number, the seconds, the rests, the rounds and the name if it has one.

    https://haimkr.github.io/workouts/#1.s.s30p15.2.6-9-14.z

This one is 30 seconds of work and 15 of rest, twice through exercises 6, 9 and 14: squat, bridge and plank. The phone that opens it reads the link and builds the workout by itself. A browser doesn't send the part after the `#` to the server, so opening a link doesn't show GitHub the workout. Starting it with a voice can (see "What we don't control" above).

A link isn't a secret, though. Whoever has it can read the workout and pass it on, and so can the app you send it with. It can't be taken back either. It says nothing about who made it, unless you write that in the name.

The rules of the code, its limits and the reasons are in [DESIGN.md](DESIGN.md): [the code in the link](DESIGN.md#5-the-code-in-the-link) and [making, editing and keeping](DESIGN.md#6-making-editing-and-keeping).

## What is here

- **src/Workouts:** the library, C# with nothing but .NET: exercises, texts in Hebrew and English, drawings, and the code of a workout.
- **src/Workouts.PageBuilder** and **page:** write the ready page into `dist/`.
- **tools/docker.sh** `test`, `page` or `serve`: the tests, the page, and a look at it on this computer. It needs Docker.

All the plan and the decisions, with the reasons, are in [DESIGN.md](DESIGN.md).

## Where it came from

The exercises were first made for a private training program. Along the way it became clear that they can be useful to others too, so they were taken out into a library of their own, which anyone can enjoy without that program. The page shows what the library can do.

## Please read before exercising

- **No professional has checked this.** So far no doctor, physiotherapist, fitness trainer or other expert was consulted.
- The content was collected from studies and other information available online, with the help of AI tools. Studies were mostly read as summaries. The levels, the times and the choice of exercises for each day are our own judgement.
- Among what was read about core training: a [small trial](https://pmc.ncbi.nlm.nih.gov/articles/PMC6407754/) and a [review of trials with athletes](https://pmc.ncbi.nlm.nih.gov/articles/PMC9952339/). They are not proof that the workouts here do the same.
- The workouts are general examples for healthy adults (18+), not personal advice. **Chest pain or pressure? Stop and get emergency medical help right away**, [without waiting](https://www.heart.org/en/health-topics/heart-attack/warning-signs-of-a-heart-attack). Also stop at a sharp pain, dizziness, feeling faint or unusual breathlessness. Pregnant, recently gave birth or had surgery, injured, or have a medical condition? Ask a healthcare professional first. Some exercises are only for experienced people, or aren't right for everyone. Unsure about one, or is it new to you? Skip it or ask a professional first.
- This is not medical or professional advice. You train unsupervised and at your own risk. In some cases the law doesn't allow giving up liability, and this doesn't change that.

## Other people's work

- **The page and the library** hold no code, fonts, pictures or sounds of others. The drawings are worked out by the code here, and the beeps are made by the browser. The library needs only .NET (MIT).
- **Only for the tests,** and not part of what is published: xUnit and its runner (Apache-2.0), Microsoft.NET.Test.Sdk (MIT) and the packages they bring (MIT or Apache-2.0).
- **This repository** has no license for now, so there is no general permission to use its code elsewhere. The page itself is free for everyone.
- **Sounds:** the [songs](page/sound/README.md) were made with Google Flow Music, the tune `drive` with `tools/music/make.mjs`, "Dog Race" by arithmetic and with the barks of two real dogs, and the voice with Google Cloud Text-to-Speech. All are made with AI, except the howls in the three songs about jackals and the barks, which are real.
- The names of the exercises are common names, and the texts are written for this project.
