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
        // The sounds have folders of their own, named by their content: a page of an older version, still open somewhere, finds them after a new one is published.
        // The songs are apart from the voice, because a workout that runs brings its next song only when it is needed, and the voice changes more often.
        var soundFolder = FolderOf("s-", sounds.Where(s => !IsSong(s.Key)));
        var songFolder = FolderOf("m-", sounds.Where(s => IsSong(s.Key)));
        // The videos too: a television may still play one when a new version of the page is published.
        var videos = Directory.Exists(Path.Combine(source, "video")) ? Directory.GetFiles(Path.Combine(source, "video"), "*.mp4").Order(StringComparer.Ordinal).ToList() : [];
        using var videoHash = IncrementalHash.CreateHash(HashAlgorithmName.SHA256);
        videos.ForEach(video => videoHash.AppendData(File.ReadAllBytes(video)));
        var videoFolder = "f-" + Convert.ToHexStringLower(videoHash.GetHashAndReset())[..10];
        files.Add("videos.js", $"export const folder = \"{videoFolder}\";\nexport default " + JsonSerializer.Serialize(videos.Select(Path.GetFileNameWithoutExtension)) + ";\n");
        files.Add("sounds.js", $"export const folder = \"{soundFolder}\";\nexport const songFolder = \"{songFolder}\";\nexport default " + JsonSerializer.Serialize(sounds.Keys) + ";\n");

        using var hash = IncrementalHash.CreateHash(HashAlgorithmName.SHA256);
        foreach (var (name, text) in files)
        {
            hash.AppendData(Encoding.UTF8.GetBytes(name + "\0" + text + "\0"));
        }
        var version = Convert.ToHexStringLower(hash.GetHashAndReset())[..10];

        if (Directory.Exists(output))
        {
            foreach (var old in Directory.GetDirectories(output, "?-*"))
            {
                Directory.Delete(old, recursive: true);
            }
        }
        var folder = Directory.CreateDirectory(Path.Combine(output, "v-" + version)).FullName;
        foreach (var (name, text) in files)
        {
            File.WriteAllText(Path.Combine(folder, name), text);
        }
        foreach (var (name, content) in sounds)
        {
            var file = Path.Combine(output, IsSong(name) ? songFolder : soundFolder, name + ".mp3");
            Directory.CreateDirectory(Path.GetDirectoryName(file)!);
            File.WriteAllBytes(file, content);
        }
        foreach (var video in videos)
        {
            File.Copy(video, Path.Combine(Directory.CreateDirectory(Path.Combine(output, videoFolder)).FullName, Path.GetFileName(video)));
        }
        // The day is only here and not in what the version is made of, so the same page has the same version on any day.
        File.WriteAllText(Path.Combine(output, "index.html"), WithVersion("index.html").Replace("{built}", DateTime.UtcNow.ToString("yyyy-MM-dd'T'HH:mm'Z'", CultureInfo.InvariantCulture), StringComparison.Ordinal));
        // These keep their address: an installed page asks for them again by name.
        foreach (var file in Directory.GetFiles(Path.Combine(source, "root")))
        {
            File.Copy(file, Path.Combine(output, Path.GetFileName(file)), overwrite: true);
        }
        File.WriteAllText(Path.Combine(output, "sw.js"), WithVersion(Path.Combine("root", "sw.js")).Replace("{sounds}", soundFolder, StringComparison.Ordinal).Replace("{songs}", songFolder, StringComparison.Ordinal).Replace("{files}", JsonSerializer.Serialize(files.Keys), StringComparison.Ordinal));
        return version;

        string WithVersion(string name) => Read(name).Replace("{version}", "v-" + version, StringComparison.Ordinal);

        string Read(string name) => File.ReadAllText(Path.Combine(source, name)).ReplaceLineEndings("\n");
    }

    /// <summary>The voice is in a folder for each language, and the songs are beside them.</summary>
    private static bool IsSong(string name) => !name.Contains('/', StringComparison.Ordinal);

    private static string FolderOf(string prefix, IEnumerable<KeyValuePair<string, byte[]>> sounds)
    {
        using var hash = IncrementalHash.CreateHash(HashAlgorithmName.SHA256);
        foreach (var (name, content) in sounds.OrderBy(s => s.Key, StringComparer.Ordinal))
        {
            hash.AppendData(Encoding.UTF8.GetBytes(name + "\0"));
            hash.AppendData(content);
        }
        return prefix + Convert.ToHexStringLower(hash.GetHashAndReset())[..10];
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
        Ready = ReadyWorkouts.All.Select(w => new { Goal = w.Goal.ToString().ToLowerInvariant(), Level = (int)w.Level, w.Name, w.About, Code = WorkoutCode.Write(w.Workout) }),
        Family = FamilyWorkouts.All.Select(w => new { w.Name, w.About, Code = WorkoutCode.Write(w.Workout) }),
        Goals = Enum.GetValues<WorkoutGoal>().ToDictionary(g => g.ToString().ToLowerInvariant(), PageTexts.Of),
        Exercises = Exercises.All.ToDictionary(e => (int)e.Id, e => new
        {
            Group = e.Group.ToString(), e.Level, e.Sets, e.Seconds, Side = e.Side.ToString().ToLowerInvariant(), e.IsHeld, Needs = e.Needs.Select(n => n.ToString().ToLowerInvariant()), e.Name, e.Why, e.Who, e.How, e.Watch, Feet = Footwear.Advice(e.Id), e.MakeEasier, e.MakeHarder, e.Revision, e.Changed, e.NotRecommended, ReplacedBy = (int?)e.ReplacedBy, Main = Parts(Muscles.Of(e.Id).Main), Also = Parts(Muscles.Of(e.Id).Also), Svg = Drawing.Svg(e.Id),
        }),
        Moves = Enum.GetValues<MoveWord>().ToDictionary(w => w.ToString(), PageTexts.Of),
        Groups = Enum.GetValues<ExerciseGroup>().ToDictionary(g => g.ToString(), PageTexts.Of),
        Kinds = PageTexts.Kinds,
        PageTexts.Texts,
    }, Json) + ";\n";
}
