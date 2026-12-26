using System.Globalization;
using System.Text;

namespace Workouts;

/// <summary>What the drawing says while it moves.</summary>
public enum MoveWord
{
    Up,
    Hold,
    DownSlowly,
    Jump,
    Open,
    Reach,
    Back,
    Forward,
    Backward,
    Round,
    Arch,
    Switch,
    Step,
}

/// <summary>
/// The moving drawings of the exercises: an SVG figure whose joints are worked out here, so the limbs keep their length, and
/// moved by the browser alone (SMIL): no video file and no script. The working muscle is marked in orange. A drawing has no
/// words: whoever shows it fills each <c>text[data-word]</c> with the word in the person's language.
/// </summary>
public static partial class Drawing
{
    private const double Thigh = 32, Shin = 32, Torso = 40, Arm = 20, Fore = 20, Floor = 139;

    private readonly record struct P(double X, double Y)
    {
        public static P operator +(P a, P b) => new(a.X + b.X, a.Y + b.Y);
        public static P operator -(P a, P b) => new(a.X - b.X, a.Y - b.Y);
        public static P operator *(P a, double k) => new(a.X * k, a.Y * k);
        public double Length => Math.Sqrt(X * X + Y * Y);
    }

    private readonly record struct Foot(P Heel, P Ankle, P Toe);

    private sealed record Body(P Head, P Shoulder, P Hip, P KneeN, Foot FootN, P KneeF, Foot FootF, P ElbowN, P HandN, P ElbowF, P HandF)
    {
        /// <summary>The other hip and shoulder, when the figure is seen from the front.</summary>
        public P? HipF { get; init; }
        public P? ShoulderF { get; init; }
        /// <summary>How far the middle of the back is above the straight line; below it when negative.</summary>
        public double? Arch { get; init; }
        /// <summary>A back that bends: from the shoulder to the hip.</summary>
        public P[]? Spine { get; init; }
        /// <summary>From the hands to its furthest point.</summary>
        public P[]? Rope { get; init; }
        /// <summary>The middle of an exercise ball.</summary>
        public P? Ball { get; init; }
        /// <summary>The middle of a foam roller, seen from its end.</summary>
        public P? Roller { get; init; }
        public P? SmallBall { get; init; }
        public P[]? Weight { get; init; }
        public P[]? WeightF { get; init; }
        public P[]? Band { get; init; }
        /// <summary>Seen from the front, both arms are before the body.</summary>
        public bool HasArmsInFront { get; init; }

        /// <summary>Seen half from the side: the farther side is behind the body, though its hip and shoulder are seen.</summary>
        public bool IsTurned { get; init; }

        public P[] Back() => Spine ?? (Arch is not { } arch ? [Shoulder, Hip]
            : [.. Enumerable.Range(0, 7).Select(i => i / 6.0).Select(k => Lerp(Shoulder, Hip, k) + new P(0, -4 * arch * k * (1 - k)))]);
    }

    [Flags]
    private enum Muscle { Calf = 1, Thigh = 2, Glute = 4, Core = 8, FarThigh = 16, Arm = 32, Chest = 64, Forearm = 128, Sole = 256 }

    private readonly record struct Phase(double Seconds, double From, double To, MoveWord? Word = null, bool IsEven = false);

    private sealed record Move(Func<double, Body> At, Phase[] Phases, Muscle Works, string Behind);

    private static double Rad(double degrees) => degrees * Math.PI / 180;

    private static double Lerp(double a, double b, double t) => a + ((b - a) * t);

    private static P Lerp(P a, P b, double t) => a + ((b - a) * t);

    /// <summary>The joint between two bones; <paramref name="side"/> 1 bends forward (a knee), -1 back (an elbow).</summary>
    private static P Joint(P a, P b, double first, double second, int side)
    {
        var d = b - a;
        var length = Math.Clamp(d.Length, 1, first + second);
        var u = d * (1 / Math.Max(d.Length, 0.001));
        var along = ((first * first) - (second * second) + (length * length)) / (2 * length);
        var h = Math.Sqrt(Math.Max(0, (first * first) - (along * along)));
        return a + (u * along) + (new P(u.Y, -u.X) * (h * side));
    }

    /// <summary>A foot standing on its toe; the pitch lifts the heel.</summary>
    private static Foot OnToe(P toe, double pitch)
    {
        var back = new P(-Math.Cos(Rad(pitch)), -Math.Sin(Rad(pitch)));
        var up = new P(Math.Sin(Rad(pitch)), -Math.Cos(Rad(pitch)));
        return new Foot(toe + (back * 19), toe + (back * 14) + (up * 7), toe);
    }

    private static Foot OnAnkle(P ankle, double pitch)
    {
        var zero = OnToe(new P(0, 0), pitch);
        return OnToe(ankle - zero.Ankle, pitch);
    }

    private static P Up(double lean, double length) => new(length * Math.Sin(Rad(lean)), -length * Math.Cos(Rad(lean)));

    private static Body Side(P hip, double lean, Foot near, Foot far, P? handN = null, P? handF = null)
    {
        var shoulder = hip + Up(lean, Torso);
        var n = handN ?? shoulder + new P(3, 38);
        var f = handF ?? shoulder + new P(-3, 38);
        return new Body(shoulder + Up(lean * 0.85, 17), shoulder, hip, Joint(hip, near.Ankle, Thigh, Shin, 1), near,
            Joint(hip, far.Ankle, Thigh, Shin, 1), far, Joint(shoulder, n, Arm, Fore, -1), n, Joint(shoulder, f, Arm, Fore, -1), f);
    }

    private static readonly P[] Ground = [new(6, Floor + 3), new(194, Floor + 3)];

    private static string Line(P a, P b, string css) => $"<line class=\"{css}\" x1=\"{N(a.X)}\" y1=\"{N(a.Y)}\" x2=\"{N(b.X)}\" y2=\"{N(b.Y)}\"/>";

    private static string Box(double x, double y, double w, double h) => $"<rect class=\"ex-prop\" x=\"{N(x)}\" y=\"{N(y)}\" width=\"{N(w)}\" height=\"{N(h)}\" rx=\"2\"/>";

    /// <summary>A balance disc on the floor, by its middle.</summary>
    private static string Disc(double x) => Line(new P(x - 17, Floor - 2), new P(x + 17, Floor - 2), "ex-disc");

    private static readonly string FloorLine = Line(Ground[0], Ground[1], "ex-floor");
    private static readonly string Mat = FloorLine + Box(14, Floor, 172, 4);
    private static readonly string StepAndWall = FloorLine + Box(103, 127, 45, 15) + Box(143, -24, 5, 151);

    /// <summary>On one leg on the edge of a step, a hand on the wall.</summary>
    private static Body HeelRaise(double t, double leg)
    {
        var near = OnToe(new P(114, 124), Lerp(-14, 42, t));
        var hip = new P(near.Ankle.X + 3, near.Ankle.Y - leg);
        var body = Side(hip, 2, near, OnAnkle(hip + new P(-17, 47), 45));
        var hand = new P(141, 26);
        return body with { HandN = hand, ElbowN = Joint(body.Shoulder, hand, Arm, Fore, -1) };
    }

    private static Body Hop(double t, double x = 0, bool onOne = false)
    {
        var air = Math.Max(0, (t - 0.45) / 0.55);
        var near = OnToe(new P(112 + x, Floor - (13 * air)), Lerp(10, 48, t));
        var hip = new P(102 + x, near.Ankle.Y - Lerp(57, 63.5, t));
        var far = onOne ? OnAnkle(hip + new P(-17, 45), 50) : OnToe(new P(107 + x, Floor - (13 * air)), Lerp(10, 48, t));
        return Side(hip, 4, near, far, hip + new P(16, -14), hip + new P(12, -12));
    }

    /// <summary>One turn of the rope: over the head, down in front, and under the feet at the top of the jump.</summary>
    private static Body JumpRope(double t) => WithRope(Hop(InTheTurn(t)), t);

    private static double InTheTurn(double turns) => (1 - Math.Cos(2 * Math.PI * turns)) / 2;

    /// <summary>Two turns: one jump forward and one back.</summary>
    private static Body RopeFrontBack(double t) => WithRope(Hop(InTheTurn(2 * t), -9 * Math.Cos(2 * Math.PI * t)), 2 * t);

    /// <summary>Both handles in one hand, the other on the hip.</summary>
    private static Body RopeBeside(double t)
    {
        var body = WithRope(Hop(InTheTurn(t)), t);
        var hand = body.Hip + new P(2, -8);
        return body with { HandF = hand, ElbowF = Joint(body.Shoulder, hand, Arm, Fore, -1) };
    }

    /// <summary>The same from the front: the rope goes round beside the body, and not under the feet.</summary>
    private static Body RopeBesideFront(double t)
    {
        var up = new P(0, -10 * InTheTurn(t));
        var body = Moved(Front(new P(72, 55), new P(63, 71)), up);
        var hand = body.HandN;
        var end = new P(48, 55 - (80 * Math.Cos(2 * Math.PI * t)));
        return body with
        {
            HandF = body.HipF!.Value + new P(5, -8), ElbowF = body.ShoulderF!.Value + new P(14, 17),
            Rope = [.. Enumerable.Range(0, 7).Select(i => i / 6.0).Select(k => Lerp(hand, end, k) + new P(-9 * Math.Sin(Math.PI * k), 0))],
        };
    }

    /// <summary>Two turns, from foot to foot: both are in the air when the rope passes. The lifted ankle comes to this place from the hip.</summary>
    private static Body RopeRun(double t, P lifted, double pitch)
    {
        var up = (1 - Math.Cos(2 * Math.PI * t)) / 2;
        var hip = new P(102, Floor - 68 - (4 * InTheTurn(2 * t)));
        Foot At(double x, double lift)
        {
            var down = OnToe(new P(x, Floor), 14).Ankle;
            return OnAnkle(Lerp(down, hip + lifted, lift), Lerp(14, pitch, lift));
        }
        return WithRope(Side(hip, 4, At(111, up), At(107, 1 - up)), 2 * t);
    }

    private static Body WithRope(Body body, double turns)
    {
        var turn = 2 * Math.PI * turns;
        var hand = body.Hip + new P(19, -9);
        var end = new P(104 + (50 * Math.Sin(turn)), 55 - (82 * Math.Cos(turn)));
        var late = new P(-Math.Cos(turn), -Math.Sin(turn)) * 11; // the middle of the rope is behind the hand
        return body with
        {
            HandN = hand, HandF = hand + new P(-3, 1), ElbowN = Joint(body.Shoulder, hand, Arm, Fore, -1), ElbowF = Joint(body.Shoulder, hand + new P(-3, 1), Arm, Fore, -1),
            Rope = [.. Enumerable.Range(0, 7).Select(i => i / 6.0).Select(k => Lerp(hand, end, k) + (late * Math.Sin(Math.PI * k)))],
        };
    }

    /// <summary>A place in space: how far forward, how high above the floor, and how far to the right of the person.</summary>
    private readonly record struct Space(double Ahead, double High, double Right)
    {
        public static Space operator +(Space a, Space b) => new(a.Ahead + b.Ahead, a.High + b.High, a.Right + b.Right);
        public static Space operator -(Space a, Space b) => new(a.Ahead - b.Ahead, a.High - b.High, a.Right - b.Right);
        public static Space operator *(Space a, double k) => new(a.Ahead * k, a.High * k, a.Right * k);
        public double Length => Math.Sqrt((Ahead * Ahead) + (High * High) + (Right * Right));
    }

    /// <summary>How it is seen by one who stands before the person, to the right of them, and looks a little down.</summary>
    private static P Seen(Space p)
    {
        const double Turn = 34, Down = 12;
        var x = (p.Ahead * Math.Cos(Rad(Turn))) - (p.Right * Math.Sin(Rad(Turn)));
        var near = (p.Ahead * Math.Sin(Rad(Turn))) + (p.Right * Math.Cos(Rad(Turn)));
        return new P(100 + x, Floor - 6 - (p.High * Math.Cos(Rad(Down))) + (near * Math.Sin(Rad(Down))));
    }

    /// <summary>The joint between two bones in space, bent to this direction.</summary>
    private static Space Joint(Space a, Space b, double first, double second, Space toward)
    {
        var d = b - a;
        var length = Math.Clamp(d.Length, 1, first + second);
        var u = d * (1 / Math.Max(d.Length, 0.001));
        var along = ((first * first) - (second * second) + (length * length)) / (2 * length);
        var across = toward - (u * ((toward.Ahead * u.Ahead) + (toward.High * u.High) + (toward.Right * u.Right)));
        return a + (u * along) + (across * (Math.Sqrt(Math.Max(0, (first * first) - (along * along))) / Math.Max(across.Length, 0.001)));
    }

    /// <summary>The squat, worked out in space: the knees go forward and out, over the feet, and the hips go back and down between them.</summary>
    private static Body SquatInSpace(double t, bool hasWeight = false)
    {
        var lean = Lerp(3, 36, t);
        var middle = new Space(Lerp(0, -21, t), Lerp(70, 35, t), 0);
        var chest = middle + new Space(Torso * Math.Sin(Rad(lean)), Torso * Math.Cos(Rad(lean)), 0);
        (P Hip, P Knee, Foot Foot, P Shoulder, P Elbow, P Hand) Half(int side)
        {
            var hip = middle + new Space(0, 0, 8 * side);
            var ankle = new Space(0, 7, 12 * side);
            var ahead = new Space(Math.Cos(Rad(18)), 0, Math.Sin(Rad(18)) * side); // where the toes point, and the knees too
            var shoulder = chest + new Space(0, 0, 14 * side);
            var raised = Rad(Lerp(4, 88, t)); // the arms go up in an arc, almost straight
            var hand = hasWeight ? chest + new Space(17, -9, 2 * side) : shoulder + new Space(39.5 * Math.Sin(raised), -39.5 * Math.Cos(raised), 0);
            var elbow = Joint(shoulder, hand, Arm, Fore, hasWeight ? new Space(0, -1, 0.5 * side) : new Space(-0.5, -0.5, 0.5 * side));
            return (Seen(hip), Seen(Joint(hip, ankle, Thigh, Shin, ahead)), new Foot(Seen(ankle + (ahead * -4) + new Space(0, -5, 0)), Seen(ankle), Seen(ankle + (ahead * 14) + new Space(0, -5, 0))), Seen(shoulder), Seen(elbow), Seen(hand));
        }
        var (near, far) = (Half(1), Half(-1));
        var weight = chest + new Space(19, -9, 0);
        return new Body(Seen(chest + new Space(17 * Math.Sin(Rad(lean * 0.6)), 20, 0)), near.Shoulder, near.Hip, near.Knee, near.Foot, far.Knee, far.Foot, near.Elbow, near.Hand, far.Elbow, far.Hand)
        {
            HipF = far.Hip, ShoulderF = far.Shoulder, IsTurned = true,
            Weight = hasWeight ? [Seen(weight + new Space(0, 8, 0)), Seen(weight + new Space(0, -8, 0))] : null,
        };
    }

    private static Body Squat(double t)
    {
        var hip = Lerp(new P(100, 69), new P(78, 103), t);
        var shoulder = hip + Up(Lerp(2, 40, t), Torso);
        var hand = shoulder + Lerp(new P(6, 38), new P(39, 2), t);
        return Side(hip, Lerp(2, 40, t), OnToe(new P(114, Floor), 0), OnToe(new P(108, Floor), 0), hand, hand + new P(-3, 2));
    }

    private static Body SplitSquat(double t)
    {
        var hip = Lerp(new P(97, 77), new P(95, 104), t);
        return Side(hip, 3, OnToe(new P(139, Floor), 0), OnToe(new P(62, Floor), 52), hip + new P(8, -5), hip + new P(3, -5));
    }

    private static Body HipHinge(double t)
    {
        var hip = Lerp(new P(100, 69), new P(93, 74), t);
        var lean = Lerp(2, 76, t);
        var ankle = hip + new P(-62 * Math.Sin(Rad(lean + 3)), 62 * Math.Cos(Rad(lean + 3)));
        return Side(hip, lean, OnToe(new P(114, Floor), 0), OnAnkle(ankle, lean));
    }

    /// <summary>At the top the shoulder, the hip and the knee are in one line.</summary>
    private static Body Bridge(double t, double top = 114.6)
    {
        var shoulder = new P(48, 130);
        var y = Lerp(131, top, t);
        var hip = new P(shoulder.X + Math.Sqrt((Torso * Torso) - ((130 - y) * (130 - y))), y);
        var near = OnToe(new P(140, Floor), 0);
        var far = OnToe(new P(135, Floor), 0);
        return new Body(new P(31, 128), shoulder, hip, Joint(hip, near.Ankle, Thigh, Shin, 1), near, Joint(hip, far.Ankle, Thigh, Shin, 1), far,
            new P(67, 136), new P(86, 137), new P(66, 136), new P(84, 137));
    }

    /// <summary>A foot seen from the front or from above, short.</summary>
    private static Foot Short(P ankle, P way) => new(ankle, ankle, ankle + way);

    private static Body SideLegRaise(double t)
    {
        var (shoulder, hip) = (new P(52, 127), new P(92, 129));
        var angle = Rad(Lerp(1, 36, t));
        var top = new P(Math.Cos(angle), -Math.Sin(angle));
        return new Body(new P(36, 121), shoulder, hip, hip + (top * Thigh) + new P(0, -3), Short(hip + (top * 63) + new P(0, -3), new P(4, 6)),
            new P(124, 132), Short(new P(154, 133), new P(5, 4)), new P(66, 134), new P(80, 137), new P(36, 135), new P(26, 126));
    }

    private static Body Clamshell(double t)
    {
        var (shoulder, hip) = (new P(48, 128), new P(88, 127));
        return new Body(new P(32, 122), shoulder, hip, Lerp(new P(115, 130), new P(112, 101), t), Short(new P(141, 126), new P(8, 3)),
            new P(116, 135), Short(new P(143, 131), new P(8, 3)), new P(62, 135), new P(76, 137), new P(32, 135), new P(21, 128));
    }

    /// <summary>From the front: standing on one leg at the edge of a step, the other side of the pelvis goes down and up.</summary>
    private static Body PelvicDrop(double t)
    {
        var tilt = Rad(Lerp(17, -5, t));
        var hip = new P(88, 57);
        var other = hip + new P(21 * Math.Cos(tilt), 21 * Math.Sin(tilt));
        var (shoulder, shoulderF) = (new P(84, 18), new P(112, 18));
        return new Body(new P(98, -3), shoulder, hip, new P(88, 88), Short(new P(88, 118), new P(-3, 5)), other + new P(1, 32), Short(other + new P(1, 62), new P(3, 6)),
            new P(66, 28), new P(47, 24), new P(130, 34), other + new P(4, -7)) { HipF = other, ShoulderF = shoulderF };
    }

    private static Body Plank(double t)
    {
        var shoulder = new P(140, 110);
        var hip = new P(100, Lerp(126, 115, t));
        var foot = OnAnkle(new P(36.5, 124), 80);
        var knee = Joint(hip, foot.Ankle, Thigh, Shin, 1);
        return new Body(new P(157, 105), shoulder, hip, knee, foot, knee, foot, new P(140, 134), new P(161, 137), new P(138, 134), new P(158, 137));
    }

    private static Body SidePlank(double t)
    {
        var shoulder = new P(138, Lerp(110, 101, t));
        var hip = new P(98, Lerp(130, 114, t));
        var foot = Short(new P(37, 132), new P(-3, 6));
        var knee = Lerp(hip, foot.Ankle, 0.5);
        var hand = shoulder + new P(2, -39); // straight up, so it is clear that the body is on its side
        return new Body(shoulder + new P(16, -7), shoulder, hip, knee, foot, knee, foot, Lerp(shoulder, hand, 0.5), hand, new P(140, 133), new P(151, 137));
    }

    private static Body BirdDog(double t)
    {
        var (shoulder, hip) = (new P(125, 100), new P(85, 101));
        Foot Leg(double k) => Short(Lerp(new P(54, 134), new P(22, 98), k), Lerp(new P(-13, 3), new P(-4, 13), k));
        P Hand(double k) => Lerp(new P(125, 137), new P(163, 88), k);
        var (near, far) = Sides(t);
        var (n, f, handN, handF) = (Leg(near), Leg(far), Hand(far), Hand(near));
        return new Body(new P(143, 101), shoulder, hip, Joint(hip, n.Ankle, Thigh, Shin, 1), n, Joint(hip, f.Ankle, Thigh, Shin, 1), f,
            Joint(shoulder, handN, Arm, Fore, -1), handN, Joint(shoulder, handF, Arm, Fore, -1), handF);
    }

    private const double WallX = 146;

    /// <summary>The knee goes over the toes to the wall, and the heel stays down.</summary>
    private static Body AnkleRock(double t)
    {
        var near = OnToe(new P(128, Floor), 0);
        var knee = near.Ankle + Up(Lerp(4, 47, t), Shin);
        var hip = knee + Up(-Lerp(35, 52, t), Thigh);
        var hand = new P(WallX - 3, 36);
        return Side(hip, 7, near, OnToe(new P(70, Floor), 45), hand, hand + new P(0, 3)) with { KneeN = knee };
    }

    private static Body HipFlexor(double t)
    {
        var knee = new P(72, 132);
        var hip = knee + Up(Lerp(6, 40, t), Thigh);
        var hand = hip + new P(9, -6);
        return Side(hip, 1, OnToe(new P(142, Floor), 0), Short(new P(41, 133), new P(-13, 3)), hand, hand + new P(-4, 0)) with { KneeF = knee };
    }

    private static Body LegSwing(double t)
    {
        var hip = new P(98, 69);
        var angle = Lerp(-28, 44, t);
        return Side(hip, 2, OnAnkle(hip + new P(62 * Math.Sin(Rad(angle)), 62 * Math.Cos(Rad(angle))), -angle), OnToe(new P(111, Floor), 0), hip + new P(8, -8), hip + new P(4, -8));
    }

    private static Body CatCow(double t)
    {
        var (shoulder, hip) = (new P(125, 102), new P(85, 102));
        var foot = Short(new P(54, 134), new P(-13, 3));
        var knee = Joint(hip, foot.Ankle, Thigh, Shin, 1);
        return new Body(Lerp(new P(143, 92), new P(142, 115), t), shoulder, hip, knee, foot, knee, foot, new P(124, 120), new P(125, 138), new P(127, 120), new P(129, 138))
            { Arch = Lerp(-8, 11, t) };
    }

    /// <summary>On the knees and forearms.</summary>
    private static Body KneePlank(double t)
    {
        var (shoulder, hip) = (new P(141, 109), new P(104, Lerp(129, 120, t)));
        var (knee, foot) = (new P(75, 133), Short(new P(44, 126), new P(-7, -7)));
        return new Body(new P(158, 104), shoulder, hip, knee, foot, knee, foot, new P(141, 134), new P(162, 137), new P(139, 134), new P(159, 137));
    }

    private static Body KneeSidePlank(double t)
    {
        var body = SidePlank(t);
        var hip = new P(100, Lerp(131, 116, t));
        var (knee, foot) = (new P(71, 132), Short(new P(52, 134), new P(-7, 3)));
        return body with { Hip = hip, KneeN = knee, KneeF = knee, FootN = foot, FootF = foot };
    }

    private static readonly P LyingShoulder = new(52, 130), LyingHip = new(92, 131);

    /// <summary>On the back. The arms lie beside the body.</summary>
    private static Body Lying(P shoulder, P head, Foot near, Foot far) => new(head, shoulder, LyingHip,
        Joint(LyingHip, near.Ankle, Thigh, Shin, 1), near, Joint(LyingHip, far.Ankle, Thigh, Shin, 1), far,
        new P(shoulder.X + 18, 136), new P(shoulder.X + 37, 137), new P(shoulder.X + 17, 136), new P(shoulder.X + 35, 137));

    private static Body Lying(Foot near, Foot far) => Lying(LyingShoulder, new P(35, 128), near, far);

    /// <summary>1 is the near side at its furthest, -1 the other one.</summary>
    private static (double Near, double Far) Sides(double t) => (Math.Max(0, t), Math.Max(0, -t));

    private static Body HeelTap(double t)
    {
        static Foot Leg(double k)
        {
            var knee = LyingHip + Up(Lerp(0, 50, k), Thigh);
            return Short(knee + Up(Lerp(90, 140, k), Shin), Lerp(new P(4, -8), new P(9, 2), k));
        }
        var (near, far) = Sides(t);
        return Lying(Leg(near), Leg(far));
    }

    private static Body DeadBug(double t)
    {
        static Foot Leg(double k) => Short(Lerp(LyingHip + new P(32, -32), LyingHip + new P(63.5, -7), k), Lerp(new P(4, -8), new P(3, -9), k));
        static P Hand(double k) => LyingShoulder + Up(Lerp(3, -80, k), Arm + Fore - 1);
        var (near, far) = Sides(t);
        var (handN, handF) = (Hand(far), Hand(near));
        return Lying(Leg(near), Leg(far)) with
        {
            HandN = handN, HandF = handF, ElbowN = Joint(LyingShoulder, handN, Arm, Fore, -1), ElbowF = Joint(LyingShoulder, handF, Arm, Fore, -1),
        };
    }

    private static Foot StraightLeg(double angle) => Short(LyingHip + Up(90 - angle, 64), Up(-angle, 9));

    private static Body LegLower(double t)
    {
        var leg = StraightLeg(Lerp(84, 16, t));
        return Lying(leg, leg);
    }

    /// <summary>
    /// A back that bends as a real one does: the part beside the start stays in its direction, and the rest curls, a little more at each point.
    /// </summary>
    /// <param name="from">The end that stays: the hip in a crunch, the shoulder when the pelvis comes up.</param>
    /// <param name="lean">The direction there, in degrees from straight up.</param>
    /// <param name="bend">How much the direction has changed at the other end.</param>
    private static P[] Bent(P from, double lean, double bend, double flat = 0.3)
    {
        const int Fine = 60, Parts = 6;
        var points = new P[Parts + 1];
        points[0] = from;
        for (var i = 0; i < Fine; i++)
        {
            from += Up(lean + (bend * Math.Max(0, (((i + 0.5) / Fine) - flat) / (1 - flat))), Torso / Fine);
            if ((i + 1) % (Fine / Parts) == 0)
            {
                points[(i + 1) / (Fine / Parts)] = from;
            }
        }
        return points;
    }

    /// <summary>On the back, with the lower back on the floor and the chest curled up by so many degrees. From the shoulder to the hip.</summary>
    private static P[] CurledBack(double degrees) => [.. Bent(LyingHip, -88, degrees).Reverse()];

    private static Body HollowHold(double t)
    {
        var back = CurledBack(Lerp(0, 42, t));
        var shoulder = back[0];
        var leg = StraightLeg(Lerp(1, 22, t));
        var hand = shoulder + new P(38, Lerp(4, -6, t));
        return Lying(shoulder, shoulder + Up(Lerp(-84, -52, t), 17), leg, leg) with
        {
            Spine = back,
            HandN = hand, HandF = hand + new P(-2, 2), ElbowN = Lerp(shoulder, hand, 0.5), ElbowF = Lerp(shoulder, hand, 0.5) + new P(-1, 1),
        };
    }

    private static Body CurlUp(double t)
    {
        var back = CurledBack(Lerp(0, 30, t));
        var shoulder = back[0];
        var hand = new P(82, 137);
        return Lying(shoulder, shoulder + Up(Lerp(-84, -62, t), 17), OnToe(new P(143, Floor), 0), StraightLeg(-1)) with
            { Spine = back, HandN = hand, HandF = hand, ElbowN = new P(67, 136), ElbowF = new P(66, 136) };
    }

    /// <summary>On the back, the shoulders off the floor and the hands beside the head. The turn, from -1 to 1, brings the near or the far elbow forward.</summary>
    private static Body Curled(double lift, double turn, Foot near, Foot far)
    {
        var back = CurledBack(Lerp(0, 54, lift));
        var shoulder = back[0];
        var head = shoulder + Up(Lerp(-84, -48, lift), 17);
        var hand = head + new P(1, 5);
        P Elbow(double forward) => shoulder + Up(Lerp(-32, 48, forward), Arm);
        var (n, f) = Sides(turn);
        return Lying(shoulder, head, near, far) with { Spine = back, HandN = hand, HandF = hand, ElbowN = Elbow(n), ElbowF = Elbow(f) };
    }

    private static readonly Foot Standing = OnToe(new P(140, Floor), 0), StandingFar = OnToe(new P(136, Floor), 0);
    private static readonly Foot InTheAir = Short(LyingHip + new P(32, -32), new P(4, -8));

    private static readonly Foot OnChair = Short(new P(131, Seat - 7), new P(4, -9));

    private static Body HeelReach(double t)
    {
        var body = Curled(0.6 - (0.08 * Math.Abs(t)), 0, OnToe(new P(130, Floor), 0), OnToe(new P(127, Floor), 0));
        P Hand(double k) => new(Lerp(90, 109, k), 133);
        var (near, far) = Sides(t);
        var shoulder = body.Shoulder;
        var (n, f) = (Hand(near), Hand(far));
        return body with { HandN = n, HandF = f, ElbowN = Lerp(shoulder, n, 0.5) + new P(-1, 2), ElbowF = Lerp(shoulder, f, 0.5) + new P(-1, 2) };
    }

    private static Body Bicycle(double t)
    {
        static Foot Leg(double k) => Short(Lerp(LyingHip + new P(20, -32), LyingHip + new P(60, -19), (k + 1) / 2), Lerp(new P(5, -7), new P(3, -9), (k + 1) / 2));
        return Curled(0.8, t, Leg(t), Leg(-t)); // the elbow goes to the knee of the other side
    }

    private static Body KneeTuck(double t)
    {
        var leg = Short(Lerp(LyingHip + new P(50, -6), LyingHip + new P(22, -33), t), Lerp(new P(8, 3), new P(6, -7), t));
        return Lying(leg, leg);
    }

    private static Body ReverseCrunch(double t)
    {
        var back = Bent(LyingShoulder, 91, -62 * t, 0.35); // the pelvis curls up, and the shoulders stay on the floor
        var hip = back[^1];
        var leg = Short(Lerp(InTheAir.Ankle, new P(100, 82), t), Lerp(new P(4, -8), new P(1, -9), t));
        var knee = Joint(hip, leg.Ankle, Thigh, Shin, 1);
        return Lying(leg, leg) with { Spine = back, Hip = hip, KneeN = knee, KneeF = knee };
    }

    private static Body SingleLegLower(double t)
    {
        static Foot Leg(double k) => StraightLeg(Lerp(84, 14, k));
        var (near, far) = Sides(t);
        return Lying(Leg(near), Leg(far));
    }

    private static Body Scissors(double t) => Lying(StraightLeg(27 + (17 * t)), StraightLeg(27 - (17 * t)));

    private static Body MountainClimber(double t)
    {
        var (shoulder, hip) = (new P(136, 99), new P(97, 107));
        Foot Leg(double k) => OnAnkle(Lerp(new P(37, 124), new P(101, 121), k) + new P(0, -22 * Math.Sin(Math.PI * k)), Lerp(80, 55, k));
        var (near, far) = Sides(t);
        var (n, f) = (Leg(near), Leg(far));
        return new Body(new P(152, 92), shoulder, hip, Joint(hip, n.Ankle, Thigh, Shin, 1), n, Joint(hip, f.Ankle, Thigh, Shin, 1), f,
            new P(137, 119), new P(138, 137), new P(135, 119), new P(135, 137));
    }

    /// <summary>On the belly; the head and the chest come up.</summary>
    private static Body BackExtension(double t)
    {
        var hip = new P(94, 133);
        P[] back = [.. Bent(hip, 88, Lerp(0, -40, t), 0).Reverse()];
        var shoulder = back[0];
        var hand = Lerp(new P(98, 136), new P(97, 121), t);
        var (knee, foot) = (new P(62, 134), Short(new P(30, 133), new P(-12, 4)));
        return new Body(shoulder + Up(Lerp(86, 66, t), 17), shoulder, hip, knee, foot, knee, foot, Lerp(shoulder, hand, 0.5), hand, Lerp(shoulder, hand, 0.5), hand) { Spine = back };
    }

    /// <summary>On both feet, a hand on the wall.</summary>
    private static Body HeelRaiseBoth(double t)
    {
        var (near, far) = (OnToe(new P(113, Floor), Lerp(0, 42, t)), OnToe(new P(109, Floor), Lerp(0, 42, t)));
        var body = Side(new P(near.Ankle.X + 2, near.Ankle.Y - 63.8), 2, near, far);
        var hand = new P(141, 27);
        return body with { HandN = hand, ElbowN = Joint(body.Shoulder, hand, Arm, Fore, -1) };
    }

    private static Body HipHingeTwo(double t) =>
        Side(Lerp(new P(100, 69), new P(81, 73.5), t), Lerp(2, 68, t), OnToe(new P(114, Floor), 0), OnToe(new P(109, Floor), 0));

    private static Body SingleLegBridge(double t)
    {
        var body = Bridge(t);
        var way = (body.KneeN - body.Hip) * (1 / (body.KneeN - body.Hip).Length); // the thighs stay side by side
        return body with { KneeF = body.Hip + (way * Thigh), FootF = Short(body.Hip + (way * 63), new P(way.Y * 9, way.X * -9)) };
    }

    private const double StepHeight = 20;

    private static Body StepUp(double t)
    {
        var far = OnToe(Lerp(new P(88, Floor), new P(138, Floor - StepHeight), t) + new P(0, -14 * Math.Sin(Math.PI * t)), 0);
        return Side(Lerp(new P(94, 74), new P(130, 50), t), Lerp(14, 2, t), OnToe(new P(143, Floor - StepHeight), 0), far);
    }

    private static Body ReverseLunge(double t)
    {
        static Foot Leg(double k, double x) => OnToe(Lerp(new P(x, Floor), new P(37, Floor), k) + new P(0, -8 * Math.Sin(Math.PI * k)), 52 * k);
        var (near, far) = Sides(t);
        var hip = Lerp(new P(100, 69), new P(70, 104), Math.Abs(t));
        return Side(hip, 3, Leg(near, 114), Leg(far, 110), hip + new P(8, -5), hip + new P(3, -5));
    }

    /// <summary>Sitting, from the front: the shoulders turn over the hips, and the hands go with them.</summary>
    private static Body SeatedTwist(double t)
    {
        var (middle, half) = (100 + (5 * t), 15 - (3 * Math.Abs(t)));
        var (shoulder, shoulderF, hand) = (new P(middle - half, 92), new P(middle + half, 92), new P(100 + (23 * t), 114 - (3 * Math.Abs(t))));
        return new Body(new P(100 + (3 * t), 71), shoulder, new P(91, 131), new P(74, 101), Short(new P(82, 131), new P(-4, 6)), new P(126, 101), Short(new P(118, 131), new P(4, 6)),
            Joint(shoulder, hand, Arm + 3, Fore + 3, -1), hand + new P(-2, 0), Joint(shoulderF, hand, Arm + 3, Fore + 3, 1), hand + new P(2, 0)) { HipF = new P(109, 131), ShoulderF = shoulderF, HasArmsInFront = true };
    }

    /// <summary>The same from the side: leaning back a little, the hands before the chest and turning away and back.</summary>
    private static Body SeatedTwistSide(double t)
    {
        var hip = new P(80, 131);
        var hand = hip + Up(-24, Torso) + new P(24 - (9 * Math.Abs(t)), 15);
        return Side(hip, -24, OnToe(new P(140, Floor), 0), OnToe(new P(135, Floor), 0), hand, hand);
    }

    private static Body GobletSquat(double t)
    {
        var body = Squat(t);
        var hand = body.Shoulder + new P(17, Lerp(12, 9, t));
        return body with
        {
            HandN = hand, HandF = hand, ElbowN = body.Shoulder + new P(Lerp(4, 9, t), 21), ElbowF = body.Shoulder + new P(Lerp(2, 7, t), 21), Weight = [hand + new P(4, -8), hand + new P(4, 8)],
        };
    }

    private static Body WeightedHinge(double t)
    {
        var body = HipHingeTwo(t);
        var hand = body.HandN + new P(-9 * t, 0); // close to the legs
        return body with
        {
            HandN = hand, HandF = hand + new P(-3, 0), ElbowN = Joint(body.Shoulder, hand, Arm, Fore, -1), ElbowF = Joint(body.Shoulder, hand + new P(-3, 0), Arm, Fore, -1),
            Weight = [hand + new P(-7, 3), hand + new P(8, 3)],
        };
    }

    /// <summary>From the front. From 0 to 1 one foot steps to the side, and from 1 to 2 the other one follows.</summary>
    private static Body BandSideWalk(double t)
    {
        // Two steps to the side: in each the far foot goes out and then the near one comes closer. The knees stay a little bent.
        const double step = 21;
        var (far, near) = (Math.Min(1, t) + Math.Clamp(t - 2, 0, 1), Math.Clamp(t - 1, 0, 1) + Math.Clamp(t - 3, 0, 1));
        static double Lift(double k) => 6 * Math.Sin(Math.PI * (k % 1));
        var (footN, footF) = (new P(63 + (step * near), 131 - Lift(near)), new P(95 + (step * far), 131 - Lift(far)));
        var middle = (footN.X + footF.X) / 2;
        var (hip, hipF) = (new P(middle - 10, 88), new P(middle + 10, 88));
        static P Knee(P hip, P foot) => new(Lerp(hip.X, foot.X, 0.75), Lerp(hip.Y, foot.Y, 0.46));
        var (kneeN, kneeF) = (Knee(hip, footN), Knee(hipF, footF));
        return new Body(new P(middle, 31), new P(middle - 14, 51), hip, kneeN, Short(footN, new P(-3, 7)), kneeF, Short(footF, new P(3, 7)),
            new P(middle - 29, 69), hip + new P(-5, -8), new P(middle + 29, 69), hipF + new P(5, -8))
            { HipF = hipF, ShoulderF = new P(middle + 14, 51), HasArmsInFront = true, Band = [Lerp(hip, kneeN, 0.8) + new P(-6, 0), Lerp(hipF, kneeF, 0.8) + new P(6, 0)] };
    }

    private static Body ToeReach(double t)
    {
        var back = CurledBack(Lerp(0, 54, t));
        var shoulder = back[0];
        var hand = shoulder + (Lerp(new P(12, -37), new P(27, -28), t));
        var leg = StraightLeg(84);
        return Lying(shoulder, shoulder + Up(Lerp(-84, -48, t), 17), leg, leg) with
            { Spine = back, HandN = hand, HandF = hand + new P(-3, 1), ElbowN = Lerp(shoulder, hand, 0.5), ElbowF = Lerp(shoulder, hand, 0.5) + new P(-2, 1) };
    }

    private const double Ball = 19;

    private static Body BallLegCurl(double t)
    {
        var shoulder = new P(48, 130);
        var hip = Lerp(new P(85, 116), new P(82, 109), t);
        var foot = Short(new P(Lerp(146, 113, t), Floor - (2 * Ball) - 6), new P(3, -9));
        var knee = Joint(hip, foot.Ankle, Thigh, Shin, 1);
        return Bridge(1) with { Shoulder = shoulder, Hip = hip, KneeN = knee, KneeF = knee, FootN = foot, FootF = foot, Ball = new P(foot.Ankle.X + 3, Floor - Ball) };
    }

    private static Body BallCrunch(double t)
    {
        var hip = new P(104, 97);
        P[] back = [.. Bent(hip, Lerp(-92, -84, t), Lerp(-22, 48, t), 0.1).Reverse()]; // over the ball, and up from it
        var shoulder = back[0];
        var head = shoulder + Up(Lerp(-94, -52, t), 17);
        var (near, far) = (OnToe(new P(152, Floor), 0), OnToe(new P(146, Floor), 0));
        var elbow = shoulder + Up(-50, Arm);
        return new Body(head, shoulder, hip, Joint(hip, near.Ankle, Thigh, Shin, 1), near, Joint(hip, far.Ankle, Thigh, Shin, 1), far, elbow, head + new P(1, 5), elbow, head + new P(1, 5)) { Spine = back, Ball = new P(88, Floor - Ball) };
    }

    private static Body WeightedBridge(double t)
    {
        var body = Bridge(t);
        var hand = body.Hip + new P(-7, -9);
        return body with
        {
            HandN = hand, HandF = hand, ElbowN = Joint(body.Shoulder, hand, Arm, Fore, -1), ElbowF = Joint(body.Shoulder, hand, Arm, Fore, -1), Weight = [body.Hip + new P(-7, -10), body.Hip + new P(7, -10)],
        };
    }

    /// <summary>One hand on the wall, the weight in the other.</summary>
    private static Body WeightedHeelRaise(double t)
    {
        var body = HeelRaiseBoth(t);
        var hand = body.Shoulder + new P(-17, 35);
        return body with { HandF = hand, ElbowF = Joint(body.Shoulder, hand, Arm, Fore, -1), Weight = [hand + new P(-8, 3), hand + new P(6, 3)] };
    }

    private static Body WeightedTwist(double t)
    {
        var body = SeatedTwist(t);
        var hand = Lerp(body.HandN, body.HandF, 0.5);
        return body with { Weight = [hand + new P(0, -8), hand + new P(0, 8)] };
    }

    private static Body WeightedCrunch(double t)
    {
        var body = Curled(t, 0, Standing, StandingFar);
        var chest = body.Spine![1] - body.Shoulder;
        var along = chest * (1 / Math.Sqrt((chest.X * chest.X) + (chest.Y * chest.Y)));
        var hand = body.Shoulder + (along * 13) + (new P(along.Y, -along.X) * 11);
        var elbow = body.Shoulder + (along * 18) + new P(0, 3);
        return body with { HandN = hand, HandF = hand, ElbowN = elbow, ElbowF = elbow, Weight = [hand + (along * -8), hand + (along * 8)] };
    }

    /// <summary>A band around both thighs, seen from the side.</summary>
    private static P[] BandAcross(P hip, P knee)
    {
        var way = (knee - hip) * (1 / Math.Max((knee - hip).Length, 1));
        var middle = Lerp(hip, knee, 0.78);
        return [middle + (new P(way.Y, -way.X) * 7), middle + (new P(way.Y, -way.X) * -7)];
    }

    private static Body BandBridge(double t)
    {
        var body = Bridge(t);
        return body with { Band = BandAcross(body.Hip, body.KneeN) };
    }

    /// <summary>
    /// From the front: the thighs come toward the one who looks, so they are seen short, and the knees stay over the feet. The chest
    /// leans forward, so it is seen shorter too, and the head comes down with it.
    /// </summary>
    private static Body BandSquat(double t)
    {
        var down = 25 * t;
        var (hip, hipF) = (new P(90, 78 + down), new P(110, 78 + down));
        var (kneeN, kneeF) = (new P(Lerp(86, 80, t), Lerp(104, 107, t)), new P(Lerp(114, 120, t), Lerp(104, 107, t)));
        var top = 38 + (34 * t);
        var (shoulder, shoulderF) = (new P(86, top), new P(114, top));
        var (handN, handF) = (new P(97, top + 17), new P(103, top + 17));
        return new Body(new P(100, top - Lerp(21, 18, t)), shoulder, hip, kneeN, Short(new P(83, 131), new P(-3, 7)), kneeF, Short(new P(117, 131), new P(3, 7)),
            new P(79, top + 17), handN, new P(121, top + 17), handF)
            { HipF = hipF, ShoulderF = shoulderF, HasArmsInFront = true, Band = [Lerp(hip, kneeN, 0.75) + new P(-6, 0), Lerp(hipF, kneeF, 0.75) + new P(6, 0)] };
    }

    private static Body BandSquatSide(double t)
    {
        var body = GobletSquat(t);
        return body with { Weight = null, Band = BandAcross(body.Hip, body.KneeN) };
    }

    /// <summary>The legs almost straight on the ball; only the pelvis moves.</summary>
    private static Body BallBridge(double t)
    {
        var shoulder = new P(48, 130);
        var hip = shoulder + Up(Lerp(91, 71, t), Torso);
        var foot = Short(new P(146, Floor - (2 * Ball) - 6), new P(3, -9));
        var knee = Joint(hip, foot.Ankle, Thigh, Shin, 1);
        return Bridge(1) with { Shoulder = shoulder, Hip = hip, KneeN = knee, KneeF = knee, FootN = foot, FootF = foot, Ball = new P(140, Floor - Ball) };
    }

    private static Body BallPlank(double t)
    {
        var (knee, foot) = (new P(80, 133), Short(new P(49, 134), new P(-9, 3)));
        var shoulder = new P(Lerp(127, 130, t), Lerp(83, 80, t));
        var straight = Lerp(knee, shoulder, 32 / 72.0);
        var hip = straight + new P(Lerp(-9, 0, t), Lerp(-3, 0, t));
        return new Body(shoulder + new P(14, -9), shoulder, hip, knee, foot, knee, foot, new P(134, 98), new P(152, 98), new P(132, 98), new P(149, 98)) { Ball = new P(141, Floor - Ball) };
    }

    /// <summary>A straight body from the point it stands on to the shoulder; the hands stay where they are.</summary>
    private static Body PushUp(P from, double length, double shoulderY, P hand, Foot foot, P? knee)
    {
        var rise = from.Y - shoulderY;
        var shoulder = new P(from.X + Math.Sqrt((length * length) - (rise * rise)), shoulderY);
        var hip = Lerp(shoulder, from, Torso / length);
        var k = knee ?? Lerp(shoulder, from, (Torso + Thigh) / length);
        var elbow = Joint(shoulder, hand, Arm, Fore, -1);
        return new Body(shoulder + new P(16, -4), shoulder, hip, k, foot, k, foot, elbow, hand, elbow + new P(-2, 0), hand + new P(-3, 0));
    }

    private static Body FullPushUp(double t)
    {
        var foot = OnAnkle(new P(36, 124), 80);
        return PushUp(foot.Ankle, 103.5, Lerp(99, 122, t), new P(139, 137), foot, null);
    }

    private static Body KneePushUp(double t)
    {
        var knee = new P(66, 133);
        return PushUp(knee, 72, Lerp(98.5, 121, t), new P(132, 137), Short(new P(37, 126), new P(-7, -7)), knee);
    }

    private static Body WallPushUp(double t)
    {
        var foot = OnToe(new P(95, Floor), Lerp(0, 12, t));
        var lean = Lerp(12, 24, t);
        return Side(foot.Ankle + Up(lean, 63.9), lean, foot, foot, new P(141, 36), new P(141, 39));
    }

    private static Body PikePushUp(double t)
    {
        var foot = OnToe(new P(74, Floor), 25);
        var hip = Lerp(new P(84, 71), new P(91, 73), t);
        var shoulder = hip + Up(Lerp(135, 148, t), Torso);
        var hand = new P(129, 137);
        var elbow = Joint(shoulder, hand, Arm, Fore, -1);
        var knee = Lerp(hip, foot.Ankle, 0.5);
        return new Body(shoulder + Up(Lerp(140, 138, t), 17), shoulder, hip, knee, foot, knee, foot, elbow, hand, elbow, hand);
    }

    private static Body ShoulderTap(double t)
    {
        var body = FullPushUp(0);
        P Hand(double k) => Lerp(body.HandN, body.Shoulder + new P(5, 3), k) + new P(5 * Math.Sin(Math.PI * k), 0);
        var (near, far) = Sides(t);
        var (n, f) = (Hand(near), Hand(far) + new P(-3, 0));
        return body with { HandN = n, HandF = f, ElbowN = Joint(body.Shoulder, n, Arm, Fore, -1), ElbowF = Joint(body.Shoulder, f, Arm, Fore, -1) };
    }

    /// <summary>On the belly with the chest a little up; the elbows go back to the ribs.</summary>
    private static Body PronePull(double t)
    {
        var body = BackExtension(0.6);
        var hand = body.Shoulder + Lerp(new P(39, -3), new P(1, 4), t);
        var elbow = body.Shoulder + Lerp(new P(19.5, -1), new P(-17, 1), t);
        return body with { HandN = hand, HandF = hand, ElbowN = elbow, ElbowF = elbow };
    }

    /// <summary>Standing, from the front. The arms are given for the near side; the other one is its mirror.</summary>
    private static Body Front(P elbow, P hand)
    {
        static P Mirror(P p) => new(200 - p.X, p.Y);
        return new Body(new P(100, 17), new P(86, 38), new P(90, 78), new P(86, 104), Short(new P(83, 131), new P(-4, 7)), new P(114, 104), Short(new P(117, 131), new P(4, 7)),
            elbow, hand, Mirror(elbow), Mirror(hand)) { HipF = new P(110, 78), ShoulderF = new P(114, 38), HasArmsInFront = true };
    }

    private static Body BandPullApart(double t)
    {
        var body = Front(Lerp(new P(87, 45), new P(67, 41), t), Lerp(new P(91, 49), new P(47, 43), t));
        return body with { Band = [body.HandN, body.HandF] };
    }

    private static Body Press(double t)
    {
        var elbow = new P(86, 38) + Up(Lerp(-140, -14, t), Arm);
        return Front(elbow, elbow + Up(Lerp(-4, 8, t), Fore));
    }

    private static Body BandPress(double t)
    {
        var body = Press(t);
        return body with { Band = [body.HandN, new P(80, Floor), new P(120, Floor), body.HandF] };
    }

    private static Body DumbbellPress(double t)
    {
        var body = Press(t);
        return body with { Weight = [body.HandN + new P(-7, -2), body.HandN + new P(7, -2)], WeightF = [body.HandF + new P(-7, -2), body.HandF + new P(7, -2)] };
    }

    /// <summary>Sitting with straight legs, the band around the feet.</summary>
    private static Body BandRow(double t)
    {
        var hip = new P(76, 128);
        var foot = Short(new P(138, 129), new P(3, -10));
        var shoulder = hip + Up(1, Torso);
        var hand = shoulder + Lerp(new P(36, 13), new P(12, 20), t);
        var elbow = Joint(shoulder, hand, Arm, Fore, -1);
        var knee = Joint(hip, foot.Ankle, Thigh, Shin, 1);
        return new Body(shoulder + new P(1, -17), shoulder, hip, knee, foot, knee, foot, elbow, hand, elbow, hand) { Band = [hand, new P(144, 122)] };
    }

    /// <summary>Standing from the side; the elbow stays beside the body.</summary>
    private static Body Curl(double t)
    {
        var (near, far) = (OnToe(new P(114, Floor), 0), OnToe(new P(109, Floor), 0));
        var body = Side(new P(100, 69), 2, near, far);
        var elbow = body.Shoulder + new P(0, Arm);
        var hand = elbow + Up(Lerp(165, 32, t), Fore);
        return body with { ElbowN = elbow, HandN = hand, ElbowF = elbow, HandF = hand };
    }

    private static Body BandCurl(double t)
    {
        var body = Curl(t);
        return body with { Band = [body.HandN, new P(107, Floor)] };
    }

    private static Body DumbbellCurl(double t)
    {
        var body = Curl(t);
        return body with { Weight = [body.HandN + new P(-7, 0), body.HandN + new P(7, 0)] };
    }

    /// <summary>Leaning forward, the far hand on a chair.</summary>
    private static Body DumbbellRow(double t)
    {
        var body = Side(new P(84, 78), 68, OnToe(new P(114, Floor), 0), OnToe(new P(109, Floor), 0));
        var elbow = body.Shoulder + Up(Lerp(180, 262, t), Arm);
        var hand = elbow + new P(0, Fore);
        var support = new P(141, 97);
        return body with { ElbowN = elbow, HandN = hand, HandF = support, ElbowF = Joint(body.Shoulder, support, Arm, Fore, -1), Weight = [hand + new P(-7, 2), hand + new P(7, 2)] };
    }

    private static Body FloorPress(double t)
    {
        var elbow = LyingShoulder + Up(Lerp(104, 4, t), Arm);
        var hand = elbow + Up(2, Fore);
        return Lying(Standing, StandingFar) with { ElbowN = elbow, ElbowF = elbow, HandN = hand, HandF = hand, Weight = [hand + new P(-7, -2), hand + new P(7, -2)] };
    }

    private const double DiscHeight = 9;

    /// <summary>One foot stays, the other one comes up in front. On a disc all of it is higher.</summary>
    private static Body OneLegStand(double t, double height)
    {
        var up = new P(0, -height);
        var hip = new P(101, 69) + up;
        var far = OnToe(Lerp(new P(109, Floor), new P(124, 116) + up, t), Lerp(0, 12, t));
        return Side(hip, 2, OnToe(new P(114, Floor) + up, 0), far, hip + new P(9, -9), hip + new P(5, -9));
    }

    private static Body Raised(Body b, double height) => Moved(b, new P(0, -height));

    private static Body Moved(Body b, P up)
    {
        P[]? All(P[]? points) => points?.Select(p => p + up).ToArray();
        Foot F(Foot f) => new(f.Heel + up, f.Ankle + up, f.Toe + up);
        return b with
        {
            Head = b.Head + up, Shoulder = b.Shoulder + up, Hip = b.Hip + up, KneeN = b.KneeN + up, FootN = F(b.FootN), KneeF = b.KneeF + up, FootF = F(b.FootF),
            ElbowN = b.ElbowN + up, HandN = b.HandN + up, ElbowF = b.ElbowF + up, HandF = b.HandF + up,
            HipF = b.HipF + up, ShoulderF = b.ShoulderF + up, Band = All(b.Band), Weight = All(b.Weight), WeightF = All(b.WeightF), Rope = All(b.Rope),
        };
    }

    private static Body DiscBridge(double t)
    {
        var body = Bridge(t, top: 110);
        var (near, far) = (OnToe(new P(138, Floor - DiscHeight), 0), OnToe(new P(133, Floor - DiscHeight), 0));
        return body with { FootN = near, FootF = far, KneeN = Joint(body.Hip, near.Ankle, Thigh, Shin, 1), KneeF = Joint(body.Hip, far.Ankle, Thigh, Shin, 1) };
    }

    private static Body DiscPlank(double t)
    {
        var body = Plank(t);
        var shoulder = new P(140, 102);
        var hip = Lerp(new P(100, 121), Lerp(shoulder, body.FootN.Ankle, Torso / (Torso + 64)), t);
        var knee = Joint(hip, body.FootN.Ankle, Thigh, Shin, 1);
        return body with
        {
            Head = shoulder + new P(16, -6), Shoulder = shoulder, Hip = hip, KneeN = knee, KneeF = knee,
            ElbowN = new P(140, 124), HandN = new P(160, 126), ElbowF = new P(138, 124), HandF = new P(157, 126),
        };
    }

    private const double Seat = 103;
    private static readonly string ChairAhead = Box(112, Seat, 44, 5) + Box(114, Seat + 3, 4, Floor - Seat) + Box(152, 66, 5, Floor - 63);
    private static readonly string ChairBehind = Box(42, Seat, 44, 5) + Box(80, Seat + 3, 4, Floor - Seat) + Box(41, 60, 5, Floor - 57);

    /// <summary>The heels on the seat.</summary>
    private static Body ChairBridge(double t)
    {
        var shoulder = new P(48, 130);
        var hip = shoulder + Up(Lerp(91, 57, t), Torso);
        var foot = Short(new P(124, Seat - 7), new P(4, -9));
        var knee = Joint(hip, foot.Ankle, Thigh, Shin, 1);
        return Bridge(1) with { Shoulder = shoulder, Hip = hip, KneeN = knee, KneeF = knee, FootN = foot, FootF = foot };
    }

    private static Body ChairSingleBridge(double t)
    {
        var body = ChairBridge(t);
        var way = Up(Lerp(28, 12, t), 1);
        return body with { KneeF = body.Hip + (way * Thigh), FootF = Short(body.Hip + (way * 63), new P(way.Y * 9, way.X * -9)) };
    }

    private static Body SitToStand(double t)
    {
        var sit = 1 - t;
        var hip = Lerp(new P(100, 69), new P(74, Seat - 8), sit);
        var lean = 2 + (4 * sit) + (30 * Math.Sin(Math.PI * sit));
        var hand = hip + Up(lean, Torso) + Lerp(new P(5, 38), new P(35, 12), sit);
        return Side(hip, lean, OnToe(new P(114, Floor), 0), OnToe(new P(108, Floor), 0), hand, hand + new P(-3, 2));
    }

    private static Body ChairSplitSquat(double t)
    {
        var hip = Lerp(new P(100, 73), new P(97, 98), t);
        return Side(hip, Lerp(4, 12, t), OnToe(new P(131, Floor), 0), Short(new P(66, Seat - 5), new P(-11, 2)), hip + new P(9, -6), hip + new P(4, -6));
    }

    /// <summary>The far heel goes down to the floor in front of the step, and back.</summary>
    private static Body StepDown(double t)
    {
        var near = OnToe(new P(106, Floor - StepHeight), 0);
        var far = OnToe(Lerp(new P(102, Floor - StepHeight), new P(133, Floor - 4), t) + new P(0, -5 * Math.Sin(Math.PI * t)), Lerp(0, -18, t));
        var hip = Lerp(new P(94, 50), new P(93, 74), t);
        return Side(hip, Lerp(2, 14, t), near, far, hip + new P(9, -8), hip + new P(4, -8));
    }

    private const double RollerSize = 7.5;

    /// <summary>Sitting with the hands behind, the legs long on the roller. The body goes twice as far as the roller.</summary>
    private static Body RollLegs(double t, double under)
    {
        var hip = new P(Lerp(84, 95, t), 120);
        var shoulder = hip + Up(-50, Torso);
        var hand = new P(60, 135);
        var elbow = Joint(shoulder, hand, Arm, Fore, -1);
        var foot = Short(hip + new P(63, 1), new P(3, -9));
        var knee = Joint(hip, foot.Ankle, Thigh, Shin, 1);
        return new Body(shoulder + Up(-20, 17), shoulder, hip, knee, foot, knee, foot, elbow, hand, elbow + new P(-2, 0), hand + new P(-3, 0))
            { Roller = new P(84 + under + (5.5 * t), Floor - RollerSize) };
    }

    /// <summary>On the forearms, face down.</summary>
    private static Body RollThighFront(double t)
    {
        var shoulder = new P(Lerp(141, 152, t), 112);
        var hip = shoulder + new P(-39.7, 5);
        var (knee, foot) = (hip + new P(-32, 1), Short(hip + new P(-64, 4), new P(-9, 6)));
        return new Body(shoulder + new P(16, -5), shoulder, hip, knee, foot, knee, foot, new P(146, 133), new P(166, 137), new P(144, 133), new P(163, 137))
            { Roller = new P(83 + (5.5 * t), Floor - RollerSize) };
    }

    private static Body RollGlute(double t)
    {
        var hip = new P(Lerp(82, 92, t), 118);
        var shoulder = hip + Up(-54, Torso);
        var hand = new P(56, 135);
        var elbow = Joint(shoulder, hand, Arm, Fore, -1);
        var far = OnToe(new P(139, Floor), 0);
        var kneeF = Joint(hip, far.Ankle, Thigh, Shin, 1);
        var near = Short(kneeF + new P(2, -9), new P(8, 1));
        return new Body(shoulder + Up(-20, 17), shoulder, hip, Joint(hip, near.Ankle, 25, 25, 1), near, kneeF, far, elbow, hand, elbow + new P(-2, 0), hand + new P(-3, 0))
            { Roller = new P(80 + (5 * t), Floor - RollerSize) };
    }

    private static Body RollUpperBack(double t)
    {
        var shoulder = new P(Lerp(56, 67, t), 116);
        var hip = shoulder + Up(86, Torso);
        var (near, far) = (OnToe(new P(148, Floor), 0), OnToe(new P(143, Floor), 0));
        var (elbow, hand) = (shoulder + new P(12, -15), shoulder + new P(27, -8));
        return new Body(shoulder + Up(-72, 17), shoulder, hip, Joint(hip, near.Ankle, Thigh, Shin, 1), near, Joint(hip, far.Ankle, Thigh, Shin, 1), far, elbow, hand, elbow, hand)
            { Roller = new P(69 + (5.5 * t), Floor - RollerSize) };
    }

    private const double SmallBallSize = 4.5;

    private static Body BallFoot(double t)
    {
        var hip = new P(96, 69);
        return Side(hip, 2, OnToe(new P(Lerp(123, 137, t), Floor - (2 * SmallBallSize)), 0), OnToe(new P(105, Floor), 0), hip + new P(9, -9), hip + new P(5, -9))
            with { SmallBall = new P(Lerp(117, 124, t), Floor - SmallBallSize) };
    }

    private const double BackWall = 58;

    /// <summary>The back to a wall with a ball between them, at so much above the hip.</summary>
    private static Body BallAtWall(double t, double above)
    {
        var hip = new P(BackWall + (2 * SmallBallSize) + 8, Lerp(72, 86, t));
        var body = Side(hip, 1, OnToe(new P(103, Floor), 0), OnToe(new P(98, Floor), 0), hip + new P(10, -9), hip + new P(6, -9));
        if (above > 0) // the arms are crossed before the chest, so the elbows are away from the wall
        {
            var (elbow, hand) = (body.Shoulder + new P(7, 18), body.Shoulder + new P(20, 8));
            body = body with { ElbowN = elbow, ElbowF = elbow, HandN = hand, HandF = hand };
        }
        return body with { SmallBall = new P(BackWall + SmallBallSize, Lerp(75, 82, t) - above) };
    }

    private static Body HamstringStretch(double t)
    {
        // The hands hold the thigh, and only the knee opens.
        var knee = LyingHip + Up(-3, Thigh);
        var way = Up(Lerp(88, 9, t), 1);
        var body = Lying(Short(knee + (way * Shin), new P(way.Y * 9, way.X * -9)), OnToe(new P(140, Floor), 0));
        var hand = Lerp(LyingHip, knee, 0.5) + new P(-2, 0);
        return body with { KneeN = knee, HandN = hand, HandF = hand, ElbowN = Lerp(LyingShoulder, hand, 0.5) + new P(0, 3), ElbowF = Lerp(LyingShoulder, hand, 0.5) + new P(0, 3) };
    }

    private static Body ChildPose(double t)
    {
        var hip = Lerp(new P(88, 101), new P(70, 117), t);
        var shoulder = hip + Up(Lerp(88, 97, t), Torso);
        var (knee, foot) = (new P(91, 132), Short(new P(60, 133), new P(-11, 3)));
        var (hand, handF) = (new P(147, 137), new P(143, 137));
        return new Body(shoulder + Lerp(new P(16, -3), new P(15, 6), t), shoulder, hip, knee, foot, knee, foot, Joint(shoulder, hand, Arm, Fore, -1), hand, Joint(shoulder, handF, Arm, Fore, -1), handF);
    }

    // ---- an outdoor gym ----

    private static readonly P Bar = new(104, -8);
    private static readonly string BarPost = FloorLine + Box(102, -10, 4, 152);
    private static readonly string BarsBeside = FloorLine + Box(50, 60, 100, 4) + Box(54, 60, 4, 82) + Box(142, 60, 4, 82);

    /// <summary>In the air under the bar, or over the parallel bars; the ankles come to this place from the hip.</summary>
    private static Body OffTheGround(P shoulder, double lean, P hand, P ankles, double pitch)
    {
        var hip = shoulder - Up(lean, Torso);
        var body = Side(hip, lean, OnAnkle(hip + ankles, pitch), OnAnkle(hip + ankles + new P(-4, 1), pitch), hand, hand);
        return body with { Weight = [hand, hand + new P(0.1, 0)] };
    }

    private static readonly P BentBack = new(-17, 49);

    private static Body DeadHang(double t) => OffTheGround(new P(103, 31.5), 0, Bar, Lerp(new P(2, 61.5), BentBack, t), Lerp(10, 55, t));

    /// <summary>With the palms away the elbows go out to the sides, so from here they are only lower.</summary>
    private static Body PullUp(double t, bool isPalmsAway)
    {
        var body = OffTheGround(Lerp(new P(103, 31.5), new P(94, 1), t), Lerp(0, -6, t), Bar, BentBack, 55);
        var elbow = Lerp(body.Shoulder, Bar, 0.5) + new P(1, 15 * t);
        return isPalmsAway ? body with { ElbowN = elbow, ElbowF = elbow } : body;
    }

    /// <summary>The arms stay straight: only the shoulders come down from the ears.</summary>
    private static Body ScapularPull(double t)
    {
        var body = OffTheGround(Lerp(new P(103, 31.5), new P(101, 26), t), Lerp(0, -5, t), Bar, BentBack, 55);
        var elbow = Lerp(body.Shoulder, Bar, 0.5);
        return body with { ElbowN = elbow, ElbowF = elbow, Head = body.Shoulder + new P(1, -Lerp(13, 21, t)) };
    }

    /// <summary>The feet come from where they are to a place they stand on.</summary>
    private static Body OnFeet(Body body, Foot near, Foot far, double on)
    {
        static Foot Between(Foot a, Foot b, double t) => new(Lerp(a.Heel, b.Heel, t), Lerp(a.Ankle, b.Ankle, t), Lerp(a.Toe, b.Toe, t));
        var (n, f) = (Between(body.FootN, near, on), Between(body.FootF, far, on));
        return body with { FootN = n, FootF = f, KneeN = Joint(body.Hip, n.Ankle, Thigh, Shin, 1), KneeF = Joint(body.Hip, f.Ankle, Thigh, Shin, 1) };
    }

    private const double GymBench = 110;

    /// <summary>From 1 to 0 slowly down, from 0 to -1 back up with the feet on the bench, and to -2 the feet leave it.</summary>
    private static Body NegativePullUp(double t) => t >= 0 ? PullUp(t, isPalmsAway: true)
        : OnFeet(PullUp(Math.Min(1, -t), isPalmsAway: true), OnToe(new P(118, GymBench), 0), OnToe(new P(114, GymBench), 0), Math.Min(1, Math.Min(-4 * t, 2 + t)));

    /// <summary>From 0 to 1 slowly down, from 1 to 2 back up with the feet on the floor, and to 3 the feet leave it.</summary>
    private static Body NegativeDip(double t)
    {
        if (t <= 1)
        {
            return Dip(t);
        }
        return OnFeet(Dip(Math.Max(0, 2 - t)), OnToe(new P(104, Floor), 35), OnToe(new P(99, Floor), 35), Math.Min(1, Math.Min(4 * (t - 1), 3 - t)));
    }

    private static Body Dip(double t) => OnTheBars(t, Lerp(BentBack, new P(-24, 38), t), 55);

    private static readonly P KneesUp = new(25, 29), LegsDown = new(-2, 61);

    private static Body LowBarRow(double t)
    {
        var (ankle, bar) = (new P(36, 131), new P(127, 78));
        var y = Lerp(115, 93, t);
        var shoulder = new P(ankle.X + Math.Sqrt((103.5 * 103.5) - ((ankle.Y - y) * (ankle.Y - y))), y);
        var (hip, knee) = (Lerp(shoulder, ankle, Torso / 103.5), Lerp(shoulder, ankle, (Torso + Thigh) / 103.5));
        var foot = new Foot(new P(33, 137), ankle, new P(29, 119));
        var elbow = Lerp(shoulder, bar, 0.5) + new P(-3 * t, 15 * t);
        return new Body(shoulder + ((shoulder - ankle) * (17 / 103.5)) + new P(0, -2), shoulder, hip, knee, foot, knee, foot, elbow, bar, elbow, bar) { Weight = [bar, bar + new P(0.1, 0)] };
    }

    private static Body OnTheBars(double t, P ankles, double pitch) => OffTheGround(Lerp(new P(100, 23), new P(118, 40), t), Lerp(2, 25, t), new P(100, 61), ankles, pitch);

    private static Body BenchPushUp(double t)
    {
        var foot = OnAnkle(new P(28, 126), 65);
        var body = PushUp(foot.Ankle, 103.5, Lerp(72, 92, t), new P(122, 106), foot, null);
        return body with { Head = body.Shoulder + ((body.Shoulder - foot.Ankle) * (17 / 103.5)) };
    }

    private static string BenchAt(double x) => Box(x, 110, 44, 5) + Box(x + 5, 115, 4, 27) + Box(x + 35, 115, 4, 27);

    private static Body BenchStepUp(double t)
    {
        var far = OnToe(Lerp(new P(84, Floor), new P(137, 110), t) + new P(0, -14 * Math.Sin(Math.PI * t)), 0);
        return Side(Lerp(new P(94, 74), new P(130, 41), t), Lerp(18, 2, t), OnToe(new P(143, 110), 0), far);
    }

    /// <summary>So many turns of the rope at an even speed.</summary>
    private static Phase[] Turns(int turns) =>
        [.. Enumerable.Range(0, 4 * turns).Select(i => new Phase(0.24, i / (4.0 * turns), (i + 1) / (4.0 * turns), MoveWord.Jump, IsEven: true))];

    private static Phase[] SideBySide(double ahead, MoveWord word, double hold, double back, MoveWord backWord) =>
    [
        new(ahead, 0, 1, word), new(hold, 1, 1, word), new(back, 1, 0, backWord), new(ahead, 0, -1, word), new(hold, -1, -1, word), new(back, -1, 0, backWord),
    ];

    /// <summary>From one side to the other without a stop in the middle.</summary>
    private static Phase[] SideToSide(double seconds, double hold) =>
        [new(hold / 2, 1, 1, MoveWord.Switch), new(seconds, 1, -1, MoveWord.Switch), new(hold, -1, -1, MoveWord.Switch), new(seconds, -1, 1, MoveWord.Switch), new(hold / 2, 1, 1, MoveWord.Switch)];

    private static readonly Phase[] Crunches = [new(1.2, 0, 1, MoveWord.Up), new(0.5, 1, 1, MoveWord.Up), new(1.8, 1, 0, MoveWord.DownSlowly), new(0.3, 0, 0)];
    private static readonly Phase[] RaiseAndLower = [new(1.4, 0, 1, MoveWord.Up), new(1, 1, 1, MoveWord.Hold), new(3, 1, 0, MoveWord.DownSlowly), new(0.4, 0, 0)];
    /// <summary>Up once, and it stays there: a hold that goes down again looks like another exercise.</summary>
    private static readonly Phase[] Hold = [new(1.6, 0, 1, MoveWord.Up), new(1, 1, 1, MoveWord.Hold)];
    private static readonly Phase[] LowerAndRise = [new(2.6, 0, 1, MoveWord.DownSlowly), new(0.5, 1, 1), new(1.3, 1, 0, MoveWord.Up), new(0.5, 0, 0)];

    /// <summary>Slowly down, and quickly back up with the help of the feet.</summary>
    private static Phase[] OnlyDown(double top, double bottom, double climbed, double lifted) =>
        [new(0.5, top, top), new(4, top, bottom, MoveWord.DownSlowly), new(0.5, bottom, bottom), new(1.4, bottom, climbed, MoveWord.Step), new(0.4, climbed, lifted, MoveWord.Step)];

    private static Move Of(ExerciseId exercise) => exercise switch
    {
        ExerciseId.HeelRaise => new(t => HeelRaise(t, 63.8), RaiseAndLower, Muscle.Calf, StepAndWall),
        ExerciseId.HeelRaiseBent => new(t => HeelRaise(t, 54), RaiseAndLower, Muscle.Calf, StepAndWall),
        ExerciseId.HeelHold => new(t => HeelRaise(Lerp(0.25, 1, t), 63.8), Hold, Muscle.Calf, StepAndWall),
        ExerciseId.Hops => new(t => Hop(t), [new(0.2, 0, 1, MoveWord.Jump), new(0.08, 1, 1, MoveWord.Jump), new(0.2, 1, 0, MoveWord.Jump), new(0.1, 0, 0, MoveWord.Jump)], Muscle.Calf, FloorLine),
        ExerciseId.JumpRope => new(JumpRope, Turns(1), Muscle.Calf, FloorLine),
        ExerciseId.Squat => new(t => SquatInSpace(t), LowerAndRise, Muscle.Thigh | Muscle.FarThigh, FloorLine),
        ExerciseId.SplitSquat => new(SplitSquat, LowerAndRise, Muscle.Thigh | Muscle.Glute, FloorLine),
        ExerciseId.HipHinge => new(HipHinge, LowerAndRise, Muscle.Thigh | Muscle.Glute, FloorLine),
        ExerciseId.Bridge => new(t => Bridge(t), RaiseAndLower, Muscle.Glute, Mat),
        ExerciseId.SideLegRaise => new(SideLegRaise, RaiseAndLower, Muscle.Glute, Mat),
        ExerciseId.Clamshell => new(Clamshell, [new(1.4, 0, 1, MoveWord.Open), new(1, 1, 1, MoveWord.Hold), new(2.2, 1, 0, MoveWord.DownSlowly), new(0.4, 0, 0)], Muscle.Glute, Mat),
        ExerciseId.PelvicDrop => new(PelvicDrop, [new(1.6, 0, 1, MoveWord.Up), new(1, 1, 1, MoveWord.Hold), new(2.6, 1, 0, MoveWord.DownSlowly), new(0.4, 0, 0)], Muscle.Glute, FloorLine + Box(52, 125, 48, 17) + Box(38, -24, 5, Floor + 26)),
        ExerciseId.Plank => new(Plank, Hold, Muscle.Core, Mat),
        ExerciseId.SidePlank => new(SidePlank, Hold, Muscle.Core, Mat),
        ExerciseId.AnkleRock => new(AnkleRock, [new(1.6, 0, 1, MoveWord.Forward), new(1, 1, 1, MoveWord.Hold), new(1.6, 1, 0, MoveWord.Back), new(0.4, 0, 0)], Muscle.Calf, FloorLine + Box(WallX, -24, 5, Floor + 26)),
        ExerciseId.HipFlexor => new(HipFlexor, [new(2, 0, 1, MoveWord.Forward), new(1, 1, 1, MoveWord.Hold)], Muscle.FarThigh, Mat),
        ExerciseId.LegSwing => new(LegSwing, [new(0.9, 0, 1, MoveWord.Forward), new(0.9, 1, 0, MoveWord.Backward)], Muscle.Glute, FloorLine),
        ExerciseId.CatCow => new(CatCow, [new(2.2, 0, 1, MoveWord.Round), new(0.6, 1, 1, MoveWord.Round), new(2.2, 1, 0, MoveWord.Arch), new(0.6, 0, 0, MoveWord.Arch)], Muscle.Core, Mat),
        ExerciseId.KneePlank => new(KneePlank, Hold, Muscle.Core, Mat),
        ExerciseId.KneeSidePlank => new(KneeSidePlank, Hold, Muscle.Core, Mat),
        ExerciseId.SidePlankDip => new(t => SidePlank(1 - (0.85 * t)), LowerAndRise, Muscle.Core, Mat),
        ExerciseId.HeelTap => new(HeelTap, SideBySide(1.6, MoveWord.DownSlowly, 0.2, 1.2, MoveWord.Up), Muscle.Core, Mat),
        ExerciseId.CurlUp => new(CurlUp, RaiseAndLower, Muscle.Core, Mat),
        ExerciseId.DeadBug => new(DeadBug, SideBySide(1.8, MoveWord.Reach, 0.5, 1.5, MoveWord.Back), Muscle.Core, Mat),
        ExerciseId.LegLower => new(LegLower, LowerAndRise, Muscle.Core, Mat),
        ExerciseId.HollowHold => new(HollowHold, Hold, Muscle.Core, Mat),
        ExerciseId.MountainClimber => new(MountainClimber, SideBySide(0.5, MoveWord.Forward, 0.1, 0.5, MoveWord.Back), Muscle.Core, Mat),
        ExerciseId.BackExtension => new(BackExtension, RaiseAndLower, Muscle.Core | Muscle.Glute, Mat),
        ExerciseId.Crunch => new(t => ElbowsOut(Curled(t, 0, Standing, StandingFar)), Crunches, Muscle.Core, Mat),
        ExerciseId.LegsUpCrunch => new(t => Curled(t, 0, InTheAir, InTheAir), Crunches, Muscle.Core, Mat),
        ExerciseId.ObliqueCrunch => new(t => Curled(Math.Abs(t), t, Standing, StandingFar), SideBySide(1.1, MoveWord.Up, 0.4, 1.5, MoveWord.DownSlowly), Muscle.Core, Mat),
        ExerciseId.HeelReach => new(HeelReach, SideBySide(0.8, MoveWord.Reach, 0.3, 0.8, MoveWord.Back), Muscle.Core, Mat),
        ExerciseId.Bicycle => new(Bicycle, SideToSide(1.3, 0.4), Muscle.Core, Mat),
        ExerciseId.KneeTuck => new(KneeTuck, [new(1.2, 0, 1, MoveWord.Up), new(0.4, 1, 1, MoveWord.Up), new(1.8, 1, 0, MoveWord.Back), new(0.2, 0, 0, MoveWord.Back)], Muscle.Core, Mat),
        ExerciseId.ReverseCrunch => new(ReverseCrunch, Crunches, Muscle.Core, Mat),
        ExerciseId.SingleLegLower => new(SingleLegLower, SideBySide(1.8, MoveWord.DownSlowly, 0.3, 1.3, MoveWord.Up), Muscle.Core, Mat),
        ExerciseId.Scissors => new(Scissors, SideToSide(1.1, 0.2), Muscle.Core, Mat),
        ExerciseId.HeelRaiseBoth => new(HeelRaiseBoth, RaiseAndLower, Muscle.Calf, FloorLine + Box(143, -24, 5, Floor + 26)),
        ExerciseId.HipHingeTwo => new(HipHingeTwo, LowerAndRise, Muscle.Thigh | Muscle.Glute, FloorLine),
        ExerciseId.SingleLegBridge => new(SingleLegBridge, RaiseAndLower, Muscle.Glute, Mat),
        ExerciseId.StepUp => new(StepUp, RaiseAndLower, Muscle.Thigh | Muscle.Glute, FloorLine + Box(112, Floor - StepHeight + 3, 50, StepHeight)),
        ExerciseId.ReverseLunge => new(ReverseLunge, SideBySide(1.7, MoveWord.DownSlowly, 0.3, 1.3, MoveWord.Up), Muscle.Thigh | Muscle.FarThigh | Muscle.Glute, FloorLine),
        ExerciseId.SeatedTwist => new(SeatedTwist, SideToSide(1.4, 0.4), Muscle.Core, Mat),
        ExerciseId.GobletSquat => new(t => SquatInSpace(t, hasWeight: true), LowerAndRise, Muscle.Thigh | Muscle.FarThigh, FloorLine),
        ExerciseId.WeightedHinge => new(WeightedHinge, LowerAndRise, Muscle.Thigh | Muscle.Glute, FloorLine),
        ExerciseId.BandSideWalk => new(BandSideWalk, [.. new[] { (0, 1), (1, 2), (2, 3), (3, 4), (4, 3), (3, 2), (2, 1), (1, 0) }.Select((k, i) => new Phase(i % 2 == 0 ? 0.8 : 1.2, k.Item1, k.Item2, i < 4 ? MoveWord.Step : MoveWord.Back))], Muscle.Glute, FloorLine),
        ExerciseId.ToeReach => new(ToeReach, Crunches, Muscle.Core, Mat),
        ExerciseId.BallLegCurl => new(BallLegCurl, [new(1.5, 0, 1, MoveWord.Forward), new(0.5, 1, 1, MoveWord.Forward), new(2.2, 1, 0, MoveWord.Back), new(0.3, 0, 0, MoveWord.Back)], Muscle.Thigh | Muscle.Glute, Mat),
        ExerciseId.BallCrunch => new(BallCrunch, Crunches, Muscle.Core, FloorLine),
        ExerciseId.WeightedBridge => new(WeightedBridge, RaiseAndLower, Muscle.Glute, Mat),
        ExerciseId.WeightedHeelRaise => new(WeightedHeelRaise, RaiseAndLower, Muscle.Calf, FloorLine + Box(143, -24, 5, Floor + 26)),
        ExerciseId.WeightedTwist => new(WeightedTwist, SideToSide(1.7, 0.4), Muscle.Core, Mat),
        ExerciseId.WeightedCrunch => new(WeightedCrunch, Crunches, Muscle.Core, Mat),
        ExerciseId.BandBridge => new(BandBridge, RaiseAndLower, Muscle.Glute, Mat),
        ExerciseId.BandSquat => new(BandSquatSide, LowerAndRise, Muscle.Thigh | Muscle.Glute, FloorLine),
        ExerciseId.BallBridge => new(BallBridge, RaiseAndLower, Muscle.Thigh | Muscle.Glute, Mat),
        ExerciseId.BallPlank => new(BallPlank, Hold, Muscle.Core, Mat),
        ExerciseId.WallPushUp => new(WallPushUp, [new(1.8, 0, 1, MoveWord.Forward), new(0.4, 1, 1), new(1.2, 1, 0, MoveWord.Back), new(0.4, 0, 0)], Muscle.Chest | Muscle.Arm, FloorLine + Box(143, -24, 5, Floor + 26)),
        ExerciseId.KneePushUp => new(KneePushUp, LowerAndRise, Muscle.Chest | Muscle.Arm, Mat),
        ExerciseId.PushUp => new(FullPushUp, LowerAndRise, Muscle.Chest | Muscle.Arm, Mat),
        ExerciseId.ShoulderTap => new(ShoulderTap, SideBySide(0.8, MoveWord.Up, 0.3, 0.8, MoveWord.DownSlowly), Muscle.Core | Muscle.Arm, Mat),
        ExerciseId.PronePull => new(PronePull, [new(1.2, 0, 1, MoveWord.Back), new(0.6, 1, 1, MoveWord.Back), new(2, 1, 0, MoveWord.Forward), new(0.4, 0, 0)], Muscle.Chest, Mat),
        ExerciseId.PikePushUp => new(PikePushUp, LowerAndRise, Muscle.Arm, Mat),
        ExerciseId.BandPullApart => new(BandPullApart, [new(1.2, 0, 1, MoveWord.Open), new(0.6, 1, 1, MoveWord.Open), new(2, 1, 0, MoveWord.Back), new(0.4, 0, 0)], Muscle.Chest, FloorLine),
        ExerciseId.BandRow => new(BandRow, [new(1.2, 0, 1, MoveWord.Back), new(0.6, 1, 1, MoveWord.Back), new(2, 1, 0, MoveWord.Forward), new(0.4, 0, 0)], Muscle.Chest | Muscle.Arm, Mat),
        ExerciseId.BandPress => new(BandPress, [new(1.3, 0, 1, MoveWord.Up), new(0.5, 1, 1, MoveWord.Up), new(2.2, 1, 0, MoveWord.DownSlowly), new(0.4, 0, 0)], Muscle.Arm, FloorLine),
        ExerciseId.BandCurl => new(BandCurl, [new(1.3, 0, 1, MoveWord.Up), new(0.5, 1, 1, MoveWord.Up), new(2.2, 1, 0, MoveWord.DownSlowly), new(0.4, 0, 0)], Muscle.Arm, FloorLine),
        ExerciseId.DumbbellRow => new(DumbbellRow, [new(1.3, 0, 1, MoveWord.Up), new(0.5, 1, 1, MoveWord.Up), new(2.2, 1, 0, MoveWord.DownSlowly), new(0.4, 0, 0)], Muscle.Chest | Muscle.Arm, FloorLine + Box(130, 101, 38, 5) + Box(132, 104, 4, 37) + Box(162, 62, 5, 79)),
        ExerciseId.DumbbellPress => new(DumbbellPress, [new(1.3, 0, 1, MoveWord.Up), new(0.5, 1, 1, MoveWord.Up), new(2.2, 1, 0, MoveWord.DownSlowly), new(0.4, 0, 0)], Muscle.Arm, FloorLine),
        ExerciseId.DumbbellCurl => new(DumbbellCurl, [new(1.3, 0, 1, MoveWord.Up), new(0.5, 1, 1, MoveWord.Up), new(2.2, 1, 0, MoveWord.DownSlowly), new(0.4, 0, 0)], Muscle.Arm, FloorLine),
        ExerciseId.FloorPress => new(FloorPress, [new(1.3, 0, 1, MoveWord.Up), new(0.5, 1, 1, MoveWord.Up), new(2.2, 1, 0, MoveWord.DownSlowly), new(0.4, 0, 0)], Muscle.Chest | Muscle.Arm, Mat),
        ExerciseId.SingleLegStand => new(t => OneLegStand(t, 0), Hold, Muscle.Calf | Muscle.Glute, FloorLine),
        ExerciseId.DiscBalance => new(t => OneLegStand(t, DiscHeight), Hold, Muscle.Calf | Muscle.Glute, FloorLine + Disc(105)),
        ExerciseId.DiscSquat => new(t => Raised(Squat(0.75 * t), DiscHeight), LowerAndRise, Muscle.Thigh | Muscle.Glute, FloorLine + Disc(102)),
        ExerciseId.DiscBridge => new(DiscBridge, RaiseAndLower, Muscle.Glute, Mat + Disc(129)),
        ExerciseId.DiscPlank => new(DiscPlank, Hold, Muscle.Core, Mat + Disc(148)),
        ExerciseId.ChairBridge => new(ChairBridge, RaiseAndLower, Muscle.Thigh | Muscle.Glute, Mat + ChairAhead),
        ExerciseId.ChairCrunch => new(t => Curled(t, 0, OnChair, OnChair), Crunches, Muscle.Core, Mat + ChairAhead),
        ExerciseId.ChairSingleBridge => new(ChairSingleBridge, RaiseAndLower, Muscle.Thigh | Muscle.Glute, Mat + ChairAhead),
        ExerciseId.SitToStand => new(SitToStand, RaiseAndLower, Muscle.Thigh | Muscle.Glute, FloorLine + ChairBehind),
        ExerciseId.ChairSplitSquat => new(ChairSplitSquat, LowerAndRise, Muscle.Thigh | Muscle.Glute, FloorLine + ChairBehind),
        ExerciseId.StepDown => new(StepDown, LowerAndRise, Muscle.Thigh | Muscle.Glute, FloorLine + Box(62, Floor - StepHeight + 3, 48, StepHeight)),
        ExerciseId.RollCalf => new(t => RollLegs(t, 51), [new(2.6, 0, 1, MoveWord.Forward), new(0.4, 1, 1, MoveWord.Forward), new(2.6, 1, 0, MoveWord.Backward), new(0.4, 0, 0, MoveWord.Backward)], Muscle.Calf, Mat),
        ExerciseId.RollThighBack => new(t => RollLegs(t, 21), [new(2.6, 0, 1, MoveWord.Forward), new(0.4, 1, 1, MoveWord.Forward), new(2.6, 1, 0, MoveWord.Backward), new(0.4, 0, 0, MoveWord.Backward)], Muscle.Thigh, Mat),
        ExerciseId.RollThighFront => new(RollThighFront, [new(2.6, 0, 1, MoveWord.Forward), new(0.4, 1, 1, MoveWord.Forward), new(2.6, 1, 0, MoveWord.Backward), new(0.4, 0, 0, MoveWord.Backward)], Muscle.Thigh, Mat),
        ExerciseId.RollGlute => new(RollGlute, [new(2.6, 0, 1, MoveWord.Forward), new(0.4, 1, 1, MoveWord.Forward), new(2.6, 1, 0, MoveWord.Backward), new(0.4, 0, 0, MoveWord.Backward)], Muscle.Glute, Mat),
        ExerciseId.RollUpperBack => new(RollUpperBack, [new(2.6, 0, 1, MoveWord.Forward), new(0.4, 1, 1, MoveWord.Forward), new(2.6, 1, 0, MoveWord.Backward), new(0.4, 0, 0, MoveWord.Backward)], Muscle.Chest, Mat),
        ExerciseId.BallFoot => new(BallFoot, [new(2.6, 0, 1, MoveWord.Forward), new(0.4, 1, 1, MoveWord.Forward), new(2.6, 1, 0, MoveWord.Backward), new(0.4, 0, 0, MoveWord.Backward)], Muscle.Sole, FloorLine),
        ExerciseId.BallGlute => new(t => BallAtWall(t, 0), [new(2.6, 0, 1, MoveWord.DownSlowly), new(0.4, 1, 1), new(2.6, 1, 0, MoveWord.Up), new(0.4, 0, 0)], Muscle.Glute, FloorLine + Box(BackWall - 5, -24, 5, Floor + 26)),
        ExerciseId.BallUpperBack => new(t => BallAtWall(t, 31), [new(2.6, 0, 1, MoveWord.DownSlowly), new(0.4, 1, 1), new(2.6, 1, 0, MoveWord.Up), new(0.4, 0, 0)], Muscle.Chest, FloorLine + Box(BackWall - 5, -24, 5, Floor + 26)),
        ExerciseId.HamstringStretch => new(HamstringStretch, Hold, Muscle.Thigh, Mat),
        ExerciseId.ChildPose => new(ChildPose, [new(2, 0, 1, MoveWord.Back), new(1, 1, 1, MoveWord.Hold)], Muscle.Core, Mat),
        ExerciseId.RopeBeside => new(RopeBeside, Turns(1), Muscle.Calf, FloorLine),
        ExerciseId.RopeRun => new(t => RopeRun(t, new P(0, 42), 38), Turns(2), Muscle.Calf, FloorLine),
        ExerciseId.RopeFrontBack => new(RopeFrontBack, Turns(2), Muscle.Calf, FloorLine),
        ExerciseId.RopeHighKnees => new(t => RopeRun(t, new P(26, 24), 15), Turns(2), Muscle.Calf | Muscle.Thigh, FloorLine),
        ExerciseId.RopeOneLeg => new(t => WithRope(Hop(InTheTurn(t), onOne: true), t), Turns(1), Muscle.Calf, FloorLine),
        ExerciseId.DeadHang => new(DeadHang, Hold, Muscle.Forearm, BarPost),
        ExerciseId.ScapularPull => new(ScapularPull, Crunches, Muscle.Chest, BarPost),
        ExerciseId.LowBarRow => new(LowBarRow, RaiseAndLower, Muscle.Chest | Muscle.Arm, FloorLine + Box(125, 76, 4, 66)),
        ExerciseId.NegativePullUp => new(NegativePullUp, OnlyDown(1, 0, -1, -2), Muscle.Chest | Muscle.Arm, BarPost + BenchAt(100)),
        ExerciseId.ChinUp => new(t => PullUp(t, isPalmsAway: false), RaiseAndLower, Muscle.Chest | Muscle.Arm, BarPost),
        ExerciseId.PullUp => new(t => PullUp(t, isPalmsAway: true), RaiseAndLower, Muscle.Chest | Muscle.Arm, BarPost),
        ExerciseId.HangingKneeRaise => new(t => OffTheGround(new P(103, 31.5), Lerp(0, -4, t), Bar, Lerp(new P(-14, 52), KneesUp, t), Lerp(50, 10, t)), Crunches, Muscle.Core, BarPost),
        ExerciseId.BarSupport => new(t => OnTheBars(Lerp(0.5, 0, t), Lerp(new P(-8, 48), BentBack, t), 45), Hold, Muscle.Arm, BarsBeside),
        ExerciseId.NegativeDip => new(NegativeDip, OnlyDown(0, 1, 2, 3), Muscle.Chest | Muscle.Arm, BarsBeside),
        ExerciseId.Dip => new(Dip, LowerAndRise, Muscle.Chest | Muscle.Arm, BarsBeside),
        ExerciseId.SupportKneeRaise => new(t => OnTheBars(0, Lerp(LegsDown, KneesUp, t), Lerp(25, 10, t)), Crunches, Muscle.Core, BarsBeside),
        ExerciseId.BenchPushUp => new(BenchPushUp, LowerAndRise, Muscle.Chest | Muscle.Arm, FloorLine + BenchAt(114)),
        ExerciseId.BenchStepUp => new(BenchStepUp, RaiseAndLower, Muscle.Thigh | Muscle.Glute, FloorLine + BenchAt(118)),
        ExerciseId.BirdDog => new(BirdDog, SideBySide(1.6, MoveWord.Reach, 1.4, 1.8, MoveWord.Back), Muscle.Core | Muscle.Glute, Mat),
        _ => throw new ArgumentOutOfRangeException(nameof(exercise), exercise, "There is no drawing of this exercise."),
    };

    // ---- the second view ----

    private const double BesideIt = 145; // how far to the right of the first figure

    /// <summary><paramref name="Between"/> is before the farther leg, and behind the rest.</summary>
    private sealed record View(Func<double, Body> At, Muscle Works, string Behind, string Between = "");

    /// <summary>
    /// A second figure beside the first, only where there is something to see that the side hides: which way the knees go, whether
    /// the pelvis is level, or how wide the grip is. Two figures make each smaller, so the others don't have one.
    /// </summary>
    private static View? Second(ExerciseId exercise) => exercise switch
    {
        ExerciseId.BandSquat => new(BandSquat, Muscle.Thigh | Muscle.FarThigh, ""),
        ExerciseId.DiscSquat => new(t => Raised(SquatFront(0.75 * t), DiscHeight), Muscle.Thigh | Muscle.FarThigh, Line(new P(74 + BesideIt, Floor - 2), new P(126 + BesideIt, Floor - 2), "ex-disc")),
        ExerciseId.SitToStand => new(t => SquatFront(0.9 * (1 - t)), Muscle.Thigh | Muscle.FarThigh, Box(74 + BesideIt, 60, 52, 5) + Box(74 + BesideIt, Seat, 52, 5) + Box(74 + BesideIt, 60, 4, Floor - 57) + Box(122 + BesideIt, 60, 4, Floor - 57)),
        ExerciseId.StepUp => new(t => StepFront(t, StepHeight), Muscle.Thigh, "", StepSeen(StepHeight)),
        ExerciseId.StepDown => new(t => StepFront(1 - t, StepHeight), Muscle.Thigh, StepSeen(StepHeight)),
        ExerciseId.BenchStepUp => new(t => StepFront(t, Floor - 110), Muscle.Thigh, "", BenchSeen),
        ExerciseId.ReverseLunge => new(LungeFront, Muscle.Thigh | Muscle.FarThigh, ""),
        ExerciseId.SingleLegStand => new(t => OneLegFront(t), Muscle.Calf, ""),
        ExerciseId.DiscBalance => new(t => Raised(OneLegFront(t, DiscHeight), DiscHeight), Muscle.Calf, Disc(94 + BesideIt)),
        ExerciseId.ChinUp => new(t => PullUpBehind(t, 13, isPalmsAway: false), Muscle.Chest | Muscle.Arm, BarSeen),
        ExerciseId.PullUp => new(t => PullUpBehind(t, 29, isPalmsAway: true), Muscle.Chest | Muscle.Arm, BarSeen),
        ExerciseId.SeatedTwist => new(SeatedTwistSide, Muscle.Core, ""),
        ExerciseId.WeightedTwist => new(t => SeatedTwistSide(t) is var body ? body with { Weight = [body.HandN + new P(0, -8), body.HandN + new P(0, 8)] } : body, Muscle.Core, ""),
        ExerciseId.RopeBeside => new(RopeBesideFront, Muscle.Calf, ""),
        _ => null,
    };

    private static string StepSeen(double height) => Box(66 + BesideIt, Floor - height + 3, 68, height);

    private static readonly string BenchSeen = Box(62 + BesideIt, 110, 76, 5) + Box(67 + BesideIt, 115, 4, 27) + Box(129 + BesideIt, 115, 4, 27);

    private static readonly string BarSeen = Box(52 + BesideIt, -10, 96, 4) + Box(52 + BesideIt, -10, 4, 152) + Box(144 + BesideIt, -10, 4, 152);

    private static Body SquatFront(double t)
    {
        var body = BandSquat(t) with { Band = null };
        var (hand, handF) = (body.Shoulder + Lerp(new P(-11, 38), new P(1, 3), t), body.ShoulderF!.Value + Lerp(new P(11, 38), new P(-1, 3), t));
        return body with { HandN = hand, HandF = handF, ElbowN = body.Shoulder + Lerp(new P(-10, 19), new P(-3, 8), t), ElbowF = body.ShoulderF!.Value + Lerp(new P(10, 19), new P(3, 8), t) };
    }

    /// <summary>One foot is on the step all the time, and the other one goes up to it.</summary>
    private static Body StepFront(double t, double height)
    {
        var top = 131 - height;
        var hip = new P(Lerp(93, 90, t), Lerp(84, 78 - height, t));
        var (hipF, shoulder) = (hip + new P(20, 0), hip + new P(-4, -Torso));
        var (footN, footF) = (new P(87, top), new P(115, Lerp(131, top, t) - (6 * Math.Sin(Math.PI * t))));
        var bend = Math.Max(0, 53 - (top - hip.Y)) / 53;
        return new Body(hip + new P(10, -61), shoulder, hip, Lerp(hip, footN, 0.5) + new P(-3 - (4 * bend), -9 * bend), Short(footN, new P(-3, 7)),
            Lerp(hipF, footF, 0.5) + new P(3, 0), Short(footF, new P(3, 7)), shoulder + new P(-10, 19), shoulder + new P(-11, 38), shoulder + new P(38, 19), shoulder + new P(39, 38))
            { HipF = hipF, ShoulderF = shoulder + new P(28, 0) };
    }

    /// <summary>The leg that goes back is almost hidden behind its own thigh; the other knee stays over its toes.</summary>
    private static Body LungeFront(double t)
    {
        var down = 30 * Math.Abs(t);
        var (near, far) = Sides(t);
        var (hip, hipF) = (new P(90, 78 + down), new P(110, 78 + down));
        static (P Knee, Foot Foot) Leg(P hip, double side, double down, double back) => (
            back > 0 ? Lerp(new P(hip.X + (4 * side), 104), new P(hip.X + (3 * side), 131), back) : new P(hip.X + (4 * side), 104 + (0.08 * down)),
            Short(new P(hip.X + (6 * side), Lerp(131, 128, back)), new P(4 * side, 7)));
        var ((kneeN, footN), (kneeF, footF)) = (Leg(hip, -1, down, near), Leg(hipF, 1, down, far));
        var shoulder = new P(86, 38 + down);
        return new Body(new P(100, 17 + down), shoulder, hip, kneeN, footN, kneeF, footF, shoulder + new P(-14, 17), hip + new P(-5, -8), shoulder + new P(42, 17), hipF + new P(5, -8))
            { HipF = hipF, ShoulderF = shoulder + new P(28, 0), HasArmsInFront = true };
    }

    private static Body OneLegFront(double t, double height = 0)
    {
        var x = Lerp(0, -4, t);
        var (hip, hipF, shoulder) = (new P(90 + x, 78), new P(110 + x, 78), new P(86 + x, 38));
        return new Body(new P(100 + x, 17), shoulder, hip, new P(90 + (0.6 * x), 104), Short(new P(91 + (0.4 * x), 131), new P(-3, 7)),
            Lerp(new P(112, 104 + (height / 2)), new P(110, 84), t), Short(Lerp(new P(114, 131 + height), new P(108, 108), t), new P(3, 7)),
            shoulder + new P(-14, 17), hip + new P(-5, -8), shoulder + new P(42, 17), hipF + new P(5, -8)) { HipF = hipF, ShoulderF = shoulder + new P(28, 0), HasArmsInFront = true };
    }

    /// <summary>From behind, where the working back is seen. The hands are so far from the middle.</summary>
    private static Body PullUpBehind(double t, double grip, bool isPalmsAway)
    {
        static P Mirror(P p) => new(200 - p.X, p.Y);
        var shoulder = new P(86, Lerp(isPalmsAway ? 28 : 31, 3, t));
        var hand = new P(100 - grip, Bar.Y);
        var elbow = isPalmsAway ? Joint(shoulder, hand, Arm, Fore, 1) : Lerp(shoulder, hand, 0.5) + new P(-3 * t, 16 * t);
        var hip = shoulder + new P(4, Torso);
        var (knee, foot) = (hip + new P(-1, 31), Short(hip + new P(-1, 40), new P(-1, 8)));
        return new Body(new P(100, shoulder.Y - 21), shoulder, hip, knee, foot, Mirror(knee), new(Mirror(foot.Heel), Mirror(foot.Ankle), Mirror(foot.Toe)), elbow, hand, Mirror(elbow), Mirror(hand))
            { HipF = Mirror(hip), ShoulderF = Mirror(shoulder), HasArmsInFront = true };
    }

    private const int StepsPerPhase = 8;

    /// <summary>
    /// What is seen: close to the figure, so that it is large on a phone. Never closer than 150 wide, or a small movement would look like a big one.
    /// A drawing with a wall, a chair or a bar keeps its whole width.
    /// </summary>
    private static (int Left, int Top, int Width) Frame(List<Body> bodies, string behind)
    {
        var points = bodies.SelectMany(b => new[] { b.Shoulder, b.Hip, b.KneeN, b.KneeF, b.FootN.Toe, b.FootF.Toe, b.FootN.Heel, b.FootF.Heel, b.HandN, b.HandF, b.ElbowN, b.ElbowF }
            .Concat(b.Rope ?? []).Concat(b.Weight ?? []).Concat(b.WeightF ?? []).Concat(b.Band ?? []).SelectMany(p => Around(p, 10))
            .Concat(Around(b.Head, 12)).Concat(b.Ball is { } ball ? Around(ball, 21) : []).Concat(b.Roller is { } roller ? Around(roller, 10) : [])).ToList();
        var top = (int)Math.Floor(points.Min(p => p.Y)) - 3;
        if (behind != Mat && behind != FloorLine)
        {
            return (0, points.Min(p => p.Y) >= 50 ? 46 : -30, 200);
        }
        top = Math.Clamp(top, -30, 74);
        var (least, most) = (points.Min(p => p.X) - 3, points.Max(p => p.X) + 3);
        var width = (int)Math.Clamp(Math.Ceiling(most - least), 150, 200);
        return ((int)Math.Clamp(Math.Round((least + most - width) / 2), 0, 200 - width), top, width);
    }

    private static P[] Around(P p, double r) => [new(p.X - r, p.Y - r), new(p.X + r, p.Y + r)];

    /// <summary>The styles the drawings need.</summary>
    public static string Css
    {
        get
        {
            using var reader = new StreamReader(typeof(Drawing).Assembly.GetManifestResourceStream("drawing.css")!);
            return reader.ReadToEnd();
        }
    }

    /// <summary>
    /// The whole drawing. It holds a still figure too, for a system that wants no movement and for a hold while the clock runs
    /// (the class <c>is-still</c> on an element around it).
    /// </summary>
    public static string Svg(ExerciseId exercise)
    {
        var move = Of(exercise);
        var total = move.Phases.Sum(p => p.Seconds);
        var second = Second(exercise);
        Body SecondAt(double t) => Moved(second!.At(t), new P(BesideIt, 0));
        var times = new List<double> { 0 };
        var moments = new List<double> { move.Phases[0].From };
        var at = 0.0;
        foreach (var phase in move.Phases)
        {
            var steps = phase.From == phase.To ? 1 : StepsPerPhase;
            for (var i = 1; i <= steps; i++)
            {
                var part = i / (double)steps;
                var eased = phase.IsEven ? part : (1 - Math.Cos(Math.PI * part)) / 2;
                times.Add((at + (phase.Seconds * part)) / total);
                moments.Add(Lerp(phase.From, phase.To, eased));
            }
            at += phase.Seconds;
        }
        times[^1] = 1;
        var bodies = moments.Select(move.At).ToList();

        var (left, top, width) = Frame(bodies, move.Behind);
        var s = new StringBuilder();
        s.Append(CultureInfo.InvariantCulture, $"<svg class=\"ex-art\" data-exercise=\"{exercise}\" viewBox=\"{(second is not null ? move.Behind == Mat ? "20 44 280 118" : "20 -30 280 192" : $"{left} {top} {width} {162 - top}")}\" aria-hidden=\"true\">");
        s.Append(move.Behind);
        if (second is not null)
        {
            s.Append(Line(new P(62 + BesideIt, Ground[0].Y), new P(138 + BesideIt, Ground[1].Y), "ex-floor")).Append(second.Behind);
        }
        var clock = $"dur=\"{total.ToString("0.##", CultureInfo.InvariantCulture)}s\" {(move.Phases[^1].Word == MoveWord.Hold ? "repeatCount=\"1\" fill=\"freeze\"" : "repeatCount=\"indefinite\"")}";
        void Figure(IReadOnlyList<Body> seen, string? timing)
        {
            if (HasFullerFigure(exercise))
            {
                DrawFuller(s, seen, move.Works, timing);
            }
            else
            {
                Draw(s, seen, move.Works, timing);
            }
        }
        s.Append("<g class=\"ex-move\">");
        var timing = $"keyTimes=\"{string.Join(';', times.Select(t => t.ToString("0.####", CultureInfo.InvariantCulture)))}\" {clock}";
        Figure(bodies, timing);
        if (second is not null)
        {
            Draw(s, [.. moments.Select(SecondAt)], second.Works, timing, second.Between);
        }
        Words(s, move.Phases, total, clock, second is null ? left + (width / 2) : 160);
        s.Append("</g><g class=\"ex-still\">");
        Figure([move.At(1)], null);
        if (second is not null)
        {
            Draw(s, [SecondAt(1)], second.Works, null, second.Between);
        }
        s.Append("</g></svg>");
        return s.ToString();
    }

    private const string Shirt = "#2f7d95", Trousers = "#5b7690", Skin = "#d9a47e", Shoes = "#c8452f", Works = "#ff8a1f", Rope = "#8d7ab8", BallColour = "#a99bd0", Iron = "#46545c";

    /// <summary>The figure looks the same in the light and the dark theme, so its colours are here.</summary>
    private static string ColourOf(string css) =>
        css.Contains("works", StringComparison.Ordinal) ? Works
        : css is "ex-rope" or "ex-band" ? Rope
        : css is "ex-ball" or "ex-roller" ? BallColour
        : css == "ex-small-ball" ? "#b9c93a"
        : css == "ex-weight" ? Iron
        : css is "ex-torso" or "ex-front" ? Shirt
        : css.Contains("thigh", StringComparison.Ordinal) || css == "ex-pelvis" ? Trousers
        : css.Contains("shoe", StringComparison.Ordinal) ? Shoes : Skin;

    private static void Draw(StringBuilder s, IReadOnlyList<Body> bodies, Muscle works, string? timing, string between = "")
    {
        void Limb(string css, Func<Body, P[]> points)
        {
            var values = bodies.Select(b => string.Join(' ', points(b).Select(p => $"{N(p.X)},{N(p.Y)}"))).ToList();
            s.Append(CultureInfo.InvariantCulture, $"<polyline class=\"{css}\" stroke=\"{ColourOf(css)}\" fill=\"{(css == "ex-front" ? Shirt : "none")}\" points=\"{values[0]}\"");
            s.Append(timing is null ? "/>" : $"><animate attributeName=\"points\" values=\"{string.Join(';', values)}\" {timing}/></polyline>");
        }
        if (bodies[0].Rope is not null)
        {
            Limb("ex-rope", b => b.Rope!);
        }
        if (bodies[0].Ball is not null)
        {
            Limb("ex-ball", b => [b.Ball!.Value, b.Ball!.Value + new P(0.1, 0)]);
        }
        if (bodies[0].Roller is not null)
        {
            Limb("ex-roller", b => [b.Roller!.Value, b.Roller!.Value + new P(0.1, 0)]);
        }
        if (bodies[0].SmallBall is not null)
        {
            Limb("ex-small-ball", b => [b.SmallBall!.Value, b.SmallBall!.Value + new P(0.1, 0)]);
        }
        if (!bodies[0].HasArmsInFront)
        {
            Limb("ex-far ex-arm", b => [b.ShoulderF ?? b.Shoulder, b.ElbowF, b.HandF]);
        }
        // From the front no leg is behind the other: both have the same colours, and both thighs are before the body.
        var isFront = bodies[0].HipF is not null && bodies[0].HasArmsInFront;
        var far = isFront ? "" : "ex-far ";
        Limb(far + "ex-shin", b => [b.KneeF, b.FootF.Ankle]);
        if (!isFront)
        {
            Limb("ex-far ex-thigh", b => [b.HipF ?? b.Hip, b.KneeF]);
            if (bodies[0].IsTurned && works.HasFlag(Muscle.FarThigh))
            {
                Limb("ex-far ex-works", b => [Lerp(b.HipF!.Value, b.KneeF, 0.25), Lerp(b.HipF!.Value, b.KneeF, 0.8)]);
            }
        }
        Limb(far + "ex-shoe", b => [b.FootF.Heel, b.FootF.Toe]);
        s.Append(between);
        if (bodies[0].HipF is not null)
        {
            Limb("ex-front", b => [b.Shoulder, b.ShoulderF!.Value, b.HipF!.Value, b.Hip, b.Shoulder]);
            Limb("ex-pelvis", b => [b.Hip, b.HipF!.Value]);
        }
        else
        {
            Limb("ex-torso", b => b.Back());
        }
        Limb("ex-shin", b => [b.KneeN, b.FootN.Ankle]);
        if (isFront)
        {
            Limb("ex-thigh", b => [b.HipF!.Value, b.KneeF]);
        }
        Limb("ex-thigh", b => [b.Hip, b.KneeN]);
        Limb("ex-shoe", b => [b.FootN.Heel, b.FootN.Toe]);
        if (works.HasFlag(Muscle.Calf))
        {
            Limb("ex-works", b => [Lerp(b.KneeN, b.FootN.Ankle, 0.15), Lerp(b.KneeN, b.FootN.Ankle, 0.6)]);
        }
        if (works.HasFlag(Muscle.Sole))
        {
            Limb("ex-works", b => [b.FootN.Heel + new P(2, 2), b.FootN.Toe + new P(-1, 2)]);
        }
        if (works.HasFlag(Muscle.Thigh))
        {
            Limb("ex-works", b => [Lerp(b.Hip, b.KneeN, 0.25), Lerp(b.Hip, b.KneeN, 0.8)]);
        }
        if (works.HasFlag(Muscle.Glute))
        {
            Limb("ex-works ex-glute", b => [b.Hip, b.Hip + new P(0.1, 0)]);
            if (isFront)
            {
                Limb("ex-works ex-glute", b => [b.HipF!.Value, b.HipF!.Value + new P(0.1, 0)]);
            }
        }
        if (works.HasFlag(Muscle.Core))
        {
            Limb("ex-works", b => b.HipF is { } hipF ? [Lerp(b.Shoulder, b.ShoulderF!.Value, 0.5) + new P(0, 14), Lerp(b.Hip, hipF, 0.5) + new P(0, -6)] : b.Back() is { Length: > 2 } back ? back[2..6] : [Lerp(b.Shoulder, b.Hip, 0.35), Lerp(b.Shoulder, b.Hip, 0.85)]);
        }
        if (works.HasFlag(Muscle.FarThigh) && !bodies[0].IsTurned)
        {
            Limb("ex-works", b => [Lerp(b.HipF ?? b.Hip, b.KneeF, b.HipF is null ? 0.05 : 0.25), Lerp(b.HipF ?? b.Hip, b.KneeF, b.HipF is null ? 0.7 : 0.8)]);
        }
        if (bodies[0].Band is not null)
        {
            Limb("ex-band", b => b.Band!);
        }
        if (bodies[0].Weight is not null)
        {
            Limb("ex-weight", b => b.Weight!);
        }
        if (bodies[0].WeightF is not null)
        {
            Limb("ex-weight", b => b.WeightF!);
        }
        if (works.HasFlag(Muscle.Chest))
        {
            Limb("ex-works", b => b.ShoulderF is { } shoulderF ? [b.Shoulder + new P(3, 6), shoulderF + new P(-3, 6)] : [Lerp(b.Shoulder, b.Hip, 0.02), Lerp(b.Shoulder, b.Hip, 0.42)]);
        }
        if (bodies[0].HasArmsInFront)
        {
            Limb("ex-arm", b => [b.ShoulderF!.Value, b.ElbowF, b.HandF]);
        }
        Limb("ex-arm", b => [b.Shoulder, b.ElbowN, b.HandN]);
        if (works.HasFlag(Muscle.Arm))
        {
            if (bodies[0].ShoulderF is not null)
            {
                Limb("ex-works", b => [Lerp(b.ShoulderF!.Value, b.ElbowF, 0.2), Lerp(b.ShoulderF!.Value, b.ElbowF, 0.85)]);
            }
            Limb("ex-works", b => [Lerp(b.Shoulder, b.ElbowN, 0.2), Lerp(b.Shoulder, b.ElbowN, 0.85)]);
        }
        if (works.HasFlag(Muscle.Forearm))
        {
            Limb("ex-works", b => [Lerp(b.ElbowN, b.HandN, 0.1), Lerp(b.ElbowN, b.HandN, 0.7)]);
        }
        Limb("ex-head", b => [b.Head, b.Head + new P(0.1, 0)]);
    }

    private static void Words(StringBuilder s, Phase[] phases, double total, string clock, int middle)
    {
        foreach (var w in phases.Select(p => p.Word).OfType<MoveWord>().Distinct())
        {
            var at = 0.0;
            var times = new List<string>();
            var values = new List<string>();
            foreach (var phase in phases)
            {
                times.Add((at / total).ToString("0.####", CultureInfo.InvariantCulture));
                values.Add(phase.Word == w ? "1" : "0");
                at += phase.Seconds;
            }
            s.Append(CultureInfo.InvariantCulture, $"<text class=\"ex-word\" data-word=\"{w}\" x=\"{middle}\" y=\"158\" opacity=\"{values[0]}\"><animate attributeName=\"opacity\" calcMode=\"discrete\" values=\"{string.Join(';', values)}\" keyTimes=\"{string.Join(';', times)}\" {clock}/></text>");
        }
    }

    private static string N(double value) => value.ToString("0.#", CultureInfo.InvariantCulture);
}
