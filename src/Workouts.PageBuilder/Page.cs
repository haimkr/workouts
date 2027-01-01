using System.Globalization;
using System.Security.Cryptography;
using System.Text;
using System.Text.Encodings.Web;
using System.Text.Json;

namespace Workouts.PageBuilder;

/// <summary>Writes the ready page: index.html, and all the rest in a folder named by its content, so a browser never mixes two versions.</summary>
public static class Page
{
    private static readonly JsonSerializerOptions Json = new() { PropertyNamingPolicy = JsonNamingPolicy.CamelCase, Encoder = JavaScriptEncoder.UnsafeRelaxedJsonEscaping };

    public static string Build(string source, string output)
    {
        var files = new SortedDictionary<string, string>(StringComparer.Ordinal) { ["data.js"] = Data(), ["style.css"] = Drawing.Css.ReplaceLineEndings("\n") + Read("style.css") };
        foreach (var script in Directory.GetFiles(source, "*.js"))
        {
            files.Add(Path.GetFileName(script), Read(Path.GetFileName(script)));
        }
        var sounds = Sounds(source).ToDictionary(name => name, name => File.ReadAllBytes(Path.Combine(source, "sound", name + ".mp3")));
        // Each sound has an address of its own, made of its name and its content: a new song or a corrected line leaves all the others
        // where they were, so a phone that keeps them doesn't bring them again, and an older page that is still open finds them.
        var addresses = sounds.ToDictionary(s => s.Key, s => Convert.ToHexStringLower(SHA256.HashData(s.Value))[..8]);
        // The videos too: a television may still play one when a new version of the page is published.
        var videos = Directory.Exists(Path.Combine(source, "video")) ? Directory.GetFiles(Path.Combine(source, "video"), "*.mp4").Order(StringComparer.Ordinal).ToList() : [];
        using var videoHash = IncrementalHash.CreateHash(HashAlgorithmName.SHA256);
        videos.ForEach(video => videoHash.AppendData(File.ReadAllBytes(video)));
        var videoFolder = "f-" + Convert.ToHexStringLower(videoHash.GetHashAndReset())[..10];
        files.Add("videos.js", $"export const folder = \"{videoFolder}\";\nexport default " + JsonSerializer.Serialize(videos.Select(Path.GetFileNameWithoutExtension)) + ";\n");
        // The small pictures of the figure in three dimensions (tools/pictures), in a folder with a name made of what is in them.
        var strips = Directory.Exists(Path.Combine(source, "strip")) ? Directory.GetFiles(Path.Combine(source, "strip"), "*.webp").Order(StringComparer.Ordinal).ToList() : [];
        using var stripHash = IncrementalHash.CreateHash(HashAlgorithmName.SHA256);
        strips.ForEach(strip => stripHash.AppendData(File.ReadAllBytes(strip)));
        var stripFolder = "p-" + Convert.ToHexStringLower(stripHash.GetHashAndReset())[..10];
        files.Add("strips.js", $"export const folder = \"{stripFolder}\";\nexport default " + JsonSerializer.Serialize(strips.Select(Path.GetFileNameWithoutExtension)) + ";\n");
        files.Add("sounds.js", "export default " + JsonSerializer.Serialize(addresses) + ";\n");

        using var hash = IncrementalHash.CreateHash(HashAlgorithmName.SHA256);
        foreach (var (name, text) in files)
        {
            hash.AppendData(Encoding.UTF8.GetBytes(name + "\0" + text + "\0"));
        }
        // What is behind the page, one for each figure. Only that of the figure that was chosen is asked for (style.css).
        var backdrops = Directory.GetFiles(Path.Combine(source, "backdrop"), "*.webp").Order(StringComparer.Ordinal).ToDictionary(f => "backdrop-" + Path.GetFileName(f), File.ReadAllBytes);
        foreach (var (name, picture) in backdrops)
        {
            hash.AppendData(Encoding.UTF8.GetBytes(name + "\0"));
            hash.AppendData(picture);
        }
        var version = Convert.ToHexStringLower(hash.GetHashAndReset())[..10];

        if (Directory.Exists(output))
        {
            foreach (var old in Directory.GetDirectories(output, "?-*").Concat(Directory.GetDirectories(output, "sounds")).Concat(Directory.GetDirectories(output, "tour")))
            {
                Directory.Delete(old, recursive: true);
            }
        }
        var folder = Directory.CreateDirectory(Path.Combine(output, "v-" + version)).FullName;
        foreach (var (name, text) in files)
        {
            File.WriteAllText(Path.Combine(folder, name), text);
        }
        foreach (var (name, picture) in backdrops)
        {
            File.WriteAllBytes(Path.Combine(folder, name), picture);
        }
        foreach (var (name, content) in sounds)
        {
            var file = Path.Combine(output, "sounds", $"{name}.{addresses[name]}.mp3");
            Directory.CreateDirectory(Path.GetDirectoryName(file)!);
            File.WriteAllBytes(file, content);
        }
        foreach (var video in videos)
        {
            File.Copy(video, Path.Combine(Directory.CreateDirectory(Path.Combine(output, videoFolder)).FullName, Path.GetFileName(video)));
        }
        foreach (var strip in strips)
        {
            File.Copy(strip, Path.Combine(Directory.CreateDirectory(Path.Combine(output, stripFolder)).FullName, Path.GetFileName(strip)));
        }
        // The day is only here and not in what the version is made of, so the same page has the same version on any day.
        File.WriteAllText(Path.Combine(output, "index.html"), WithVersion("index.html").Replace("{built}", DateTime.UtcNow.ToString("yyyy-MM-dd'T'HH:mm'Z'", CultureInfo.InvariantCulture), StringComparison.Ordinal));
        // These keep their address: an installed page asks for them again by name.
        foreach (var file in Directory.GetFiles(Path.Combine(source, "root")))
        {
            File.Copy(file, Path.Combine(output, Path.GetFileName(file)), overwrite: true);
        }
        // The live guide: a folder that no other file needs, and that isn't kept in the phone.
        var guide = Path.Combine(source, "tour");
        foreach (var file in Directory.Exists(guide) ? Directory.GetFiles(guide, "*", SearchOption.AllDirectories) : [])
        {
            var copy = Path.Combine(output, "tour", Path.GetRelativePath(guide, file));
            Directory.CreateDirectory(Path.GetDirectoryName(copy)!);
            File.Copy(file, copy, overwrite: true);
        }
        File.WriteAllText(Path.Combine(output, "sw.js"), WithVersion(Path.Combine("root", "sw.js")).Replace("{files}", JsonSerializer.Serialize(files.Keys), StringComparison.Ordinal).Replace("{pictures}", stripFolder, StringComparison.Ordinal));
        return version;

        string WithVersion(string name) => Read(name).Replace("{version}", "v-" + version, StringComparison.Ordinal);

        string Read(string name) => File.ReadAllText(Path.Combine(source, name)).ReplaceLineEndings("\n");
    }

    /// <summary>The recorded sounds by name, such as he/14: music, and the voice in a folder for each language.</summary>
    public static IReadOnlyList<string> Sounds(string source)
    {
        var folder = Path.Combine(source, "sound");
        return [.. Directory.GetFiles(folder, "*.mp3", SearchOption.AllDirectories)
            .Select(f => Path.ChangeExtension(Path.GetRelativePath(folder, f), null).Replace('\\', '/')).Order(StringComparer.Ordinal)];
    }

    private static IEnumerable<string> Parts(IReadOnlyList<BodyPart> parts) => parts.Select(p => p.ToString().ToLowerInvariant());

    /// <summary>All the exercises, texts and drawings, and the ready workouts as codes, so the page doesn't work them out again.</summary>
    public static string Data() => "export default " + JsonSerializer.Serialize(new
    {
        Ready = ReadyWorkouts.All.Select(w => new { Goal = w.Goal.ToString().ToLowerInvariant(), Level = (int)w.Level, w.Name, w.About, Sports = w.Sports.Select(s => s.ToString().ToLowerInvariant()).Concat(w.IsAerobic ? ["aerobic"] : []).Concat(Standing.Is(w.Workout) ? ["standing"] : []), Code = WorkoutCode.Write(w.Workout) }),
        Tips = Tips.All.Select(x => new { x.About, x.Page, x.Spot, Exercise = (int?)x.Exercise }),
        News = News.All.Select(n => new { n.Id, Day = n.Day.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture), n.Title, n.About, n.Workout, n.Page, Exercise = (int?)n.Exercise }),
        Family = FamilyWorkouts.All.Select(w => new { w.Name, w.About, Code = WorkoutCode.Write(w.Workout) }),
        Programs = ReadyPrograms.All.Select(p => new { Goal = p.Goal.ToString().ToLowerInvariant(), Level = (int)p.Level, p.Name, p.About, Code = new { En = ProgramCode.Write(p.En), He = ProgramCode.Write(p.He) } }),
        Goals = Enum.GetValues<WorkoutGoal>().ToDictionary(g => g.ToString().ToLowerInvariant(), PageTexts.Of),
        Exercises = Exercises.All.ToDictionary(e => (int)e.Id, e => new
        {
            Group = e.Group.ToString(), e.Level, e.Sets, e.Seconds, Side = e.Side.ToString().ToLowerInvariant(), e.IsHeld, Needs = e.Needs.Select(n => n.ToString().ToLowerInvariant()), IsStanding = Standing.Is(e.Id), e.Name, e.Why, e.Who, e.How, e.Watch, Feet = Footwear.Advice(e.Id), e.MakeEasier, e.MakeHarder, e.Revision, e.Changed, e.NotRecommended, ReplacedBy = (int?)e.ReplacedBy, Main = Parts(Muscles.Of(e.Id).Main), Also = Parts(Muscles.Of(e.Id).Also), Warm = WarmUps.Of(e.Id).Select(w => w.ToString().ToLowerInvariant()), Svg = Drawing.Svg(e.Id),
        }),
        Moves = Enum.GetValues<MoveWord>().ToDictionary(w => w.ToString(), PageTexts.Of),
        Groups = Enum.GetValues<ExerciseGroup>().ToDictionary(g => g.ToString(), PageTexts.Of),
        Kinds = PageTexts.Kinds,
        PageTexts.Texts,
    }, Json) + ";\n";
}
