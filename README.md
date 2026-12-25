# Workouts

**The page: https://haimkr.github.io/workouts/** (Hebrew and English)

A library of strengthening exercises with moving drawings, and a page for the phone where a workout is one short link. No account and no server: what you make stays in your browser.

- **src/Workouts:** the library, C# with nothing but .NET: exercises, texts in Hebrew and English, drawings, and the code of a workout.
- **src/Workouts.PageBuilder** and **page:** write the ready page into `dist/`.
- **tools/docker.sh** `test`, `page` or `serve`: the tests, the page, and a look at it on this computer. It needs Docker.

The plan and the decisions are in [DESIGN.md](DESIGN.md).

## Where it came from

The exercises were first made for a private training program. Along the way it became clear that they can be useful to others too, so they were taken out into a library of their own, which anyone can enjoy without that program. The page shows what the library can do.

## Please read before exercising

- **No professional has checked this.** So far no doctor, physiotherapist, fitness trainer or other expert was consulted.
- The content was collected from studies and other information available online, with the help of AI tools. Studies were mostly read as summaries. The levels, the times and the choice of exercises for each day are our own judgement.
- Among what was read about core training: a [small trial](https://pmc.ncbi.nlm.nih.gov/articles/PMC6407754/) and a [review of trials with athletes](https://pmc.ncbi.nlm.nih.gov/articles/PMC9952339/). They are not proof that the workouts here do the same.
- The exercises are for healthy adults. Stop at a sharp pain, chest pain, dizziness or unusual breathlessness. If you are pregnant, injured, after recent surgery or have a medical condition, ask a professional first.
- This is not medical or professional advice. You use the library, the page and the workouts at your own responsibility.

## Other people's work

- **The page and the library** hold no code, fonts, pictures or sounds of others. The drawings are worked out by the code here, and the beeps are made by the browser. The library needs only .NET (MIT).
- **Only for the tests,** and not part of what is published: xUnit and its runner (Apache-2.0), Microsoft.NET.Test.Sdk (MIT) and the packages they bring (MIT or Apache-2.0).
- **This repository** has no license for now, so there is no general permission to use its code elsewhere. The page itself is free for everyone.
- **Sounds:** the songs in `page/sound` were made with Google Flow Music, the tune `drive` with `tools/music/make.mjs`, and the voice with Google Cloud Text-to-Speech. All are made with AI.
- The names of the exercises are common names, and the texts are written for this project.
