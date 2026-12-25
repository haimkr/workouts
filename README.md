# Workouts

A library of strengthening exercises with moving drawings, and a page for the phone where a workout is one short link. No account and no server: what you make stays in your browser.

- **src/Workouts:** the library, C# with nothing but .NET: exercises, texts in Hebrew and English, drawings, and the code of a workout.
- **src/Workouts.PageBuilder** and **page:** write the ready page into `dist/`.
- **tools/docker.sh** `test`, `page` or `serve`: the tests, the page, and a look at it on this computer. It needs Docker.

The plan and the decisions are in [DESIGN.md](DESIGN.md). The exercises are for healthy adults, and nothing here is medical advice.
