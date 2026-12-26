using System.Globalization;
using System.Text;

namespace Workouts;

/// <summary>
/// The fuller figure: a body with the shape of a person, in place of lines of one width.
/// A thigh, a foot or a head is one shape that is moved and turned; only a back that bends is a new shape at every moment.
/// </summary>
public static partial class Drawing
{
    private const string Hair = "#4a352b";

    /// <summary>The hands behind the head and the elbows out to the sides, so that from the side both parts of the arm look short and the face is seen.</summary>
    private static Body ElbowsOut(Body b)
    {
        var up = (b.Head - b.Shoulder) * (1 / (b.Head - b.Shoulder).Length);
        var front = FrontOf(up);
        var (elbow, hand) = (b.Shoulder + (up * 9) + (front * 14), b.Head + (up * 1) - (front * 5.5));
        return b with { ElbowN = elbow, HandN = hand, ElbowF = elbow, HandF = hand };
    }

    private static bool HasFullerFigure(ExerciseId exercise) => exercise is ExerciseId.Squat or ExerciseId.Plank or ExerciseId.Crunch;

    /// <summary>The same colour, darker: 1 leaves it as it is.</summary>
    private static string Dark(string colour, double k)
    {
        var c = Convert.ToInt32(colour[1..], 16);
        int Part(int shift) => (int)Math.Round(((c >> shift) & 255) * k);
        return $"#{Part(16):x2}{Part(8):x2}{Part(0):x2}";
    }

    /// <summary>A smooth closed line through the points.</summary>
    private static string Smooth(IReadOnlyList<P> p)
    {
        var n = p.Count;
        var s = new StringBuilder($"M{N(p[0].X)} {N(p[0].Y)}");
        for (var i = 0; i < n; i++)
        {
            var (a, b, c, d) = (p[(i + n - 1) % n], p[i], p[(i + 1) % n], p[(i + 2) % n]);
            var (u, v) = (b + ((c - a) * (1 / 6.0)), c - ((d - b) * (1 / 6.0)));
            s.Append(CultureInfo.InvariantCulture, $"C{N(u.X)} {N(u.Y)} {N(v.X)} {N(v.Y)} {N(c.X)} {N(c.Y)}");
        }
        return s.Append('Z').ToString();
    }

    /// <summary>The front of a body whose head is that way: right of a standing figure, above one that lies on its back.</summary>
    private static P FrontOf(P up) => new P(-up.Y, up.X) * (1 / Math.Max(0.001, up.Length));

    // How far the body reaches before and behind the line from the shoulder to the hip, at seven places.
    private static readonly double[] Before = [5.5, 8.2, 8.8, 8.2, 7.8, 7.2, 6], Behind = [6.4, 8, 7.8, 7, 6.6, 7.6, 8.6];

    private static P[] Seven(Body b) => b.Back() is { Length: 7 } back ? back : [.. Enumerable.Range(0, 7).Select(i => Lerp(b.Shoulder, b.Hip, i / 6.0))];

    /// <summary>The body from the side, from one of the seven places to the hip.</summary>
    private static List<P> SideOutline(Body b, int from)
    {
        var back = Seven(b);
        P Way(int i) => back[Math.Max(0, i - 1)] - back[Math.Min(6, i + 1)];
        var places = Enumerable.Range(from, 7 - from).ToList();
        List<P> points = [.. places.Select(i => back[i] + (FrontOf(Way(i)) * Before[i]))];
        var end = Way(6) * (1 / Way(6).Length);
        points.Add(back[6] - (end * 7.5) + (FrontOf(end) * -1.5));
        places.Reverse();
        points.AddRange(places.Select(i => back[i] - (FrontOf(Way(i)) * Behind[i])));
        if (from == 0)
        {
            var top = Way(0) * (1 / Way(0).Length);
            points.Add(back[0] + (top * 5.5) - (FrontOf(top) * 1));
        }
        return points;
    }

    private static void DrawFuller(StringBuilder s, IReadOnlyList<Body> bodies, Muscle works, string? timing)
    {
        var isTurned = bodies[0].IsTurned;

        void Animated(string name, List<string> values, string rest) =>
            s.Append(values.Distinct().Count() == 1 || timing is null ? "" : $"<{name} {rest} values=\"{string.Join(';', values)}\" {timing}/>");

        // Shapes drawn along a bone that starts at 0,0 and goes right; what is above the bone is the front of the body.
        void Bone(Func<Body, P> from, Func<Body, P> to, double length, string shapes, double least = 0)
        {
            var angles = new List<double>();
            foreach (var b in bodies)
            {
                var way = to(b) - from(b);
                var angle = Math.Atan2(way.Y, way.X) * 180 / Math.PI;
                while (angles.Count > 0 && angle - angles[^1] > 180) { angle -= 360; }
                while (angles.Count > 0 && angle - angles[^1] < -180) { angle += 360; }
                angles.Add(angle);
            }
            var move = bodies.Select(b => $"{N(from(b).X)} {N(from(b).Y)}").ToList();
            var turn = angles.Select(N).ToList();
            var size = bodies.Select(b => Math.Max(least, (to(b) - from(b)).Length / length).ToString("0.##", CultureInfo.InvariantCulture) + " 1").ToList();
            s.Append($"<g transform=\"translate({move[0]})\">");
            Animated("animateTransform", move, "attributeName=\"transform\" type=\"translate\"");
            s.Append($"<g transform=\"rotate({turn[0]})\">");
            Animated("animateTransform", turn, "attributeName=\"transform\" type=\"rotate\"");
            s.Append($"<g transform=\"scale({size[0]})\">");
            Animated("animateTransform", size, "attributeName=\"transform\" type=\"scale\"");
            s.Append(shapes).Append("</g></g></g>");
        }

        void Shape(string fill, Func<Body, List<P>> points, double edge = 0)
        {
            var values = bodies.Select(b => Smooth(points(b))).ToList();
            s.Append($"<path fill=\"{fill}\"{(edge > 0 ? $" stroke=\"{fill}\" stroke-width=\"{N(edge)}\" stroke-linejoin=\"round\"" : "")} d=\"{values[0]}\">");
            Animated("animate", values, "attributeName=\"d\"");
            s.Append("</path>");
        }

        void Stripe(string colour, double width, Func<Body, P[]> points)
        {
            var values = bodies.Select(b => string.Join(' ', points(b).Select(p => $"{N(p.X)},{N(p.Y)}"))).ToList();
            s.Append($"<polyline fill=\"none\" stroke=\"{colour}\" stroke-width=\"{N(width)}\" points=\"{values[0]}\">");
            Animated("animate", values, "attributeName=\"points\"");
            s.Append("</polyline>");
        }

        static string Path(string colour, string d, string edge = "") => $"<path fill=\"{colour}\"{(edge == "" ? "" : $" stroke=\"{edge}\" stroke-width=\".7\"")} d=\"{d}\"/>";

        void Leg(Func<Body, P> hip, Func<Body, P> knee, Func<Body, Foot> foot, double k, bool isWorking)
        {
            var (skin, cloth, shoe) = (Dark(Skin, k), Dark(Trousers, k), Dark(Shoes, k));
            Bone(knee, b => foot(b).Ankle, Shin,
                Path(skin, "M0-5.2C7-5.4 18-4.4 33-2.8L33 2.9C27 3 22 5.6 13 6.1C7 6.3 3 5.6 0 5.2A5.2 5.2 0 0 1 0-5.2Z")
                + Path(Dark(skin, .88), "M3 3.6C10 5 18 3.4 33 1.4L33 2.9C27 3 22 5.6 13 6.1C8 6.3 5 5.8 3 5.4Z")
                + Path("#f4f1ea", "M27-3.6L34-3.4 34 3.4 27 3.6Z")); // a sock
            Bone(b => foot(b).Heel, b => foot(b).Toe, 18,
                Path(shoe, "M-3.6 2C-4.4-3-3-7 1-8.4C4-9.2 6.6-8.4 8.4-6C11-4 15-3.6 18.4-2C20.6-.8 21.2.8 21 2.4Z")
                + Path(Dark("#f4f1ea", k), "M-3.8 1.2L21.2 1.2C21.4 3 20.6 3.7 19.4 3.7L-2.4 3.7C-3.6 3.7-4 2.6-3.8 1.2Z"), 0.78);
            Bone(hip, knee, Thigh,
                Path(skin, "M20-6.4L32-5.3A5.3 5.3 0 0 1 32 5.3L20 6.6Z")
                + Path(cloth, "M0-8.4C8-9.2 17-8.6 26.5-6.9L26.5 7C17 8.6 8 9.6 0 8.8A8.6 8.6 0 0 1 0-8.4Z")
                + Path(Dark(cloth, .87), "M0 5.4C9 6.4 18 5.4 26.5 3.6L26.5 7C17 8.6 8 9.6 0 8.8Z")
                + (isWorking ? Path(Works, "M4-1C9-7 19-6.6 25-2.6C20 1.6 10 3 4-1Z") : ""));
        }

        void ArmOf(Func<Body, P> shoulder, Func<Body, P> elbow, Func<Body, P> hand, double k)
        {
            var (skin, cloth) = (Dark(Skin, k), Dark(Shirt, k));
            Bone(shoulder, elbow, Arm, Path(skin, "M4-4.2C10-4.6 15-3.9 20-3.4A3.4 3.4 0 0 1 20 3.4C15 4.4 10 4.6 4 4.2Z", Dark(skin, .8))
                + Path(cloth, "M0-5.4C5-5.8 9-5.4 12.5-4.9L12.5 5C9 5.6 5 5.8 0 5.4A5.4 5.4 0 0 1 0-5.4Z")
                + Path(Dark(cloth, .87), "M0 2.8C5 3.6 9 3.2 12.5 2.6L12.5 5C9 5.6 5 5.8 0 5.4Z"));
            Bone(elbow, hand, Fore, Path(skin, "M0-3.4C5-4.2 11-3 16-2.2C18-3.6 20-3.2 22-2.6C24.6-2 25.4-.4 25 1C24.4 2.8 20 3.2 16 2.3C11 3.4 5 4.2 0 3.4A3.4 3.4 0 0 1 0-3.4Z", Dark(skin, .8))
                + Path(Dark(skin, .88), "M1 1.8C6 2.4 11 1.8 16 .9L16 2.3C11 3.4 5 4.2 1 3.6Z"));
        }

        const double Farther = .78;
        if (isTurned)
        {
            // Seen from a little above, the feet stand on the floor and not on its line: a shadow shows where.
            var (near, far) = (bodies[0].FootN, bodies[0].FootF);
            var middle = Lerp(Lerp(near.Heel, near.Toe, 0.5), Lerp(far.Heel, far.Toe, 0.5), 0.5);
            s.Append($"<ellipse class=\"ex-shadow\" cx=\"{N(middle.X)}\" cy=\"{N(middle.Y + 3)}\" rx=\"24\" ry=\"6\"/>");
        }
        ArmOf(b => b.ShoulderF ?? b.Shoulder, b => b.ElbowF, b => b.HandF, Farther);
        Leg(b => b.HipF ?? b.Hip, b => b.KneeF, b => b.FootF, Farther, isTurned && works.HasFlag(Muscle.FarThigh));

        P Neck(Body b) => b.ShoulderF is { } far ? Lerp(b.Shoulder, far, 0.5) : b.Shoulder;
        Stripe(Dark(Skin, .88), 8, b => [Lerp(Neck(b), b.Head, 0.05), Lerp(Neck(b), b.Head, 0.75)]);
        if (isTurned)
        {
            List<P> Outline(Body b, double from)
            {
                var (sn, sf, hn, hf) = (b.Shoulder, b.ShoulderF!.Value, b.Hip, b.HipF!.Value);
                P Near(double k, double pull) => Lerp(Lerp(sn, hn, k), Lerp(sf, hf, k), pull);
                P Far(double k, double pull) => Lerp(Lerp(sf, hf, k), Lerp(sn, hn, k), pull);
                return from > 0 ? [Near(from, .06), Near(1, -.1), Far(1, -.1), Far(from, .06)]
                    : [Near(0, 0), Near(.3, .02), Near(.65, .1), Near(1, 0), Far(1, 0), Far(.65, .1), Far(.3, .02), Far(0, 0)];
            }
            Shape(Shirt, b => Outline(b, 0), 9);
            Shape(Trousers, b => Outline(b, .84), 11);
        }
        else
        {
            Shape(Shirt, b => SideOutline(b, 0));
            Shape(Trousers, b => SideOutline(b, 5));
        }
        if (works.HasFlag(Muscle.Core))
        {
            Stripe(Works, 6, b => [.. Seven(b)[2..6].Select(p => p + (FrontOf(b.Shoulder - b.Hip) * 2.4))]);
        }
        Leg(b => b.Hip, b => b.KneeN, b => b.FootN, 1, works.HasFlag(Muscle.Thigh));
        if (works.HasFlag(Muscle.Glute))
        {
            Stripe(Works, 10, b => [b.Hip - (FrontOf(b.Shoulder - b.Hip) * 3), b.Hip - (FrontOf(b.Shoulder - b.Hip) * 3) + new P(.1, 0)]);
        }
        // The head, along the line of the neck: right is the top of the head, and above is the back of it.
        Bone(Neck, b => b.Head, 17,
            Path(Skin, "M8-3C9-7 14-9 19-8.4C25-7.8 28-3.6 27.4 1C27 4.6 25 6.8 22 7.4L19.4 7.8 17 10.2C16 10.6 15.6 9.4 15.4 8.2L13 8.4 10.4 8.2C8.4 7.8 7.8 5.6 8.4 3.6Z")
            + Path(Hair, "M11-6.6C13-9.4 17-10.4 21-9.6C27.4-8.4 30-3.6 29 1.6C28.4 5.2 26 7.8 23 7.8C23.6 5 23.4 3 22-.4C19.6.4 17.6 0 16.6-1.6C14.6-2.4 12-3.4 11-6.6Z")
            + Path(Dark(Skin, .85), "M16.4-1.8A1.9 1.9 0 1 1 16.4 2A1.9 1.9 0 1 1 16.4-1.8Z")
            + Path(Hair, "M18.6 5.2A.9.9 0 1 1 18.6 7A.9.9 0 1 1 18.6 5.2Z"));
        ArmOf(b => b.Shoulder, b => b.ElbowN, b => b.HandN, 1);
    }
}
