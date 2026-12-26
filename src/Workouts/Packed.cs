using System.Text;

namespace Workouts;

/// <summary>
/// Packs a workout or a program into few characters: numbers in as many bits as they need, six bits in each character of the link. The page does the same in page/packed.js.
/// A sign at the end holds twelve bits that come from all the others, so a letter that changed on the way is noticed.
/// </summary>
internal static class Packed
{
    internal const string Letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";

    /// <summary>What is inside, in the first three bits. Another number is from a later version.</summary>
    internal const int Program = 0, Workout = 1;

    /// <summary>The common times in four bits; another one is written whole after 15. A list never changes: old links are read with it.</summary>
    internal static readonly int[] Work = [10, 15, 20, 25, 30, 35, 40, 45, 50, 60, 75, 80, 90, 100, 120];
    internal static readonly int[] Rest = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 60, 75, 90, 120, 180];

    /// <summary>Five bits for a common letter; 31 says that seven bits of any letter come.</summary>
    internal const string Hebrew = " אבגדהוזחטיךכלםמןנסעףפץצקרשת,-\"";
    internal const string Latin = " abcdefghijklmnopqrstuvwxyz,-'.";
    internal static readonly string Any = string.Concat(Enumerable.Range(32, 95).Select(c => (char)c)) + "אבגדהוזחטיךכלםמןנסעףפץצקרשת\u05F3\u05F4\u05BE\u2013";

    internal static string Sign(string text)
    {
        var sign = 0x5a5;
        foreach (var letter in text)
        {
            sign = ((sign * 31) + Letters.IndexOf(letter, StringComparison.Ordinal) + 1) % 4093; // a prime, so each place counts
        }
        return $"{Letters[sign >> 6]}{Letters[sign & 63]}";
    }
}

internal sealed class Packer
{
    private readonly List<int> _bits = [];

    public void Put(int value, int count)
    {
        for (var i = count - 1; i >= 0; i--)
        {
            _bits.Add((value >> i) & 1);
        }
    }

    public void Flag(bool value) => Put(value ? 1 : 0, 1);

    /// <summary>Seven bits, and then four more as long as there are.</summary>
    public void Long(int value)
    {
        Put(value & 127, 7);
        for (var left = value >> 7; left > 0; left >>= 4)
        {
            Flag(true);
            Put(left & 15, 4);
        }
        Flag(false);
    }

    public void Work(int value) => Listed(Packed.Work, value, 11);

    public void Rest(int value) => Listed(Packed.Rest, value, 10);

    public void Name(string? name)
    {
        Flag(name is not null);
        if (name is null)
        {
            return;
        }
        var isLatin = Size(name, Packed.Latin) < Size(name, Packed.Hebrew);
        Flag(isLatin);
        Put(name.Length - 1, 6);
        foreach (var letter in name)
        {
            var at = (isLatin ? Packed.Latin : Packed.Hebrew).IndexOf(letter, StringComparison.Ordinal);
            Put(at < 0 ? 31 : at, 5);
            if (at < 0)
            {
                Put(Packed.Any.IndexOf(letter, StringComparison.Ordinal), 7);
            }
        }
    }

    public string Text()
    {
        var text = string.Concat(_bits.Chunk(6).Select(six => Packed.Letters[Enumerable.Range(0, 6).Aggregate(0, (sum, j) => (sum * 2) + six.ElementAtOrDefault(j))]));
        return text + Packed.Sign(text);
    }

    private void Listed(int[] list, int value, int count)
    {
        var at = Array.IndexOf(list, value);
        Put(at < 0 ? 15 : at, 4);
        if (at < 0)
        {
            Put(value, count);
        }
    }

    private static int Size(string name, string table) => name.Sum(c => table.Contains(c, StringComparison.Ordinal) ? 5 : 12);
}

/// <summary>Reads what a <see cref="Packer"/> wrote.</summary>
internal sealed class Unpacker
{
    private readonly string _inside;
    private int _at;

    private Unpacker(string inside) => _inside = inside;

    /// <summary>Null when the sign at the end is another one.</summary>
    public static Unpacker? Of(string text) => text.Length > 2 && text.All(c => Packed.Letters.Contains(c, StringComparison.Ordinal)) && Packed.Sign(text[..^2]) == text[^2..] ? new Unpacker(text[..^2]) : null;

    /// <exception cref="FormatException">The code ends too early.</exception>
    public int Take(int count)
    {
        var value = 0;
        for (; count > 0; count--, _at++)
        {
            if (_at >= _inside.Length * 6)
            {
                throw new FormatException("The code ends too early.");
            }
            value = (value * 2) + ((Packed.Letters.IndexOf(_inside[_at / 6], StringComparison.Ordinal) >> (5 - (_at % 6))) & 1);
        }
        return value;
    }

    public bool Flag() => Take(1) == 1;

    public int Long()
    {
        var value = Take(7);
        for (var shift = 7; Flag(); shift += 4)
        {
            value += shift > 11 ? throw new FormatException("Not a number of an exercise.") : Take(4) << shift;
        }
        return value;
    }

    public int Work() => Listed(Packed.Work, 11);

    public int Rest() => Listed(Packed.Rest, 10);

    public string? Name()
    {
        if (!Flag())
        {
            return null;
        }
        var table = Flag() ? Packed.Latin : Packed.Hebrew;
        var name = new StringBuilder();
        for (var left = Take(6) + 1; left > 0; left--)
        {
            var letter = Take(5);
            var any = letter < 31 ? -1 : Take(7);
            name.Append(letter < 31 ? table[letter] : any < Packed.Any.Length ? Packed.Any[any] : '\0'); // that isn't allowed in a name
        }
        return name.ToString();
    }

    private int Listed(int[] list, int count) => Take(4) is var at && at < list.Length ? list[at] : Take(count);
}

/// <summary>A workout, alone or in a program.</summary>
internal static class PackedWorkout
{
    public static void Put(Packer packed, Workout w)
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

    public static Workout Read(Unpacker packed)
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
}
