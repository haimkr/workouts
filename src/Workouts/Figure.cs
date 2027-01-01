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

    /// <summary>
    /// The fingertips beside the ears and the elbows out to the sides: from the side the upper arm looks short, and the face is seen.
    /// From 0 to 1 the near or the far elbow comes forward.
    /// </summary>
    private static Body FingersAtEars(Body b, double near = 0, double far = 0)
    {
        var up = (b.Head - b.Shoulder) * (1 / (b.Head - b.Shoulder).Length);
        var front = FrontOf(up);
        var ear = b.Head - (front * 1) - (up * 0.5);
        P Elbow(double forward) => Lerp(b.Shoulder - (up * 1) + (front * 9), b.Shoulder + (up * 3) + (front * 19), forward);
        P Hand(P elbow) => ear - ((ear - elbow) * (4.5 / (ear - elbow).Length));
        var (n, f) = (Elbow(near), Elbow(far));
        return b with { ElbowN = n, HandN = Hand(n), ElbowF = f, HandF = Hand(f) };
    }

    private static P Mirror(P p) => new(200 - p.X, p.Y);

    /// <summary>The other way round: the head is where the feet were.</summary>
    private static Body Mirrored(Body b)
    {
        static Foot F(Foot f) => new(Mirror(f.Heel), Mirror(f.Ankle), Mirror(f.Toe)) { Bend = f.Bend is { } bend ? Mirror(bend) : null };
        return new Body(Mirror(b.Head), Mirror(b.Shoulder), Mirror(b.Hip), Mirror(b.KneeN), F(b.FootN), Mirror(b.KneeF), F(b.FootF), Mirror(b.ElbowN), Mirror(b.HandN), Mirror(b.ElbowF), Mirror(b.HandF))
            { Weight = b.Weight?.Select(Mirror).ToArray() };
    }

    /// <summary>The same colour, darker: 1 leaves it as it is.</summary>
    private static string Dark(string colour, double k)
    {
        var c = Convert.ToInt32(colour[1..], 16);
        int Part(int shift) => (int)Math.Round(((c >> shift) & 255) * k);
        return $"#{Part(16):x2}{Part(8):x2}{Part(0):x2}";
    }

    /// <summary>A smooth closed line through the points. A tight one doesn't swing out at a corner, where a short side meets a long one.</summary>
    private static string Smooth(IReadOnlyList<P> p, bool isTight = false)
    {
        var n = p.Count;
        var s = new StringBuilder($"M{N(p[0].X)} {N(p[0].Y)}");
        for (var i = 0; i < n; i++)
        {
            var (a, b, c, d) = (p[(i + n - 1) % n], p[i], p[(i + 1) % n], p[(i + 2) % n]);
            double Pull(P way) => isTight ? Math.Min(1 / 6.0, (c - b).Length / (3 * Math.Max(.01, way.Length))) : 1 / 6.0;
            var (u, v) = (b + ((c - a) * Pull(c - a)), c - ((d - b) * Pull(d - b)));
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

    /// <summary>A foot that is only an ankle and a way: the heel and the toe are worked out, so that it is as long as any other.</summary>
    private static Foot Whole(Foot f)
    {
        if (f.Heel != f.Ankle)
        {
            return f;
        }
        var way = (f.Toe - f.Ankle) * (1 / Math.Max(0.001, (f.Toe - f.Ankle).Length));
        var heel = f.Ankle - (way * 5) - (new P(way.Y, -way.X) * 7);
        return f with { Heel = heel, Toe = heel + (way * 19) };
    }

    /// <summary>On its side the body is seen from the front, so both shoulders and both hips are seen, one above the other.</summary>
    private static Body OnSide(Body b)
    {
        var up = (b.Shoulder - b.Hip) * (1 / (b.Shoulder - b.Hip).Length);
        var down = up.X > 0 ? new P(-up.Y, up.X) : new P(up.Y, -up.X); // to the floor
        return b with { Shoulder = b.Shoulder - (down * 7), ShoulderF = b.Shoulder + (down * 7), Hip = b.Hip - (down * 5), HipF = b.Hip + (down * 5) };
    }

    /// <summary>The darker part along the back of the shirt.</summary>
    private static List<P> BackShade(Body b)
    {
        var back = Seven(b);
        P Edge(int i, double k) => back[i] - (FrontOf(back[Math.Max(0, i - 1)] - back[Math.Min(6, i + 1)]) * (Behind[i] * k));
        return [Edge(0, .7), Edge(1, .45), Edge(3, .4), Edge(5, .5), Edge(5, 1), Edge(3, 1), Edge(1, 1), Edge(0, 1)];
    }

    private static string Light(string colour, double k)
    {
        var c = Convert.ToInt32(colour[1..], 16);
        int Part(int shift) => (int)Math.Round(255 - ((255 - ((c >> shift) & 255)) * k));
        return $"#{Part(16):x2}{Part(8):x2}{Part(0):x2}";
    }

    private static void Draw(StringBuilder s, IReadOnlyList<Body> bodies, IReadOnlyList<BodyPart> works, Legs legs, bool isBare, string? timing, string between = "")
    {
        var first = bodies[0];
        var isTurned = first.IsTurned;
        var isFront = first.HipF is not null && !isTurned;
        const double Farther = .78;

        void Animated(string name, List<string> values, string rest)
        {
            if (timing is not null && values.Distinct().Count() > 1)
            {
                s.Append($"<{name} {rest} values=\"{string.Join(';', values)}\" {timing}/>");
            }
        }

        // Shapes drawn along a bone that starts at 0,0 and goes right; what is above the bone is the front of the body.
        void Bone(Func<Body, P> from, Func<Body, P> to, double length, string shapes, double least = 0)
        {
            var angles = new List<double>();
            foreach (var b in bodies)
            {
                var way = to(b) - from(b);
                var angle = Math.Atan2(way.Y, way.X) * 180 / Math.PI;
                while (angles.Count > 0 && angle - angles[^1] > 180)
                {
                    angle -= 360;
                }
                while (angles.Count > 0 && angle - angles[^1] < -180)
                {
                    angle += 360;
                }
                angles.Add(angle);
            }
            var move = bodies.Select(b => $"{N(from(b).X)} {N(from(b).Y)}").ToList();
            var turn = angles.Select(N).ToList();
            var size = bodies.Select(b => Math.Max(least, (to(b) - from(b)).Length / length).ToString("0.##", CultureInfo.InvariantCulture) + " 1").ToList();
            var isSized = size.Any(z => z != "1 1");
            s.Append($"<g transform=\"translate({move[0]})\">");
            Animated("animateTransform", move, "attributeName=\"transform\" type=\"translate\"");
            s.Append($"<g transform=\"rotate({turn[0]})\">");
            Animated("animateTransform", turn, "attributeName=\"transform\" type=\"rotate\"");
            if (isSized)
            {
                s.Append($"<g transform=\"scale({size[0]})\">");
                Animated("animateTransform", size, "attributeName=\"transform\" type=\"scale\"");
            }
            s.Append(shapes).Append(isSized ? "</g></g></g>" : "</g></g>");
        }

        void Shape(string fill, Func<Body, List<P>> points, double edge = 0, bool isTight = false)
        {
            var values = bodies.Select(b => Smooth(points(b), isTight)).ToList();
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

        void Round(string colour, double size, Func<Body, P> middle) => Stripe(colour, size, b => [middle(b), middle(b) + new P(0.1, 0)]);

        static string Path(string colour, string d, string edge = "") => $"<path fill=\"{colour}\"{(edge == "" ? "" : $" stroke=\"{edge}\" stroke-width=\".7\"")} d=\"{d}\"/>";
        static string Muscled(string d, string light) => Path(Works, d) + Crease("#ffc27a", light, 1);
        static string Crease(string colour, string d, double width = 1.1) => $"<path fill=\"none\" stroke=\"{colour}\" stroke-width=\"{N(width)}\" d=\"{d}\"/>";
        static string Oval(string colour, double x, double y, double rx, double ry, string edge = "") =>
            $"<ellipse fill=\"{colour}\"{(edge == "" ? "" : $" stroke=\"{edge}\" stroke-width=\".7\"")} cx=\"{N(x)}\" cy=\"{N(y)}\" rx=\"{N(rx)}\" ry=\"{N(ry)}\"/>";

        // A knee or an elbow is drawn by itself, half way between the two bones, so that it is seen where the limb bends.
        void Bend(Func<Body, P> a, Func<Body, P> joint, Func<Body, P> c, string shapes)
        {
            static P One(P p) => p * (1 / Math.Max(0.001, p.Length));
            Bone(joint, b =>
            {
                var (into, outOf) = (One(joint(b) - a(b)), One(c(b) - joint(b)));
                var way = into + outOf;
                return joint(b) + (way.Length < 0.15 ? new P(-into.Y, into.X) : One(way));
            }, 1, shapes);
        }

        void Leg(Func<Body, P> hip, Func<Body, P> knee, Func<Body, Foot> foot, double k, bool isWorking)
        {
            var (skin, cloth, shoe, white) = (Dark(Skin, k), Dark(Trousers, k), Dark(Shoes, k), Dark("#f4f1ea", k));
            var edge = Dark(skin, .8);
            void Lower()
            {
                Bone(knee, b => foot(b).Ankle, Shin,
                    (isFront
                        ? Path(skin, "M0-5C6-5.8 14-5.6 20-4.2C25-3.2 29-2.9 33-2.9L33 2.9C29 2.9 25 3.2 20 4.2C14 5.6 6 5.8 0 5A5 5 0 0 1 0-5Z", edge)
                        : Path(skin, "M0-5.2C7-5.4 18-4.4 33-2.8L33 2.9C27 3 22 5.6 13 6.1C7 6.3 3 5.6 0 5.2A5.2 5.2 0 0 1 0-5.2Z", edge)
                            + Path(Dark(skin, .88), "M3 3.6C10 5 18 3.4 33 1.4L33 2.9C27 3 22 5.6 13 6.1C8 6.3 5 5.8 3 5.4Z"))
                    + (isWorking && works.Contains(BodyPart.Calves) ? (isFront ? Muscled("M5 0C9-4 16-3.4 21 0C16 3.4 9 4 5 0Z", "M8.5-.8Q13-1.8 17-.7") : Muscled("M4 2.6C8-1.4 16-1 21 2.2C16 5.4 9 6 4 2.6Z", "M7.5 2Q12.5.5 17 1.7")) : "")
                    + (isFront || isBare ? "" : Oval(edge, 28.4, 0, 1.3, 1.3)) // the ankle
                    + (isBare ? "" : Path(white, "M30-3.2L34-3.2 34 3.2 30 3.3Z")));
                // A foot is about 15% of the height of a person, and a shoe is only a little longer.
                if (isFront)
                {
                    Bone(b => foot(b).Ankle, b => foot(b).Toe, 7.6, isBare
                        ? Oval(skin, 0, 0, 2.9, 2.9) + Path(skin, "M-2.4-2.8C1-3.2 4-3.9 7-3.9C9.6-3.6 10.6-1.8 10.4.4C10.2 2.6 8.8 3.8 6.6 3.7C3.6 3.6 1 3.1-2.4 2.8Z") + Crease(edge, "M0-2.9C2-3.2 4.5-3.9 7-3.9C9.6-3.6 10.6-1.8 10.4.4C10.2 2.6 8.8 3.8 6.6 3.7C4.4 3.6 2 3.2 0 2.9", .7) + Crease(edge, "M7.6-1.4H10M7.8.4H10.2M7.6 2H9.6", .7)
                        : Path(white, "M3-4C8-5 11-3 11 0C11 3 8 5 3 4Z") + Path(shoe, "M-2.4-3C0-3.9 3.2-4.3 5.8-4C8.8-3.5 9.8-1.8 9.8 0C9.8 1.8 8.8 3.5 5.8 4C3.2 4.3 0 3.9-2.4 3Z") + Crease(white, "M1.2-1.5V1.5M3.4-1.7V1.7", .8), 0.85);
                }
                else
                {
                    // The toes are a part of their own, so that the foot bends where a foot bends. They come first, under the ball of the foot.
                    Bone(b => Whole(foot(b)).Ball, b => Whole(foot(b)).Toe, 19 - FootToBall, isBare
                        ? Path(skin, "M-.6-2.2C2.4-2 4.9-1 5.3.9C5.5 2.7 4.6 3.6 3 3.6L-.6 3.6Z") + Crease(edge, "M0-2.2C2.4-2 4.9-1 5.3.9C5.5 2.7 4.6 3.6 3 3.6L0 3.6", .7) + Crease(edge, "M1.8.9Q3 .2 4.3.6", .7)
                        : Path(shoe, "M-.6-2.4C2.4-2.2 4.8-.8 5 2L-.6 2Z") + Path(white, "M-.6 1.6L5 1.6C5.4 3 4.6 3.7 3.4 3.7L-.6 3.7Z"), 0.85);
                    Bone(b => Whole(foot(b)).Heel, b => Whole(foot(b)).Ball, FootToBall, isBare
                        ? Oval(skin, 5, -7, 3, 3) + Oval(skin, 14.5, .7, 2.9, 2.9)
                            + Path(skin, "M1.6-7.6C.2-4.6-1.2-2-.6 1C-.4 2.8.6 3.6 2.4 3.6C5 3.7 6 2.6 8.4 2.6C11 2.6 12.6 3.6 14.6 3.6L14.6-2.2C11.6-3.2 9-5 7.8-7.8Z")
                            + Crease(edge, "M1.5-7.2C.2-4.6-1.2-2-.6 1C-.4 2.8.6 3.6 2.4 3.6C5 3.7 6 2.6 8.4 2.6C11 2.6 12.6 3.6 14.6 3.6M7.9-7.4C9-5 11.6-3.2 14.6-2.2", .7) + Oval(edge, 5, -5.8, 1.2, 1.2)
                        : Oval(white, 14.5, .6, 3.1, 3.1) + Oval(shoe, 14.5, .1, 2.6, 2.6)
                            + Path(shoe, "M-1.2 2C-1.8-2-1-5.4 1-7.4C3.8-8.2 6-7.6 7.6-5.6C9.4-4 12-3 14.6-2.4L14.6 2Z") + Crease(white, "M6-6.4L7.6-4.2M8-5L9.2-3.2", .9)
                            + Path(white, "M-1.4 1.6L14.6 1.6L14.6 3.7L-.2 3.7C-1.3 3.7-1.6 2.8-1.4 1.6Z"), 0.85);
                }
            }
            void Upper() =>
                Bone(hip, knee, Thigh,
                    Path(skin, "M20-6.4L32-5.3A5.3 5.3 0 0 1 32 5.3L20 6.6Z")
                    + Path(cloth, "M0-8C8-8.8 17-8.4 25.5-6.9L25.5 7C17 8.6 8 9.4 0 8.6A8.3 8.3 0 0 1 0-8Z")
                    + (isFront ? "" : Path(Dark(cloth, .87), "M0 5.4C9 6.4 18 5.4 25.5 3.6L25.5 7C17 8.6 8 9.4 0 8.6Z"))
                    + Crease(Dark(cloth, .78), isFront ? "M25-7.2L25 7.2" : "M25-6.6L25 6.8")
                    + (!isWorking ? "" : (works.Contains(BodyPart.ThighFront) ? isFront ? Muscled("M4-1C9-7 18-6.6 23.5-2.4C19 1.6 10 3 4-1Z", "M8-2.4Q14-4.8 20-2.8") : Muscled("M3-3.6C8-8.4 18-7.8 24-4.8C19-.6 9 .2 3-3.6Z", "M8-4.6Q14-6.4 20-4.8") : "")
                        + (works.Contains(BodyPart.InnerThigh) ? Muscled("M3 0C8-4 18-3.6 23.5-.6C18 3.4 9 4 3 0Z", "M8-1Q14-2.8 20-1.2") : "")
                        + (works.Contains(BodyPart.ThighBack) ? Muscled("M3 4C8-.2 18-.2 24 3C19 6.8 9 8.2 3 4Z", "M8 3Q14 1 20 2.6") : "")));
            if (isFront) // the foot is nearer than the hip
            {
                Upper();
                Lower();
            }
            else
            {
                Lower();
                Upper();
            }
            Bend(hip, knee, b => foot(b).Ankle, isFront
                ? Oval(Light(skin, .74), 0, 0, 3.6, 3.4) + Crease(edge, "M2.6-3.6Q5.2 0 2.6 3.6M-2.4-3.8Q-4-2.6-4-1.2M-2.4 3.8Q-4 2.6-4 1.2")
                : Oval(Light(skin, .74), 0, -2.3, 3.6, 2.7) + Crease(edge, "M3.4-4.6Q4.8-1.6 2.6.8M-3.6-4.4Q-4.4-2.4-3.4-.6M-1.6 5Q0 3.4 1.6 5"));
        }

        // A hand that holds something is a fist, one that leans lies flat, and the others go on from the forearm.
        bool IsFist(P hand) => first.IsFromBehind || first.Wheel is not null || (first.Bag is { } bag && !first.IsBagInPalms && (bag[0] - hand).Length < 5) || (first.Rope is { } rope && (rope[0] - hand).Length < 5) || (first.Band is { } band && band.Any(p => (p - hand).Length < 1))
            || new[] { first.Weight, first.WeightF }.Any(w => w is not null && (Lerp(w[0], w[1], 0.5) - hand).Length < 12);

        void ArmOf(Func<Body, P> shoulder, Func<Body, P> elbow, Func<Body, P> hand, Func<Body, P?> palm, double k, bool isWorking, bool isUpper = true, bool isLower = true)
        {
            var skin = Dark(Skin, k);
            var edge = Dark(skin, .8);
            bool Has(BodyPart part) => isWorking && works.Contains(part);
            if (isUpper)
            {
                // The shirt has no sleeves: the shoulder has the colour of the skin, so it isn't taken for the chest or the belly.
                Bone(shoulder, elbow, Arm, Path(skin, "M0-5.2C5-5.6 9-4.8 13-4.1C16-3.8 18-3.6 20-3.5A3.5 3.5 0 0 1 20 3.5C16 4.2 12 4.7 8 4.9C5 5.3 3 5.2 0 5.2A5.2 5.2 0 0 1 0-5.2Z")
                    + Path(Dark(skin, .88), "M1 3C7 3.4 14 2.6 20 1.6L20 3.5C16 4.2 12 4.7 8 4.9C5 5.3 3 5.2 1 5.1Z")
                    + Crease(edge, "M1-5.3C5-5.6 9-4.8 13-4.1C16-3.8 18-3.6 20-3.5M20 3.5C16 4.2 12 4.7 8 4.9C5 5.3 3 5.2 1 5.2", 1)
                    + (Has(BodyPart.Shoulders) ? Oval(Works, 1.4, 0, 5, 3.7) + Crease("#ffc27a", "M-1.6-1.4Q1.4-2.6 4.4-1.4", 1) : "")
                    + (Has(BodyPart.FrontArm) ? Muscled("M4-1.8C7-4.8 13-4.4 17.5-2.4C13 .6 7 1.2 4-1.8Z", "M7.5-2.3Q11-3.2 14.5-2.3") : "")
                    + (Has(BodyPart.BackArm) ? Muscled("M5 1.8C8-1 13-.8 17.5 1.8C13 4.6 8 4.8 5 1.8Z", "M8 1.2Q11.5.2 14.5 1.3") : ""));
            }
            if (!isLower)
            {
                return;
            }
            var isFist = IsFist(hand(first));
            P? Flat(Body b) => palm(b) ?? (hand(b).Y >= 134 && hand(b).Y - elbow(b).Y > 0.5 * (hand(b) - elbow(b)).Length ? new P(Math.Sign(b.Shoulder.X - b.Hip.X), 0) : null);
            var isBent = isFist && first.Weight is not null && palm(first) is not null; // the wrist bends, and the fist with it
            var isFlat = isBent || (!isFist && bodies.Any(b => Flat(b) is not null));
            P Wrist(Body b) => Flat(b) is { } way ? hand(b) - (way * 2) + (way.X == 0 ? new P(0, 0) : new P(0, -1 * Math.Abs(way.X))) : Lerp(elbow(b), hand(b), 0.8);
            Bone(elbow, isFlat ? Wrist : hand, isFlat ? Fore * 0.8 : Fore,
                (isFist && !isBent
                    ? Path(skin, "M0-3.5C5-4.3 11-3 16-2.4C17.4-4.4 21.6-4.8 23.4-3C24.8-1.4 24.8 1.6 23.4 3.2C21.4 4.8 17.4 4.4 16 2.4C11 3.4 5 4.3 0 3.5A3.5 3.5 0 0 1 0-3.5Z", edge) + Crease(edge, "M18.6-1.8L22.8-1.6M18.8.2L23.2.4M18.6 2.1L22.6 2.3", .8)
                    : isFlat ? Path(skin, "M0-3.5C5-4.3 11-3 16-2.3A2.3 2.3 0 0 1 16 2.3C11 3.4 5 4.3 0 3.5A3.5 3.5 0 0 1 0-3.5Z", edge)
                    : Path(skin, "M0-3.5C5-4.3 11-3 16-2.2C18-3.6 20-3.2 22-2.6C24.6-2 25.4-.4 25 1C24.4 2.8 20 3.2 16 2.3C11 3.4 5 4.3 0 3.5A3.5 3.5 0 0 1 0-3.5Z", edge) + Crease(edge, "M16-2.1Q17 0 16 2.2M19 .5Q21.4 1.5 23.4.4", .9))
                + Path(Dark(skin, .88), "M1 1.8C6 2.4 11 1.8 16 .9L16 2.3C11 3.4 5 4.2 1 3.6Z")
                + (Has(BodyPart.Forearm) ? Muscled("M2 0C5-3 11-2.4 15 0C11 2.4 5 3 2 0Z", "M5-.5Q8.5-1.4 12-.4") : ""));
            if (isFlat)
            {
                Bone(Wrist, b => Wrist(b) + (Flat(b) ?? (hand(b) - elbow(b)) * (1 / Math.Max(0.001, (hand(b) - elbow(b)).Length))), 1,
                    isBent ? Path(skin, "M-2-2.3C-.6-4.6 3.6-4.8 5.4-3C6.8-1.4 6.8 1.6 5.4 3.2C3.4 4.8-.6 4.4-2 2.3Z", edge) + Crease(edge, "M.6-1.8L4.8-1.6M.8.2L5.2.4M.6 2.1L4.6 2.3", .8)
                    : Path(skin, "M-1.6-2.2C1-3.6 4-3 6-2C8.6-1 9.4.6 9 1.8C8.6 2.7 4 2.9-1 2.6C-2.8 1.6-3-1-1.6-2.2Z", edge) + Crease(edge, "M2.6.6Q5 1.4 7.4.8", .9));
            }
            Bend(shoulder, elbow, hand, Oval(Light(skin, .8), 0, 1.4, 2.4, 1.7) + Crease(edge, "M-2.4.4Q0-1 2.4.4"));
        }

        P Neck(Body b) => b.ShoulderF is { } far ? Lerp(b.Shoulder, far, 0.5) : b.Shoulder;
        P Pelvis(Body b) => b.HipF is { } far ? Lerp(b.Hip, far, 0.5) : b.Hip;
        P Front(Body b) => FrontOf(b.Shoulder - b.Hip);

        if (first.Rope is not null)
        {
            Stripe(Rope, 2.5, b => b.Rope!);
        }
        if (first.Ball is not null)
        {
            Round(BallColour, 38, b => b.Ball!.Value);
        }
        if (first.Roller is not null)
        {
            Round(BallColour, 15, b => b.Roller!.Value);
        }
        if (first.Wheel is not null)
        {
            Round("#2c3338", 15, b => b.Wheel!.Value);
            Round("#3b8fc4", 9, b => b.Wheel!.Value);
        }
        if (first.SmallBall is not null)
        {
            Round("#b9c93a", 9, b => b.SmallBall!.Value);
        }
        if (isTurned && !first.IsOnProp)
        {
            // Seen from a little above, the feet stand on the floor and not on its line: a shadow shows where. It is as wide as all the places
            // the feet come to, and a seat on the floor; a long one goes the way the person faces, which is a little down to the right.
            var places = bodies.SelectMany(b => new[] { b.FootN.Heel, b.FootN.Toe, b.FootF.Heel, b.FootF.Toe })
                .Concat(bodies.Where(b => b.Hip.Y > Floor - 25).SelectMany(b => new[] { b.Hip, b.HipF!.Value }).Select(p => new P(p.X, Floor - 10))).ToList();
            var (least, most) = (places.Min(p => p.X), places.Max(p => p.X));
            var isLong = most - least > 45;
            var middle = new P((least + most) / 2, isLong ? Floor - 5 : ((first.FootN.Heel.Y + first.FootN.Toe.Y + first.FootF.Heel.Y + first.FootF.Toe.Y) / 4) + 3);
            s.Append($"<ellipse class=\"ex-shadow\" cx=\"{N(middle.X)}\" cy=\"{N(middle.Y)}\" rx=\"{N(((most - least) / 2) + 5)}\" ry=\"{(isLong ? 7 : 6)}\"{(isLong ? $" transform=\"rotate(8 {N(middle.X)} {N(middle.Y)})\"" : "")}/>");
        }

        if (first.Shade is not null)
        {
            Stripe("#cfc8b4", 20, b => b.Shade!); // the mat, darker
        }

        // From the front, with both arms before the body, no side is behind the other.
        var isEven = isFront && first.HasArmsInFront;
        var far = isEven ? 1 : Farther;
        void FarArm() => ArmOf(b => b.ShoulderF ?? b.Shoulder, b => b.ElbowF, b => b.HandF, b => b.PalmF, far, isEven);
        void BoardUnder()
        {
            if (first.Board is not null)
            {
                Stripe("#3b8fc4", 5, b => b.Board!);
                Stripe("#2c3338", 2.4, b => [.. b.Board!.Select(p => p + new P(0, -2))]);
            }
        }

        void FarLeg() => Leg(b => b.HipF ?? b.Hip, b => b.KneeF, b => b.FootF, far, legs != Legs.Near);
        if (!isEven)
        {
            FarArm();
            FarLeg();
            BoardUnder();
        }
        s.Append(between);
        if (first.IsHandUnder)
        {
            ArmOf(b => b.Shoulder, b => b.ElbowN, b => b.HandN, b => b.Palm, 1, true, isUpper: false);
        }

        static P Side(Body b, bool isNear, double down) => isNear ? Lerp(b.Shoulder, b.Hip, down) : Lerp(b.ShoulderF!.Value, b.HipF!.Value, down);

        Stripe(Dark(Skin, .88), 8, b => [Lerp(Neck(b), b.Head, 0.05), Lerp(Neck(b), b.Head, 0.8)]);
        if (first.Solid is not null)
        {
            // Skin at the shoulders, a shirt that is open under the arms and has two straps, and the trousers: the farther half has the colour of the farther leg.
            Shape(Dark(Skin, .94), b => b.Solid!.Outline(.6, 1.1), 3, true);
            double[] sides = [-.05, .15, .35, .52, .68];
            (double Up, double Side)[] strap = [(.8, 66), (.9, 52), (1.04, 47), (1.07, 38), (1.04, 27), (.93, 20)];
            Shape(Shirt, b => [.. sides.Select(up => b.Solid!.Skin(up, 360)), .. strap.Select(p => b.Solid!.Skin(p.Up, p.Side)), b.Solid!.Skin(.88, 0),
                .. strap.Reverse().Select(p => b.Solid!.Skin(p.Up, -p.Side)), .. sides.Reverse().Select(up => b.Solid!.Skin(up, -360))], 3, true);
            Shape(Dark(Trousers, Farther), b => b.Solid!.Outline(-.14, .17), 3, true);
            Shape(Trousers, b => [b.Solid!.Skin(.17, 0), b.Solid!.Skin(.17, 45), b.Solid!.Skin(.17, 360), b.Solid!.Skin(0, 360), b.Solid!.Skin(-.14, 360), b.Solid!.Skin(-.14, 0), b.Solid!.Skin(0, 0)], 3, true);
        }
        else if (first.HipF is not null)
        {
            static List<P> Outline(Body b, double from)
            {
                P Near(double k, double pull) => Lerp(Side(b, true, k), Side(b, false, k), pull);
                P Far(double k, double pull) => Lerp(Side(b, false, k), Side(b, true, k), pull);
                return from > 0 ? [Near(from, .06), Near(1, -.1), Far(1, -.1), Far(from, .06)]
                    : [Near(0, 0), Near(.3, .02), Near(.65, .1), Near(1, 0), Far(1, 0), Far(.65, .1), Far(.3, .02), Far(0, 0)];
            }
            // The skin of the shoulders, and on it a shirt without sleeves: open under the arms, with a strap to each shoulder.
            static P In(Body b, bool isNear, double down, double pull) => Lerp(Side(b, isNear, down), Side(b, !isNear, down), pull);
            Shape(Dark(Skin, .94), b => [Side(b, true, 0), Side(b, true, .3), Side(b, false, .3), Side(b, false, 0)], 9);
            Shape(Shirt, b => [In(b, true, .12, .3), In(b, true, .33, .04), .. Outline(b, 0)[1..^1], In(b, false, .33, .04), In(b, false, .12, .3)], 9);
            foreach (var isNear in new[] { true, false })
            {
                Stripe(Shirt, 5.6, b => [In(b, isNear, .24, .22), In(b, isNear, .1, .23), In(b, isNear, -.06, .27)]);
            }
            Shape(Trousers, b => Outline(b, .84), 11);
            if (isFront && !first.IsFromBehind)
            {
                Stripe(Dark(Skin, .94), 5, b => [Lerp(b.Shoulder, b.ShoulderF!.Value, .43) - ((Pelvis(b) - Neck(b)) * .08), Lerp(b.Shoulder, b.ShoulderF!.Value, .57) - ((Pelvis(b) - Neck(b)) * .08)]);
            }
        }
        else
        {
            void Part(Func<Body, List<P>> outline, string colour)
            {
                if (bodies.All(b => b.Spine is null && b.Arch is null))
                {
                    var still = first with { Shoulder = new P(0, 0), Hip = new P(Torso, 0) };
                    Bone(b => b.Shoulder, b => b.Hip, Torso, Path(colour, Smooth(outline(still))));
                }
                else
                {
                    Shape(colour, outline);
                }
            }
            Part(b => SideOutline(b, 0), Shirt);
            Part(BackShade, Dark(Shirt, .87));
            Part(b => SideOutline(b, 5), Trousers);
        }
        // The marked parts of the body are the ones the page names: at the front, at the back, or at the side of it.
        void Along(double width, int from, int to, double ahead) => Stripe(Works, width, b => [.. Seven(b)[from..to].Select(p => p + (Front(b) * ahead))]);
        P Across(Body b, double side, double down) => b.Solid is { } solid ? solid.Skin(1 - down, Math.Asin(1 - (2 * side)) * 180 / Math.PI) : Lerp(Side(b, true, down), Side(b, false, down), side);
        foreach (var part in works)
        {
            switch (part)
            {
                case BodyPart.Belly when first.HipF is null: Along(6, 2, 6, 3.6); break;
                case BodyPart.Belly: Stripe(Works, 6, b => [.. new[] { .38, .6, .85 }.Select(down => Across(b, first.Solid is not null ? .46 : isTurned ? .32 : .5, down))]); break;
                case BodyPart.Sides when first.HipF is null: Along(4, 2, 6, -3); break;
                case BodyPart.Sides when isTurned:
                    Stripe(Works, 5, b => first.Solid is not null ? [Across(b, .05, .42), Across(b, .05, .6), Across(b, .05, .8)] : [Across(b, .1, .42), Across(b, .11, .6), Across(b, .12, .85)]);
                    break;
                case BodyPart.Sides:
                    Stripe(Works, 5, b => [Across(b, .96, .4), Across(b, .9, .85)]);
                    if (isEven)
                    {
                        Stripe(Works, 5, b => [Across(b, .04, .4), Across(b, .1, .85)]);
                    }
                    break;
                case BodyPart.LowerBack when first.HipF is null: Along(5, 3, 6, -4.2); break;
                case BodyPart.UpperBack when first.HipF is null: Along(5, 1, 5, -4.6); break;
                case BodyPart.UpperBack when first.IsFromBehind:
                    Stripe(Works, 6, b => [Across(b, .08, .12), Across(b, .3, .5)]);
                    Stripe(Works, 6, b => [Across(b, .92, .12), Across(b, .7, .5)]);
                    break;
                case BodyPart.UpperBack when isTurned: Stripe(Works, 6, b => [Across(b, .45, .12), Across(b, .5, .5)]); break; // on hands and knees
                case BodyPart.Chest when first.HipF is null: Along(6, 0, 3, 4.6); break;
                case BodyPart.Chest: Stripe(Works, 6, b => [Across(b, .1, .16), Across(b, .9, .16)]); break;
            }
        }
        if (isEven)
        {
            FarLeg();
        }
        Leg(b => b.Hip, b => b.KneeN, b => b.FootN, 1, legs != Legs.Far);
        if (works.Contains(BodyPart.Feet))
        {
            Stripe(Works, 4, b => [b.FootN.Heel + new P(1, 2), b.FootN.Toe + new P(-1, 2)]);
        }
        P Up(Body b) => (b.Shoulder - b.Hip) * (1 / Math.Max(1, (b.Shoulder - b.Hip).Length));
        if (works.Contains(BodyPart.Buttocks) && !isFront)
        {
            Round(Works, 11, b => (isTurned ? b.Hip - (Front(b) * 1.5) : b.Hip - (Front(b) * 4)));
        }
        if (works.Contains(BodyPart.HipSide))
        {
            // On the outside of the hip, a little above the joint.
            Round(Works, 9, b => b.HipF is { } other ? b.Hip + ((b.Hip - other) * (3.5 / (b.Hip - other).Length)) + (Up(b) * 2) : b.Hip + (Up(b) * 5));
            if (isEven && legs == Legs.Both)
            {
                Round(Works, 9, b => b.HipF!.Value + ((b.HipF!.Value - b.Hip) * (3.5 / (b.HipF!.Value - b.Hip).Length)) + (Up(b) * 2));
            }
        }
        if (works.Contains(BodyPart.HipFront) && first.HipF is null)
        {
            P Knee(Body b) => legs == Legs.Far ? b.KneeF : b.KneeN;
            Stripe(Works, 5.5, b => [b.Hip + (Front(b) * 4.6) + (Up(b) * 5), Lerp(b.Hip, Knee(b), 0.3) + (FrontOf(b.Hip - Knee(b)) * 4.6)]);
        }
        if (first.Band is not null)
        {
            Stripe(Rope, 5, b => b.Band!);
        }

        var skinEdge = Dark(Skin, .8);
        // Along the line of the neck: right is the top of the head, and above is the back of it.
        P Throat(Body b) => b.Head - ((b.Head - Neck(b)) * (17 / Math.Max(1, (b.Head - Neck(b)).Length))); // a longer neck doesn't make the head longer
        Bone(Throat, b => b.Head, 17, !isFront
            ? Path(Skin, "M8-3C9-7 14-9 19-8.4C25-7.8 28-3.6 27.4 1C27 4.6 25 6.8 22 7.4L19.4 7.8 17 10.2C16 10.6 15.6 9.4 15.4 8.2L13 8.4 10.4 8.2C8.4 7.8 7.8 5.6 8.4 3.6Z")
                + Path(Hair, "M11-6.6C13-9.4 17-10.4 21-9.6C27.4-8.4 30-3.6 29 1.6C28.4 5.2 26 7.8 23 7.8C23.6 5 23.4 3 22-.4C19.6.4 17.6 0 16.6-1.6C14.6-2.4 12-3.4 11-6.6Z")
                + Oval(Dark(Skin, .85), 16.4, .1, 1.9, 1.9) + Oval(Hair, 18.6, 6.1, .9, .9) + Crease(Hair, "M20.5 5L20.9 7", .8) + Crease(skinEdge, "M11.8 7.6L12 5.8", .8)
            : "<g transform=\"rotate(90)\">" + Oval(skinEdge, -7.6, -16.5, 1.8, 2.4) + Oval(skinEdge, 7.6, -16.5, 1.8, 2.4)
                + (first.IsFromBehind
                    ? Path(Hair, "M-8-18C-8-25-4.5-29 0-29C4.5-29 8-25 8-18C8-12 5-8.6 0-8.6C-5-8.6-8-12-8-18Z")
                    : Path(Skin, "M-7.4-18C-7.4-25-4-28 0-28C4-28 7.4-25 7.4-18C7.4-12 4-7 0-7C-4-7-7.4-12-7.4-18Z")
                        + Path(Hair, "M-8-17C-9-25-5-29.4 0-29.4C5-29.4 9-25 8-17C7.4-19.6 6.6-21.4 5-22.8C2-21.6-3-21.8-5.4-22.8C-6.6-21.4-7.4-19.6-8-17Z")
                        + Oval(Hair, -2.9, -17, .9, .9) + Oval(Hair, 2.9, -17, .9, .9) + Crease(Hair, "M-4.2-19.2Q-2.9-20-1.6-19.3M1.6-19.3Q2.9-20 4.2-19.2", .8) + Crease(skinEdge, "M0-16L.6-13.6-.4-13.4", .8) + Crease(skinEdge, "M-2.2-10.8Q0-9.6 2.2-10.8", .9))
                + "</g>", 1);

        const string Dumbbell = "M-3-4.8L1.5-4.8 1.5-1.4 14.5-1.4 14.5-4.8 19-4.8 19 4.8 14.5 4.8 14.5 1.4 1.5 1.4 1.5 4.8-3 4.8Z";
        if (first.Bag is not null)
        {
            // A closed backpack, from its handle down: a round top, a pocket and a strap.
            Bone(b => b.Bag![0], b => b.Bag![1], 26, Crease(Dark(Bag, .7), "M5-3.5C-1.5-3.5-1.5 3.5 5 3.5", 2.2) + Path(Bag, "M3-4C3.5-9 7-10 11-10L23-10.5C26-10.5 27-9 27-6L27 6C27 9 26 10.5 23 10.500L11 10C7 10 3.5 9 3 4Z", Dark(Bag, .75))
                + Path(Dark(Bag, .85), "M15-6.5L23-7C24-7 24.5-6.5 24.5-5.500L24.5 5.500C24.5 6.5 24 7 23 7L15 6.5Z") + Crease(Dark(Bag, .65), "M9-9.5L9 9.5", 1));
        }
        if (first.Weight is { } held && (held[1] - held[0]).Length > 1)
        {
            Bone(b => b.Weight![0], b => b.Weight![1], 16, Path(Iron, Dumbbell, Dark(Iron, .8)));
        }
        if (first.WeightF is not null)
        {
            Bone(b => b.WeightF![0], b => b.WeightF![1], 16, Path(Iron, Dumbbell, Dark(Iron, .8)));
        }
        if (isEven)
        {
            FarArm();
        }
        if (first.IsHandUnder)
        {
            ArmOf(b => b.Shoulder, b => b.ElbowN, b => b.HandN, b => b.Palm, 1, true, isLower: false);
        }
        else
        {
            ArmOf(b => b.Shoulder, b => b.ElbowN, b => b.HandN, b => b.Palm, 1, true);
        }
        if (first.Weight is { } bar && (bar[1] - bar[0]).Length < 1 && first.HandN.Y < first.Shoulder.Y)
        {
            Round(Iron, 3.6, b => b.HandN); // the end of the bar in the fist
        }
    }
}
