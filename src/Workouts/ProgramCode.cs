namespace Workouts;

/// <summary>A few workouts for a few weeks.</summary>
/// <param name="Week">The order of the workouts in each week: places in <paramref name="Workouts"/>, from 1.</param>
/// <param name="MoreSeconds">From some week on, so many more seconds in each exercise, and on each side of one that has two.</param>
/// <param name="MoreRounds">From some week on, so many more rounds.</param>
public sealed record TrainingProgram(int Weeks, IReadOnlyList<Workout> Workouts, IReadOnlyList<int> Week, string? Name = null, More? MoreSeconds = null, More? MoreRounds = null);

/// <param name="FromWeek">2 or later: the first week is as it was made.</param>
public sealed record More(int FromWeek, int Amount);

/// <param name="UnknownAt">The place of the first workout with an unknown exercise, from 1; 0 when there is none.</param>
public sealed record ReadProgram(CodeStatus Status, TrainingProgram? Program = null, int UnknownAt = 0);

/// <summary>
/// A program as the code of a link (DESIGN.md §5): version 2, so that a page from before asks to refresh. After the version everything is packed (<see cref="Packed"/>).
/// The page does the same in JavaScript (page/program.js); tests/programs.json holds both to the same answers.
/// </summary>
public static class ProgramCode
{
    public const int MaxLength = 900, MaxWeeks = 12, MaxWorkouts = 6, MaxInWeek = 7, MaxMoreSeconds = 30, MaxMoreRounds = 5;

    /// <summary>What is inside, in three bits. Another number is from a later version.</summary>
    private const int Program = 0;

    /// <summary>Whether it is the code of a program and not of one workout.</summary>
    public static bool IsProgram(string? code) => code is not null && code.StartsWith("2.", StringComparison.Ordinal);

    public static ReadProgram Read(string? code)
    {
        var bad = new ReadProgram(CodeStatus.Bad);
        if (!IsProgram(code) || code!.Length is < 4 or > MaxLength || code[^1] != 'z' || Unpacker.Of(code[2..^1]) is not { } packed)
        {
            return bad;
        }
        try
        {
            if (packed.Take(3) != Program)
            {
                return new ReadProgram(CodeStatus.Newer);
            }
            var (weeks, name) = (packed.Take(4) + 1, packed.Name());
            int[] week = new int[packed.Take(3) + 1];
            for (var i = 0; i < week.Length; i++)
            {
                week[i] = packed.Take(3) + 1;
            }
            var (seconds, rounds) = (ReadMore(packed, 5), ReadMore(packed, 3));
            var workouts = Enumerable.Range(0, week.Max()).Select(_ => ReadWorkout(packed)).ToList();
            if (packed.Flag())
            {
                return new ReadProgram(CodeStatus.Newer); // something that this version doesn't know comes after the workouts
            }
            var program = new TrainingProgram(weeks, workouts, week, name, seconds, rounds);
            if (Problem(program) is not null || Pack(program) != code)
            {
                return bad; // outside the limits, or not the one way to write it
            }
            var unknown = workouts.FindIndex(w => w.Steps.Any(s => Exercises.Find(s.Exercise) is null));
            return unknown >= 0 ? new ReadProgram(CodeStatus.UnknownExercise, UnknownAt: unknown + 1) : new ReadProgram(CodeStatus.Ok, program);
        }
        catch (FormatException)
        {
            return bad;
        }
    }

    /// <exception cref="ArgumentException">The program or one of its workouts is outside the limits, or has an exercise that isn't in the library.</exception>
    public static string Write(TrainingProgram program)
    {
        ArgumentNullException.ThrowIfNull(program);
        if (Problem(program) is { } problem)
        {
            throw new ArgumentException(problem, nameof(program));
        }
        if (program.Workouts.SelectMany(w => w.Steps).FirstOrDefault(s => Exercises.Find(s.Exercise) is null) is { } unknown)
        {
            throw new ArgumentException($"Exercise {unknown.Exercise} isn't in the library.", nameof(program));
        }
        var code = Pack(program);
        return code.Length <= MaxLength ? code : throw new ArgumentException("The program is too long for a link.", nameof(program));
    }

    private static string Pack(TrainingProgram program)
    {
        var packed = new Packer();
        packed.Put(Program, 3);
        packed.Put(program.Weeks - 1, 4);
        packed.Name(program.Name);
        packed.Put(program.Week.Count - 1, 3);
        foreach (var place in program.Week)
        {
            packed.Put(place - 1, 3);
        }
        foreach (var (more, count) in new[] { (program.MoreSeconds, 5), (program.MoreRounds, 3) })
        {
            packed.Flag(more is not null);
            if (more is not null)
            {
                packed.Put(more.FromWeek - 2, 4);
                packed.Put(more.Amount - 1, count);
            }
        }
        foreach (var workout in program.Workouts)
        {
            Put(packed, workout);
        }
        packed.Flag(false); // nothing more
        return $"2.{packed.Text()}z"; // a letter at the end, because a message may leave a dash out of the link
    }

    private static void Put(Packer packed, Workout w)
    {
        packed.Put(w.Kind - 'a', 5);
        packed.Name(w.Name);
        PutAmount(packed, w.Amount);
        packed.Rest(w.Rest);
        packed.Put(w.Rounds - 1, 5);
        packed.Put(w.Steps.Count - 1, 5);
        foreach (var s in w.Steps)
        {
            var (hasAmount, hasRest, hasRevision) = (w.AmountOf(s) != w.Amount, w.RestOf(s) != w.Rest, s.Revision > 0);
            packed.Long((int)s.Exercise);
            packed.Flag(hasAmount || hasRest || hasRevision);
            if (hasAmount || hasRest || hasRevision)
            {
                packed.Flag(hasAmount);
                packed.Flag(hasRest);
                packed.Flag(hasRevision);
                if (hasAmount) PutAmount(packed, w.AmountOf(s));
                if (hasRest) packed.Rest(w.RestOf(s));
                if (hasRevision) packed.Put(s.Revision, 7);
            }
        }
    }

    private static Workout ReadWorkout(Unpacker packed)
    {
        var (kind, name, amount) = ((char)('a' + packed.Take(5)), packed.Name(), ReadAmount(packed));
        var (rest, rounds) = (packed.Rest(), packed.Take(5) + 1);
        var steps = new WorkoutStep[packed.Take(5) + 1];
        for (var i = 0; i < steps.Length; i++)
        {
            var exercise = (ExerciseId)packed.Long();
            var (hasAmount, hasRest, hasRevision) = packed.Flag() ? (packed.Flag(), packed.Flag(), packed.Flag()) : (false, false, false);
            steps[i] = new WorkoutStep(exercise, hasAmount ? ReadAmount(packed) : null, hasRest ? packed.Rest() : null, hasRevision ? packed.Take(7) : 0);
        }
        return new Workout(kind, amount, rest, rounds, steps, name);
    }

    private static void PutAmount(Packer packed, Amount amount)
    {
        packed.Flag(!amount.IsTime);
        if (amount.IsTime)
        {
            packed.Work(amount.Value);
        }
        else
        {
            packed.Put(amount.Value, 8);
        }
    }

    private static Amount ReadAmount(Unpacker packed) => packed.Flag() ? new Amount(packed.Take(8), false) : Amount.Seconds(packed.Work());

    private static More? ReadMore(Unpacker packed, int count) => packed.Flag() ? new More(packed.Take(4) + 2, packed.Take(count) + 1) : null;

    /// <summary>A workout of the program as it is in some week. One that would grow outside the limits of a workout stays as it was.</summary>
    /// <param name="week">From 1.</param>
    /// <param name="place">The place in the week, from 1.</param>
    public static Workout At(TrainingProgram program, int week, int place)
    {
        ArgumentNullException.ThrowIfNull(program);
        var workout = program.Workouts[program.Week[place - 1] - 1];
        var seconds = program.MoreSeconds is { } s && week >= s.FromWeek ? s.Amount : 0;
        var rounds = program.MoreRounds is { } r && week >= r.FromWeek ? r.Amount : 0;
        if (seconds == 0 && rounds == 0)
        {
            return workout;
        }
        var grown = workout with
        {
            Rounds = workout.Rounds + rounds,
            Steps = [.. workout.Steps.Select(step => workout.AmountOf(step) is { IsTime: true } a
                ? step with { Amount = Amount.Seconds(a.Value + (seconds * (Exercises.Find(step.Exercise)?.Side == SideRule.Halfway ? 2 : 1))) } : step)],
        };
        return WorkoutCode.Problem(grown) is null ? grown : workout;
    }

    private static string? Problem(TrainingProgram p)
    {
        if (p.Weeks is < 1 or > MaxWeeks) return $"1 to {MaxWeeks} weeks.";
        if (p.Name is { } name && !WorkoutCode.IsName(name)) return "The name is too long or has a character that isn't allowed.";
        if (p.Workouts.Count is < 1 or > MaxWorkouts) return $"1 to {MaxWorkouts} different workouts.";
        if (p.Week.Count is < 1 or > MaxInWeek) return $"1 to {MaxInWeek} workouts in a week.";
        if (!p.Week.Distinct().SequenceEqual(Enumerable.Range(1, p.Workouts.Count))) return "The workouts are in the order in which they first come, and each of them comes.";
        if (p.MoreSeconds is { } s && (s.FromWeek < 2 || s.FromWeek > p.Weeks || s.Amount is < 1 or > MaxMoreSeconds)) return "More seconds come from the second week or later.";
        if (p.MoreRounds is { } r && (r.FromWeek < 2 || r.FromWeek > p.Weeks || r.Amount is < 1 or > MaxMoreRounds)) return "More rounds come from the second week or later.";
        if (p.Workouts.Select(WorkoutCode.Problem).FirstOrDefault(x => x is not null) is { } problem) return problem;
        return p.Workouts.Select(WorkoutCode.Written).Distinct().Count() < p.Workouts.Count ? "The same workout is written once." : null;
    }
}
