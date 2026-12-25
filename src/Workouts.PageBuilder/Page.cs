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
        var files = new SortedDictionary<string, string>(StringComparer.Ordinal) { ["data.js"] = Data(), ["style.css"] = Drawing.Css + Read("style.css") };
        foreach (var script in Directory.GetFiles(source, "*.js"))
        {
            files.Add(Path.GetFileName(script), Read(Path.GetFileName(script)));
        }
        var all = string.Concat(files.Select(f => f.Key + "\0" + f.Value + "\0"));
        var version = Convert.ToHexStringLower(SHA256.HashData(Encoding.UTF8.GetBytes(all)))[..10];

        if (Directory.Exists(output))
        {
            foreach (var old in Directory.GetDirectories(output, "v-*"))
            {
                Directory.Delete(old, recursive: true);
            }
        }
        var folder = Directory.CreateDirectory(Path.Combine(output, "v-" + version)).FullName;
        foreach (var (name, text) in files)
        {
            File.WriteAllText(Path.Combine(folder, name), text);
        }
        File.WriteAllText(Path.Combine(output, "index.html"), Read("index.html").Replace("{version}", "v-" + version, StringComparison.Ordinal));
        return version;

        string Read(string name) => File.ReadAllText(Path.Combine(source, name)).ReplaceLineEndings("\n");
    }

    /// <summary>All the exercises, texts and drawings, and the daily workouts as codes, so the page doesn't work them out again.</summary>
    public static string Data() => "export default " + JsonSerializer.Serialize(new
    {
        Daily = Enum.GetValues<WorkoutLevel>().ToDictionary(l => (int)l, l => Enumerable.Range(0, DailyCore.CycleDays).Select(i => WorkoutCode.Write(DailyCore.At(i, l)))),
        Exercises = Exercises.All.ToDictionary(e => (int)e.Id, e => new
        {
            Group = e.Group.ToString(), e.Level, Side = e.Side.ToString().ToLowerInvariant(), e.IsHeld, e.Name, e.Why, e.Who, e.How, e.Watch, e.MakeEasier, e.MakeHarder, e.Revision, e.Changed, e.NotRecommended, ReplacedBy = (int?)e.ReplacedBy, Svg = Drawing.Svg(e.Id),
        }),
        Moves = Enum.GetValues<MoveWord>().ToDictionary(w => w.ToString(), PageTexts.Of),
        Groups = Enum.GetValues<ExerciseGroup>().ToDictionary(g => g.ToString(), PageTexts.Of),
        Kinds = PageTexts.Kinds,
        PageTexts.Texts,
    }, Json) + ";\n";
}
