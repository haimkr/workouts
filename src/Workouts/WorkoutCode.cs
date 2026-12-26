using System.Buffers.Text;
using System.Globalization;
using System.Text;
using System.Text.RegularExpressions;

namespace Workouts;

public enum CodeStatus
{
    Ok,
    /// <summary>Broken, cut off, or outside the limits.</summary>
    Bad,
    /// <summary>Written by a later version than this one.</summary>
    Newer,
    /// <summary>Whole, but with an exercise that isn't here.</summary>
    UnknownExercise,
}

/// <param name="UnknownAt">The place of the first unknown exercise, from 1; 0 when there is none.</param>
public sealed record ReadCode(CodeStatus Status, Workout? Workout = null, int UnknownAt = 0);

/// <summary>
/// A workout as the short code of a link (DESIGN.md §5). There is one way to write each workout, and anything else is refused.
/// The page reads the same code in JavaScript (page/code.js); tests/codes.json holds both to the same answers.
/// </summary>
public static partial class WorkoutCode
{
    public const int MaxLength = 700, MaxSteps = 30, MinSeconds = 5, MaxSeconds = 1800, MaxRepetitions = 200, MaxRest = 600, MaxRounds = 20, MaxNameLength = 40;

    /// <summary>All the timed work and rest. Repetitions have no known time and count as 0.</summary>
    public const int MaxTotalSeconds = 7200;

    private const string Number = "(?:0|[1-9][0-9]{0,3})";
    private const string Step = Number + "(?:[sr]" + Number + ")?(?:p" + Number + ")?(?:v" + Number + ")?";

    [GeneratedRegex(@"\A([1-9][0-9]{0,2})\.", RegexOptions.CultureInvariant)]
    private static partial Regex Version();

    [GeneratedRegex(@"\A1\.([a-z])\.([sr])(" + Number + ")p(" + Number + @")\.(" + Number + @")\.(?:n([A-Za-z0-9_-]{1,160})\.)?(" + Step + "(?:-" + Step + @")*)\.z\z", RegexOptions.CultureInvariant)]
    private static partial Regex Whole();

    [GeneratedRegex(@"\A(" + Number + ")(?:([sr])(" + Number + "))?(?:p(" + Number + "))?(?:v(" + Number + @"))?\z", RegexOptions.CultureInvariant)]
    private static partial Regex OneStep();

    public static ReadCode Read(string? code)
    {
        var bad = new ReadCode(CodeStatus.Bad);
        if (code is null || Version().Match(code) is not { Success: true } version)
        {
            return bad;
        }
        return version.Groups[1].Value switch
        {
            "1" => ReadFirst(code),
            "2" => ReadPacked(code),
            _ => new ReadCode(CodeStatus.Newer),
        };
    }

    /// <summary>The second way to write a code, and the one that is written now.</summary>
    private static ReadCode ReadPacked(string code)
    {
        var bad = new ReadCode(CodeStatus.Bad);
        if (code.Length is < 4 or > MaxLength || code[^1] != 'z' || Unpacker.Of(code[2..^1]) is not { } packed)
        {
            return bad;
        }
        try
        {
            if (packed.Take(3) != Packed.Workout)
            {
                return new ReadCode(CodeStatus.Newer);
            }
            var workout = PackedWorkout.Read(packed);
            if (packed.Flag())
            {
                return new ReadCode(CodeStatus.Newer); // something that this version doesn't know comes after it
            }
            if (Problem(workout) is not null || Pack(workout) != code)
            {
                return bad; // outside the limits, or not the one way to write it
            }
            var unknown = workout.Steps.ToList().FindIndex(s => Exercises.Find(s.Exercise) is null);
            return unknown >= 0 ? new ReadCode(CodeStatus.UnknownExercise, UnknownAt: unknown + 1) : new ReadCode(CodeStatus.Ok, workout);
        }
        catch (FormatException)
        {
            return bad;
        }
    }

    /// <summary>The first way to write a code. It isn't written any more, and links that were sent with it keep working.</summary>
    private static ReadCode ReadFirst(string code)
    {
        var bad = new ReadCode(CodeStatus.Bad);
        if (code.Length > MaxLength || Whole().Match(code) is not { Success: true } whole)
        {
            return bad;
        }
        string? name = null;
        if (whole.Groups[6].Success && (name = ReadName(whole.Groups[6].Value)) is null)
        {
            return bad;
        }
        var steps = new List<WorkoutStep>();
        foreach (var part in whole.Groups[7].Value.Split('-'))
        {
            var step = OneStep().Match(part);
            steps.Add(new WorkoutStep((ExerciseId)Int(step.Groups[1]), step.Groups[2].Success ? ReadAmount(step.Groups[2], step.Groups[3]) : null, step.Groups[4].Success ? Int(step.Groups[4]) : null,
                step.Groups[5].Success ? Int(step.Groups[5]) : 0));
            if (step.Groups[5].Value == "0")
            {
                return bad; // 0 is written by leaving it out
            }
        }
        var workout = new Workout(whole.Groups[1].Value[0], ReadAmount(whole.Groups[2], whole.Groups[3]), Int(whole.Groups[4]), Int(whole.Groups[5]), steps, name);
        if (Problem(workout) is not null || steps.Any(s => s.Amount == workout.Amount || s.Rest == workout.Rest))
        {
            return bad;
        }
        var unknown = steps.FindIndex(s => Exercises.Find(s.Exercise) is null);
        return unknown >= 0 ? new ReadCode(CodeStatus.UnknownExercise, UnknownAt: unknown + 1) : new ReadCode(CodeStatus.Ok, workout);
    }

    /// <exception cref="ArgumentException">The workout is outside the limits, or has an exercise that isn't in the library.</exception>
    public static string Write(Workout workout)
    {
        ArgumentNullException.ThrowIfNull(workout);
        if (Problem(workout) is { } problem)
        {
            throw new ArgumentException(problem, nameof(workout));
        }
        if (workout.Steps.FirstOrDefault(s => Exercises.Find(s.Exercise) is null) is { } unknown)
        {
            throw new ArgumentException($"Exercise {unknown.Exercise} isn't in the library.", nameof(workout));
        }
        return Pack(workout);
    }

    /// <summary>The code of a workout that was already checked.</summary>
    internal static string Pack(Workout workout)
    {
        var packed = new Packer();
        packed.Put(Packed.Workout, 3);
        PackedWorkout.Put(packed, workout);
        packed.Flag(false); // nothing more
        return $"2.{packed.Text()}z"; // a letter at the end, because a message may leave a dash out of the link
    }

    /// <summary>What a name may hold: plain Latin, Hebrew letters and a few marks. No hidden or direction characters.</summary>
    public static bool IsName(string name)
    {
        ArgumentNullException.ThrowIfNull(name);
        return name.Length is >= 1 and <= MaxNameLength && name[0] != ' ' && name[^1] != ' ' && !name.Contains("  ", StringComparison.Ordinal)
            && name.All(c => c is >= ' ' and <= '~' or >= '\u05D0' and <= '\u05EA' or '\u05F3' or '\u05F4' or '\u05BE' or '\u2013');
    }

    internal static string? Problem(Workout w)
    {
        if (w.Kind is < 'a' or > 'z') return "The kind is one letter, a to z.";
        if (w.Name is { } name && !IsName(name)) return "The name is too long or has a character that isn't allowed.";
        if (w.Rounds is < 1 or > MaxRounds) return $"1 to {MaxRounds} rounds.";
        if (w.Steps.Count is < 1 or > MaxSteps) return $"1 to {MaxSteps} steps.";
        if (w.Steps.Any(s => (int)s.Exercise is < 1 or > 9999)) return "An exercise number is 1 to 9999.";
        if (w.Steps.Any(s => s.Revision is < 0 or > Exercise.MaxRevision)) return $"A revision is 0 to {Exercise.MaxRevision}.";
        if (w.Steps.Select(w.AmountOf).Append(w.Amount).Any(a => a.IsTime ? a.Value is < MinSeconds or > MaxSeconds : a.Value is < 1 or > MaxRepetitions)) return "An amount is outside the limits.";
        if (w.Steps.Select(w.RestOf).Append(w.Rest).Any(r => r is < 0 or > MaxRest)) return $"A rest is 0 to {MaxRest} seconds.";
        return w.Rounds * w.Steps.Sum(s => (w.AmountOf(s) is { IsTime: true } a ? a.Value : 0) + w.RestOf(s)) > MaxTotalSeconds ? "The workout is too long." : null;
    }

    private static string? ReadName(string encoded)
    {
        try
        {
            var bytes = Base64Url.DecodeFromChars(encoded);
            var name = new UTF8Encoding(false, throwOnInvalidBytes: true).GetString(bytes);
            return Base64Url.EncodeToString(bytes) == encoded && IsName(name) ? name : null;
        }
        catch (Exception ex) when (ex is FormatException or DecoderFallbackException)
        {
            return null;
        }
    }

    private static Amount ReadAmount(Group unit, Group value) => new(Int(value), unit.Value == "s");

    private static int Int(Group digits) => int.Parse(digits.ValueSpan, NumberStyles.None, CultureInfo.InvariantCulture);
}
