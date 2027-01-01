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
    Side,
    KneesHigh,
    HeelsUp,
    Close,
    Cross,
    ChangeLegs,
    Turn,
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

    private readonly record struct Foot(P Heel, P Ankle, P Toe)
    {
        /// <summary>Where the toes begin to bend; when it isn't given, the foot is straight.</summary>
        public P? Bend { get; init; }
        public P Ball => Bend ?? Lerp(Heel, Toe, FootToBall / 19);
    }

    /// <summary>From the heel to the ball of the foot; the toes are the rest of the 19.</summary>
    private const double FootToBall = 14.5;

    private sealed record Body(P Head, P Shoulder, P Hip, P KneeN, Foot FootN, P KneeF, Foot FootF, P ElbowN, P HandN, P ElbowF, P HandF)
    {
        /// <summary>The other hip and shoulder, when the figure is seen from the front.</summary>
        public P? HipF { get; init; }
        public P? ShoulderF { get; init; }
        /// <summary>How far the middle of the back is above the straight line; below it when negative.</summary>
        public double? Arch { get; init; }
        /// <summary>The trunk as a solid, when the figure is seen from above: its outline is worked out from it.</summary>
        public Solid? Solid { get; init; }
        /// <summary>A back that bends: from the shoulder to the hip.</summary>
        public P[]? Spine { get; init; }
        /// <summary>From the hands to its furthest point.</summary>
        public P[]? Rope { get; init; }
        /// <summary>The middle of an exercise ball.</summary>
        public P? Ball { get; init; }
        /// <summary>The middle of a foam roller, seen from its end.</summary>
        public P? Roller { get; init; }
        public P? SmallBall { get; init; }
        /// <summary>The middle of an ab wheel, which is between the hands.</summary>
        public P? Wheel { get; init; }
        public P[]? Weight { get; init; }
        public P[]? WeightF { get; init; }
        public P[]? Band { get; init; }
        /// <summary>A spin board under the foot, from end to end.</summary>
        public P[]? Board { get; init; }
        /// <summary>A backpack, from its handle to its bottom.</summary>
        public P[]? Bag { get; init; }
        /// <summary>Held between two open hands, and not by its handle.</summary>
        public bool IsBagInPalms { get; init; }
        /// <summary>Seen from the front, both arms are before the body.</summary>
        public bool HasArmsInFront { get; init; }

        /// <summary>Seen half from the side: the farther side is behind the body, though its hip and shoulder are seen.</summary>
        public bool IsTurned { get; init; }
        /// <summary>On a step, a chair or a disc, which has a shadow of its own.</summary>
        public bool IsOnProp { get; init; }

        /// <summary>Where the fingers point, when a hand leans on a wall, a bench or a chair. On the floor it is worked out.</summary>
        public P? Palm { get; init; }
        public P? PalmF { get; init; }

        /// <summary>The hands are under the lower back.</summary>
        public bool IsHandUnder { get; init; }

        /// <summary>The shadow on the floor under a back that is off it.</summary>
        public P[]? Shade { get; init; }

        /// <summary>Seen from the back: no face.</summary>
        public bool IsFromBehind { get; init; }

        public P[] Back() => Spine ?? (Arch is not { } arch ? [Shoulder, Hip]
            : [.. Enumerable.Range(0, 7).Select(i => i / 6.0).Select(k => Lerp(Shoulder, Hip, k) + new P(0, -4 * arch * k * (1 - k)))]);
    }

    /// <summary>The leg that works: the near one, the far one, or both.</summary>
    private enum Legs { Near, Far, Both }

    private readonly record struct Phase(double Seconds, double From, double To, MoveWord? Word = null, bool IsEven = false);

    private sealed record Move(Func<double, Body> At, Phase[] Phases, Legs Legs, string Behind)
    {
        /// <summary>A thing that stands nearer than the figure, only while it moves: the still picture is of the moment 1.</summary>
        public string Before { get; init; } = "";
    }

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

    /// <summary>A foot standing on its toes; the pitch lifts the heel, and the toes stay flat on the floor. In the air (1) they go on straight from the foot.</summary>
    private static Foot OnToe(P toe, double pitch, double air = 0)
    {
        var back = new P(-Math.Cos(Rad(pitch)), -Math.Sin(Rad(pitch)));
        var up = new P(Math.Sin(Rad(pitch)), -Math.Cos(Rad(pitch)));
        const double Toes = 19 - FootToBall;
        var ball = toe - new P(Toes, 0);
        return new Foot(ball + (back * FootToBall), ball + (back * (FootToBall - 5)) + (up * 7), ball + new P(Toes * Math.Cos(Rad(pitch * air)), Toes * Math.Sin(Rad(pitch * air)))) { Bend = ball };
    }

    private static Foot OnAnkle(P ankle, double pitch, double air = 1)
    {
        var zero = OnToe(new P(0, 0), pitch);
        return OnToe(ankle - zero.Ankle, pitch, air);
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

    private static readonly P OnWall = new(0, -1);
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
        return body with { Palm = OnWall, HandN = hand, ElbowN = Joint(body.Shoulder, hand, Arm, Fore, -1) };
    }

    private static Body Hop(double t, double x = 0, bool onOne = false)
    {
        var air = Math.Max(0, (t - 0.45) / 0.55);
        var near = OnToe(new P(112 + x, Floor - (13 * air)), Lerp(10, 48, t), air);
        var hip = new P(102 + x, near.Ankle.Y - Lerp(57, 63.5, t));
        var far = onOne ? OnAnkle(hip + new P(-17, 45), 50) : OnToe(new P(107 + x, Floor - (13 * air)), Lerp(10, 48, t), air);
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
        var body = Moved(Front(new P(72, 46), new P(63, 62)), up);
        var hand = body.HandN;
        var end = new P(48, 50 - (80 * Math.Cos(2 * Math.PI * t)));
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
            return OnAnkle(Lerp(down, hip + lifted, lift), Lerp(14, pitch, lift), lift);
        }
        return WithRope(Side(hip, 4, At(111, up), At(107, 1 - up)), 2 * t);
    }

    /// <summary>The ankle of a leg whose knee is as high as the hip, from the hip.</summary>
    private static readonly P KneeUp = new(27, 25);

    /// <summary>Two steps, from foot to foot, and between them both are in the air.</summary>
    private static Body RunInPlace(double t, P lifted, double pitch)
    {
        var up = InTheTurn(t);
        var hip = new P(102, Floor - 68 - (4 * InTheTurn(2 * t)));
        Foot At(double x, double lift) => OnAnkle(Lerp(OnToe(new P(x, Floor), 14).Ankle, hip + lifted, lift), Lerp(14, pitch, lift), lift);
        return WithArms(Side(hip, 4, At(111, up), At(107, 1 - up)), up);
    }

    /// <summary>One knee and then the other, with one foot always down; or with a small jump on it, so high.</summary>
    private static Body StepsInPlace(double t, double jump)
    {
        var wave = -Math.Cos(2 * Math.PI * t);
        var (near, far) = (Math.Max(0, wave), Math.Max(0, -wave));
        var air = jump * wave * wave;
        var hip = new P(102, Floor - 69 - air);
        Foot At(double x, double lift, double other) => lift > 0
            ? OnAnkle(Lerp(OnToe(new P(x, Floor), 0).Ankle, hip + KneeUp, lift), 12 * lift, lift)
            : OnToe(new P(x, Floor - air), jump * 4 * other * other, jump > 0 ? other : 0);
        return WithArms(Side(hip, 3, At(112, near, far), At(108, far, near)), (1 + wave) / 2);
    }

    /// <summary>The arms of a runner: bent elbows, and each arm goes forward with the other leg. 1 is the near knee up.</summary>
    private static Body WithArms(Body body, double near)
    {
        (P Elbow, P Hand) Arms(double back)
        {
            var ahead = Lerp(32, -48, back);
            var elbow = body.Shoulder + Up(180 - ahead, Arm);
            return (elbow, elbow + Up(180 - ahead - Lerp(100, 82, back), Fore));
        }
        var (n, f) = (Arms(near), Arms(1 - near));
        return body with { ElbowN = n.Elbow, HandN = n.Hand, ElbowF = f.Elbow, HandF = f.Hand };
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

    /// <summary>The squat, worked out in space: the knees go forward and out, over the feet, and the hips go back and down between them. At the bottom the back and the shin lean the same, as seen from the side.</summary>
    private static Body SquatInSpace(double t, bool hasWeight = false, bool hasBand = false)
    {
        var lean = Lerp(2, 30, t);
        var middle = new Space(Lerp(0, -15.5, t), Lerp(70, 35, t), 0);
        var chest = middle + new Space(Torso * Math.Sin(Rad(lean)), Torso * Math.Cos(Rad(lean)), 0);
        (P Hip, P Knee, Foot Foot, P Shoulder, P Elbow, P Hand) Half(int side)
        {
            var hip = middle + new Space(0, 0, 8 * side);
            var ankle = new Space(0, 7, 12 * side);
            var ahead = new Space(Math.Cos(Rad(18)), 0, Math.Sin(Rad(18)) * side); // where the knees point
            var toes = new Space(Math.Cos(Rad(10)), 0, Math.Sin(Rad(10)) * side);
            var shoulder = chest + new Space(0, 0, 14 * side);
            var raised = Rad(Lerp(4, 88, t)); // the arms go up in an arc, almost straight
            var hand = hasWeight || hasBand ? chest + new Space(17, -9, 2 * side) : shoulder + new Space(39.5 * Math.Sin(raised), -39.5 * Math.Cos(raised), 0);
            var elbow = Joint(shoulder, hand, Arm, Fore, hasWeight || hasBand ? new Space(0, -1, 0.5 * side) : new Space(-0.5, -0.5, 0.5 * side));
            return (Seen(hip), Seen(Joint(hip, ankle, Thigh, Shin, ahead)), new Foot(Seen(ankle + (toes * -4.5) + new Space(0, -5, 0)), Seen(ankle), Seen(ankle + (toes * 13.5) + new Space(0, -5, 0))), Seen(shoulder), Seen(elbow), Seen(hand));
        }
        var (near, far) = (Half(1), Half(-1));
        var weight = chest + new Space(19, -9, 0);
        return new Body(Seen(chest + new Space(17 * Math.Sin(Rad(lean * 0.85)), 20, 0)), near.Shoulder, near.Hip, near.Knee, near.Foot, far.Knee, far.Foot, near.Elbow, near.Hand, far.Elbow, far.Hand)
        {
            HipF = far.Hip, ShoulderF = far.Shoulder, IsTurned = true,
            Weight = hasWeight ? [Seen(weight + new Space(0, 8, 0)), Seen(weight + new Space(0, -8, 0))] : null,
            Band = hasBand ? LoopBand(near.Hip, near.Knee, far.Hip, far.Knee) : null,
        };
    }

    /// <summary>A loop band a little above the knees: round the near thigh, and over to the far one.</summary>
    private static P[] LoopBand(P hipN, P kneeN, P hipF, P kneeF)
    {
        static P Up(P hip, P knee) => FrontOf(hip - knee);
        var (near, far) = (Lerp(hipN, kneeN, 0.76), Lerp(hipF, kneeF, 0.76));
        return [near - (Up(hipN, kneeN) * 6), near + (Up(hipN, kneeN) * 5.5), far + (Up(hipF, kneeF) * 5.5)];
    }

    /// <summary>A foot in space, by the ball of it: the pitch lifts the heel, and the toes stay on the floor.</summary>
    private static (Space Ankle, Foot Foot) FootInSpace(Space ball, double toesOut, double pitch, double round = 0)
    {
        P Seen(Space p) => Drawing.Seen(Round(p, round));
        var ahead = new Space(Math.Cos(Rad(toesOut)), 0, Math.Sin(Rad(toesOut)));
        var (cos, sin) = (Math.Cos(Rad(pitch)), Math.Sin(Rad(pitch)));
        var up = new Space(0, 1, 0);
        var heel = ball + (ahead * (-FootToBall * cos)) + (up * (FootToBall * sin));
        var ankle = ball + (ahead * ((-(FootToBall - 5) * cos) + (7 * sin))) + (up * (((FootToBall - 5) * sin) + (7 * cos)));
        return (ankle, new Foot(Seen(heel), Seen(ankle), Seen(ball + (ahead * 4.5) + (up * (pitch < 0 ? 4.5 * -sin : 0)))) { Bend = Seen(ball) });
    }

    /// <summary>
    /// A person in space. The chest may turn over the pelvis (degrees, to the right when positive), and with it the shoulders.
    /// Each side gives its foot, where its knee points, its hand, and where its elbow points. Round turns all of the person, to the right.
    /// </summary>
    private static Body InSpace(Space middle, Space chest, Space head, double turn, Func<int, (Space Ball, double Out, double Pitch, Space Knee)> leg, Func<int, (Space Hand, Space Elbow)> arm, double round = 0)
    {
        P Seen(Space p) => Drawing.Seen(Round(p, round));
        var right = new Space(-Math.Sin(Rad(turn)), 0, Math.Cos(Rad(turn)));
        (P Hip, P Knee, Foot Foot, P Shoulder, P Elbow, P Hand) Half(int side)
        {
            var hip = middle + new Space(0, 0, 8 * side);
            var (ball, toesOut, pitch, kneeWay) = leg(side);
            var (ankle, foot) = FootInSpace(ball, toesOut * side, pitch, round);
            var shoulder = chest + (right * (14 * side));
            var (hand, elbowWay) = arm(side);
            return (Seen(hip), Seen(Joint(hip, ankle, Thigh, Shin, kneeWay)), foot, Seen(shoulder), Seen(Joint(shoulder, hand, Arm, Fore, elbowWay)), Seen(hand));
        }
        var (near, far) = (Half(1), Half(-1));
        return new Body(Seen(head), near.Shoulder, near.Hip, near.Knee, near.Foot, far.Knee, far.Foot, near.Elbow, near.Hand, far.Elbow, far.Hand)
        {
            HipF = far.Hip, ShoulderF = far.Shoulder, IsTurned = true,
        };
    }

    /// <summary>One foot stays, and the other one goes a long step back. From -1 to 1: one side, standing, the other side.</summary>
    private static Body LungeInSpace(double t)
    {
        var (near, far) = Sides(t);
        var down = Math.Abs(t);
        var middle = new Space(Lerp(8, -24, down), Lerp(70, 36, down), 0);
        var chest = middle + new Space(Torso * Math.Sin(Rad(3)), Torso * Math.Cos(Rad(3)), 0);
        return InSpace(middle, chest, chest + new Space(1, 20, 0), 0,
            side =>
            {
                var k = side > 0 ? near : far;
                return (new Space(Lerp(17, -58, k), 2 + (8 * Math.Sin(Math.PI * k)), 9 * side), 4, 52 * k, new Space(1, 0, 0.05 * side));
            },
            side => (middle + new Space(5, 9, 11 * side), new Space(-0.8, 0, side)));
    }

    /// <summary>A box in space, as it is seen: its right side, its front and its top. The numbers are ahead, high and right, from and to.</summary>
    private static string BoxInSpace(double a0, double a1, double h0, double h1, double r0, double r1)
    {
        string Face(string css, params Space[] corners) =>
            $"<path class=\"{css}\" d=\"M{string.Join('L', corners.Select(Seen).Select(p => $"{N(p.X)} {N(p.Y)}"))}Z\"/>";
        return Face("ex-prop", new(a0, h0, r1), new(a1, h0, r1), new(a1, h1, r1), new(a0, h1, r1))
            + Face("ex-prop ex-front", new(a1, h0, r1), new(a1, h0, r0), new(a1, h1, r0), new(a1, h1, r1))
            + Face("ex-prop ex-top", new(a0, h1, r1), new(a1, h1, r1), new(a1, h1, r0), new(a0, h1, r0));
    }

    private static string LegsInSpace(double a0, double a1, double high, double r) =>
        BoxInSpace(a0, a0 + 3, 0, high, -r, 3 - r) + BoxInSpace(a1 - 3, a1, 0, high, -r, 3 - r) + BoxInSpace(a0, a0 + 3, 0, high, r - 3, r) + BoxInSpace(a1 - 3, a1, 0, high, r - 3, r);

    /// <summary>The shadow on the floor under something, by its middle.</summary>
    private static string ShadowInSpace(double ahead, double half)
    {
        var p = Seen(new Space(ahead, 0, 0));
        return $"<ellipse class=\"ex-shadow\" cx=\"{N(p.X)}\" cy=\"{N(p.Y)}\" rx=\"{N(half)}\" ry=\"9\" transform=\"rotate(8 {N(p.X)} {N(p.Y)})\"/>";
    }

    private static string DiscInSpace(double size)
    {
        var (low, high) = (Seen(new Space(5, 0, 0)), Seen(new Space(5, DiscHeight - 1, 0)));
        var flat = size * Math.Sin(Rad(12));
        string Round(string colour, P p) => $"<ellipse fill=\"{colour}\" cx=\"{N(p.X)}\" cy=\"{N(p.Y)}\" rx=\"{N(size)}\" ry=\"{N(flat)}\"/>";
        return ShadowInSpace(5, size + 9) + Round(Dark(BallColour, .85), low) + $"<path fill=\"{Dark(BallColour, .85)}\" d=\"M{N(low.X - size)} {N(low.Y)}L{N(high.X - size)} {N(high.Y)}L{N(high.X + size)} {N(high.Y)}L{N(low.X + size)} {N(low.Y)}Z\"/>" + Round(Light(BallColour, .8), high);
    }

    private static readonly string StepAhead = ShadowInSpace(-8, 52) + BoxInSpace(-17, 33, 0, StepHeight, -20, 20);
    private static readonly string StepUnder = ShadowInSpace(10, 48) + BoxInSpace(-30, 18, 0, StepHeight, -20, 20);
    private static readonly string BenchAhead = ShadowInSpace(-8, 54) + LegsInSpace(-15, 31, GymBenchHeight - 5, 24) + BoxInSpace(-17, 33, GymBenchHeight - 5, GymBenchHeight, -27, 27);
    private static readonly string ChairUnder = ShadowInSpace(-22, 44) + BoxInSpace(-50, -47, 0, 36, -20, -17) + BoxInSpace(-50, -47, 36, 82, -20, 20)
        + LegsInSpace(-50, -12, 31, 20) + BoxInSpace(-50, -12, 31, 36, -20, 20);
    private const double GymBenchHeight = 29;

    private static (Space, Space) HandOnHip(Space middle, int side) => (middle + new Space(5, 9, 11 * side), new Space(-0.8, 0, side));

    private static Space Above(Space middle, double lean) => middle + new Space(Torso * Math.Sin(Rad(lean)), Torso * Math.Cos(Rad(lean)), 0);

    private static Space HeadOver(Space chest, double lean) => chest + new Space(17 * Math.Sin(Rad(lean * 0.6)), 20, 0);

    /// <summary>One foot is on a step of this height, and the other one comes up to it from the floor behind.</summary>
    private static Body StepUpInSpace(double t, double height)
    {
        var lean = Lerp(16, 2, t);
        var middle = new Space(Lerp(-34, 1, t), Lerp(65, 72 + height, t), 0);
        var chest = Above(middle, lean);
        return InSpace(middle, chest, HeadOver(chest, lean), 0,
            side => side > 0 ? (new Space(9.5, 2 + height, 9), 5, 0, new Space(1, 0, 0.08))
                : (new Space(Lerp(-46, 9.5, t), 2 + Lerp(0, height, t) + (14 * Math.Sin(Math.PI * t)), -9), 5, 0, new Space(1, 0, -0.05)),
            side => (chest + new Space(4, -37.5, 17 * side), new Space(-1, 0, 0.4 * side))) with { IsOnProp = true };
    }

    /// <summary>One foot stays on the step, and the heel of the other one goes to the floor in front of it.</summary>
    private static Body StepDownInSpace(double t)
    {
        var lean = Lerp(2, 14, t);
        var middle = new Space(Lerp(2, -1, t), Lerp(72 + StepHeight, 65, t), 0);
        var chest = Above(middle, lean);
        return InSpace(middle, chest, HeadOver(chest, lean), 0,
            side => side > 0 ? (new Space(9.5, 2 + StepHeight, 9), 5, 0, new Space(1, 0, 0.08))
                : (new Space(Lerp(9.5, 36.5, t), Lerp(2 + StepHeight, 6.5, t) + (5 * Math.Sin(Math.PI * t)), -9), 5, Lerp(0, -18, t), new Space(1, 0, -0.05)),
            side => HandOnHip(middle, side)) with { IsOnProp = true };
    }

    private static Body SitToStandInSpace(double t)
    {
        var sit = 1 - t;
        var lean = 2 + (4 * sit) + (30 * Math.Sin(Math.PI * sit));
        var middle = new Space(Lerp(0, -26, sit), Lerp(71.5, 44, sit), 0);
        var chest = Above(middle, lean);
        return InSpace(middle, chest, HeadOver(chest, lean), 0,
            side => (new Space(9.5, 2, 10 * side), 8, 0, new Space(1, 0, 0.18 * side)),
            side => (chest + new Space(Lerp(5, 35, sit), Lerp(-37.5, -12, sit), 14 * side), new Space(-0.5, -0.5, 0.5 * side))) with { IsOnProp = true };
    }

    /// <summary>One foot stays, the other one comes up in front. On a disc all of it is higher.</summary>
    private static Body OneLegInSpace(double t, double height)
    {
        var middle = new Space(1, 72 + height, 0);
        var chest = Above(middle, 2);
        return InSpace(middle, chest, HeadOver(chest, 2), 0,
            side => side > 0 ? (new Space(9.5, 2 + height, 5), 5, 0, new Space(1, 0, 0.05))
                : (new Space(Lerp(9.5, 20, t), 2 + height + Lerp(0, 23, t), -8), 5, Lerp(0, 12, t), new Space(1, 0, -0.05)),
            side => HandOnHip(middle, side)) with { IsOnProp = height > 0 };
    }

    /// <summary>Turned around the line that stands on 0, 0.</summary>
    private static Space Round(Space p, double degrees) =>
        new((p.Ahead * Math.Cos(Rad(degrees))) - (p.Right * Math.Sin(Rad(degrees))), p.High, (p.Ahead * Math.Sin(Rad(degrees))) + (p.Right * Math.Cos(Rad(degrees))));

    /// <summary>
    /// On one leg on a spin board, whose middle is at 0, 0. A flat figure has one side of a face, so it turns only as far as that side is seen,
    /// and an arrow on the floor tells how far the person does.
    /// </summary>
    private static Body OnBoard(double lift, double round, double closed = 0, bool isOnHips = false)
    {
        const double High = 3;
        var middle = new Space(-3, 72 + High, -8);
        var chest = Above(middle, 1);
        return InSpace(middle, chest, HeadOver(chest, 1), 0,
            side => side > 0 ? (new Space(5, 2 + High, 0), 0, 0, new Space(1, 0, 0.05)) : (new Space(Lerp(5, -8, lift), 2 + Lerp(0, 27, lift), -15), 5, Lerp(0, 25, lift), new Space(1, 0, -0.05)),
            side => isOnHips ? HandOnHip(middle, side) : (chest + new Space(Lerp(8, 17, closed), Lerp(-20, -13, closed), Lerp(44, 5, closed) * side), new Space(-0.6, -0.5, 0.6 * side)), round)
            with { IsOnProp = true, Board = [Seen(Round(new Space(-15, 2, 0), round)), Seen(Round(new Space(15, 2, 0), round))] };
    }

    private static Body BoardTurn(double t) => OnBoard(1, Lerp(-50, 40, t), 0.7 * Math.Sin(Math.PI * t));

    /// <summary>On the floor around the board, over so many degrees.</summary>
    private static string TurnArrow(double degrees)
    {
        P At(double angle, double far = 34) => Seen(Round(new Space(far, 0, 0), angle));
        var from = -20.0;
        var points = Enumerable.Range(0, 25).Select(i => At(from + (degrees * i / 24))).ToList();
        string Text(P p) => $"{N(p.X)} {N(p.Y)}";
        var end = from + degrees;
        return ShadowInSpace(0, 24) + $"<path fill=\"none\" stroke=\"{Works}\" stroke-width=\"2\" d=\"M{string.Join('L', points.Select(Text))}M{Text(At(end - 14, 40))}L{Text(At(end))}L{Text(At(end - 14, 28))}\"/>";
    }

    /// <summary>Sitting and leaning back a little: the chest turns to one side and to the other, and the hands go with it.</summary>
    private static Body TwistInSpace(double t, bool hasWeight = false)
    {
        var turn = 46 * t;
        var middle = new Space(-22, 5, 0);
        var chest = middle + new Space(-Torso * Math.Sin(Rad(24)), Torso * Math.Cos(Rad(24)), 0);
        var ahead = new Space(Math.Cos(Rad(turn)), 0, Math.Sin(Rad(turn)));
        var right = new Space(-Math.Sin(Rad(turn)), 0, Math.Cos(Rad(turn)));
        var hands = chest + (ahead * 25) + new Space(0, -8, 0);
        return InSpace(middle, chest, chest + new Space(-3, 20, 0), turn,
            side => (new Space(35, 2, 9 * side), 6, 0, new Space(0.3, 1, 0.12 * side)),
            side => (hands + (right * (1.5 * side)), (right * side) + new Space(0, -0.7, 0)))
            with { Weight = hasWeight ? [Seen(hands + new Space(0, 8, 0)), Seen(hands + new Space(0, -8, 0))] : null };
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
        return new Body(new P(32, 122), shoulder, hip, Lerp(new P(112, 128), new P(107, 99), t), Short(new P(135, 125), new P(8, 3)),
            new P(114, 134), Short(new P(138, 131), new P(8, 3)), new P(62, 135), new P(76, 137), new P(32, 135), new P(21, 128));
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
        var foot = OnToe(new P(35.8, Floor), 80);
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
        Foot Leg(double k) => Short(Lerp(new P(54, 134), new P(22, 98), k), Lerp(new P(-13, 8), new P(-4, 13), k));
        P Hand(double k) => Lerp(new P(125, 138), new P(163, 88), k);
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
        return Side(hip, 7, near, OnToe(new P(70, Floor), 45), hand, hand + new P(0, 3)) with { KneeN = knee, Palm = OnWall, PalmF = OnWall };
    }

    private static Body HipFlexor(double t)
    {
        var knee = new P(72, 132);
        var hip = knee + Up(Lerp(6, 40, t), Thigh);
        var hand = hip + new P(9, -6);
        return Side(hip, 1, OnToe(new P(142, Floor), 0), Short(new P(41, 133), new P(-13, 8)), hand, hand + new P(-4, 0)) with { KneeF = knee };
    }

    /// <summary>On the farther side, for the hand.</summary>
    private static readonly string RailBeside = FloorLine + Box(24, 62, 152, 4) + Box(34, 62, 4, Floor - 62) + Box(162, 62, 4, Floor - 62);

    private static Body LegSwing(double t)
    {
        var hip = new P(98, 69);
        var angle = Lerp(-28, 44, t);
        return Side(hip, 2, OnAnkle(hip + new P(62 * Math.Sin(Rad(angle)), 62 * Math.Cos(Rad(angle))), -angle), OnToe(new P(111, Floor), 0), hip + new P(8, -8), new P(124, 61));
    }

    private static Body CatCow(double t)
    {
        var (shoulder, hip) = (new P(125, 102), new P(85, 102));
        var foot = Short(new P(54, 134), new P(-13, 8));
        var knee = Joint(hip, foot.Ankle, Thigh, Shin, 1);
        return new Body(Lerp(new P(143, 92), new P(142, 115), t), shoulder, hip, knee, foot, knee, foot, new P(124, 120), new P(125, 138), new P(127, 120), new P(129, 138))
            { Arch = Lerp(-8, 11, t) };
    }

    /// <summary>On the knees and forearms.</summary>
    private static Body KneePlank(double t)
    {
        var (shoulder, hip) = (new P(141, 109), new P(104, Lerp(129, 120, t)));
        var (knee, foot) = (new P(75, 133), Short(new P(43.5, 134), new P(-13, 8)));
        return new Body(new P(158, 104), shoulder, hip, knee, foot, knee, foot, new P(141, 134), new P(162, 137), new P(139, 134), new P(159, 137));
    }

    private static Body KneeSidePlank(double t)
    {
        var body = SidePlank(t);
        var hip = new P(100, Lerp(131, 116, t));
        var (knee, foot) = (new P(71, 132), Short(new P(52, 134), new P(-7, 3)));
        return body with { Hip = hip, KneeN = knee, KneeF = knee, FootN = foot, FootF = foot };
    }

    private const double WheelSize = 7.5;

    /// <summary>
    /// On the knees with an ab wheel: from the hips over the knees and the wheel under the shoulders (0) to one straight line, so many degrees over the floor (1).
    /// Aside is how much lower the wheel is seen when it goes to the nearer side.
    /// </summary>
    private static Body OnWheel(double t, double kneeX, double low, double aside = 0)
    {
        var (knee, foot) = (new P(kneeX, 133), Short(new P(kneeX - 31.5, 134), new P(-13, 8)));
        static P Along(double degrees, double length) => new(length * Math.Cos(Rad(degrees)), -length * Math.Sin(Rad(degrees)));
        var back = Lerp(12, low, t);
        var hip = knee + Along(Lerp(95, low, t), Thigh);
        var shoulder = hip + Along(back, Torso);
        var high = Floor - WheelSize + aside - shoulder.Y;
        var hand = shoulder + new P(Math.Sqrt(Math.Max(0, (39.5 * 39.5) - (high * high))), high);
        return new Body(shoulder + Along(back + 3, 17), shoulder, hip, knee, foot, knee, foot, Joint(shoulder, hand, Arm, Fore, -1), hand, Joint(shoulder, hand, Arm, Fore, -1), hand) { Wheel = hand };
    }

    private static Body WheelHold(double t) => OnWheel(t, 66, 31);
    private static Body WheelShort(double t) => OnWheel(t, 62, 24);
    private static Body WheelRollout(double t) => OnWheel(t, 58, 14);
    /// <summary>1 is to the nearer side, and -1 to the other.</summary>
    private static Body WheelDiagonal(double t) => OnWheel(Math.Abs(t), 58, 19, t > 0 ? 3 * t : 4 * t);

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
            return Short(knee + Up(Lerp(90, 132, k), Shin), Lerp(new P(4, -8), new P(9, -2), k));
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
            { Spine = back, HandN = hand, HandF = hand, ElbowN = shoulder + new P(13, Lerp(5, 13, t)), ElbowF = shoulder + new P(12, Lerp(5, 13, t)), IsHandUnder = true };
    }

    /// <summary>On the back, the shoulders off the floor and the hands beside the head. The turn, from -1 to 1, brings the near or the far elbow forward.</summary>
    private static Body Curled(double lift, double turn, Foot near, Foot far)
    {
        var back = CurledBack(Lerp(0, 54, lift));
        var shoulder = back[0];
        var head = shoulder + Up(Lerp(-84, -48, lift), 17);
        var (n, f) = Sides(turn);
        return FingersAtEars(Lying(shoulder, head, near, far) with { Spine = back }, n, f);
    }

    private static readonly Foot Standing = OnToe(new P(140, Floor), 0), StandingFar = OnToe(new P(136, Floor), 0);
    private static readonly Foot InTheAir = Short(LyingHip + new P(32, -32), new P(4, -8));

    private static readonly Foot OnChair = Short(new P(131, Seat - 7), new P(4, -9));

    private static Body KneeTuck(double t)
    {
        var leg = Short(Lerp(LyingHip + new P(50, -9), LyingHip + new P(22, -33), t), Lerp(new P(8, -1), new P(6, -7), t));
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
        var hip = new P(97, 107 - (7 * Math.Sin(Math.PI * Math.Abs(t)))); // the pelvis comes up a little, so that the knee passes over the floor
        var shoulder = new P(136, 99);
        Foot Leg(double k) => OnAnkle(Lerp(new P(37, 128.4), new P(101, 121), k) + new P(0, -22 * Math.Sin(Math.PI * k)), Lerp(80, 55, k), k);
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
        var (knee, foot) = (new P(62, 134), Short(new P(30, 133), new P(-13, 8)));
        return new Body(shoulder + Up(Lerp(86, 66, t), 17), shoulder, hip, knee, foot, knee, foot, Lerp(shoulder, hand, 0.5), hand, Lerp(shoulder, hand, 0.5), hand) { Spine = back };
    }

    /// <summary>On both feet, a hand on the wall.</summary>
    private static Body HeelRaiseBoth(double t)
    {
        var (near, far) = (OnToe(new P(113, Floor), Lerp(0, 42, t)), OnToe(new P(109, Floor), Lerp(0, 42, t)));
        var body = Side(new P(near.Ankle.X + 2, near.Ankle.Y - 63.8), 2, near, far);
        var hand = new P(141, 27);
        return body with { Palm = OnWall, HandN = hand, ElbowN = Joint(body.Shoulder, hand, Arm, Fore, -1) };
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
        var (hip, hipF) = (new P(middle - 8.5, 75), new P(middle + 8.5, 75));
        static P Knee(P hip, P foot) => new(Lerp(hip.X, foot.X, 0.75), Lerp(hip.Y, foot.Y, 0.46));
        var (kneeN, kneeF) = (Knee(hip, footN), Knee(hipF, footF));
        return new Body(new P(middle, 16), new P(middle - 14, 36), hip, kneeN, Short(footN, new P(-3, 7)), kneeF, Short(footF, new P(3, 7)),
            new P(middle - 21, 54), new P(middle - 3, 52), new P(middle + 21, 54), new P(middle + 3, 52))
            { HipF = hipF, ShoulderF = new P(middle + 14, 36), HasArmsInFront = true, Band = [Lerp(hip, kneeN, 0.8) + new P(-6, 0), Lerp(hipF, kneeF, 0.8) + new P(6, 0)] };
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

    private const double FeetWall = 134;
    private static string WallAt(double x) => Mat + Box(x, -24, 5, Floor + 24);

    /// <summary>The whole foot on the wall, with the toes up.</summary>
    private static Foot FlatOnWall(double heel)
    {
        var flat = OnToe(new P(0, 0), 0);
        P Turned(P p) => new P(FeetWall, heel) + new P((p - flat.Heel).Y, -(p - flat.Heel).X);
        return new(Turned(flat.Heel), Turned(flat.Ankle), Turned(flat.Toe));
    }

    private static readonly Foot WallNear = FlatOnWall(104), WallFar = FlatOnWall(101);

    private static Body WallMarch(double t)
    {
        static Foot Leg(Foot wall, double k)
        {
            var lifted = Whole(Short(LyingHip + new P(12, -42), new P(1, -9))); // whole already here, so that the foot keeps its shape on the way
            return new(Lerp(wall.Heel, lifted.Heel, k), Lerp(wall.Ankle, lifted.Ankle, k), Lerp(wall.Toe, lifted.Toe, k));
        }
        var (near, far) = Sides(t);
        return Lying(Leg(WallNear, near), Leg(WallFar, far));
    }

    /// <summary>
    /// How a person who lies with the feet on a wall is seen: from above, from the side of the head, and turned to their right side by so much. In these places ahead is away from the wall.
    /// The legs that go to the sides are seen best from near the head, and shoulders that are off the floor from the side.
    /// </summary>
    private readonly record struct WallView(double Turn, double Down, P Corner, double Mat)
    {
        /// <summary>How far the wall goes on the side of the one who looks: less where it would stand before the person.</summary>
        public double Nearer { get; init; } = 80;

        public P At(Space p)
        {
            var near = (p.Right * Math.Sin(Rad(Turn))) + (p.Ahead * Math.Cos(Rad(Turn)));
            return Corner + new P((p.Right * Math.Cos(Rad(Turn))) - (p.Ahead * Math.Sin(Rad(Turn))), (near * Math.Sin(Rad(Down))) - (p.High * Math.Cos(Rad(Down))));
        }

        /// <summary>The way to the one who looks.</summary>
        public Space Way => new(Math.Cos(Rad(Turn)) * Math.Cos(Rad(Down)), Math.Sin(Rad(Down)), Math.Sin(Rad(Turn)) * Math.Cos(Rad(Down)));

        /// <summary>Only a mat, for one who has no wall.</summary>
        public string MatOnly() => Face("ex-prop ex-top", new(-4, 0, -32), new(-4, 0, 32), new(Mat, 0, 32), new(Mat, 0, -32));

        private string Face(string css, params Space[] corners)
        {
            var view = this;
            return $"<path class=\"{css}\" d=\"M{string.Join('L', corners.Select(view.At).Select(p => $"{N(p.X)} {N(p.Y)}"))}Z\"/>";
        }

        public string Behind()
        {
            return Face("ex-wall", new(0, 0, -80), new(0, 0, Nearer), new(0, 92, Nearer), new(0, 92, -80)) + Face("ex-prop ex-top", new(3, 0, -36), new(3, 0, 36), new(Mat, 0, 36), new(Mat, 0, -36))
                + Line(At(new(0, 0, -80)), At(new(0, 0, Nearer)), "ex-floor");
        }
    }

    private static readonly WallView FromTheHead = new(38, 33, new P(116, 98), 88), FromTheSide = new(58, 36, new P(128, 102), 97), KneesFromTheSide = new(110, 30, new P(146, 122), 118) { Nearer = 34 };
    /// <summary>The same without a wall: on the back with the head on the left, and on the hands with the head on the right.</summary>
    private static readonly WallView OnTheBack = new(56, 34, new P(146, 98), 118), FromTheFeet = new(122, 32, new P(140, 130), 118), OnTheHands = new(-56, 28, new P(48, 104), 109);
    /// <summary>One who sits and leans back, seen half from the side of the feet.</summary>
    private static readonly WallView Sitting = new(128, 24, new P(140, 130), 106);

    /// <summary>The upper body of one who lies there: the middle of the hips, the chest, the head, the way to the right shoulder and the way to the head.</summary>
    private readonly record struct Trunk(Space Middle, Space Chest, Space Head, Space Across, Space Along)
    {
        /// <summary>The way the chest faces.</summary>
        public Space Front => new(-((Along.High * Across.Right) - (Along.Right * Across.High)), (Along.Ahead * Across.Right) - (Along.Right * Across.Ahead), -((Along.Ahead * Across.High) - (Along.High * Across.Ahead)));
    }

    /// <summary>The back is so long as it is seen from above, and is turned by so many degrees. The shoulders are so high, and the right one is over the left one by the roll.</summary>
    private static Trunk TrunkAtWall(double away, double back, double torso, double lifted, double roll = 0)
    {
        var middle = new Space(away, 8, 0);
        var along = new Space(Math.Cos(Rad(back)), 0, Math.Sin(Rad(back)));
        var across = (new Space(-along.Right, 0, along.Ahead) * Math.Cos(Rad(roll))) + new Space(0, Math.Sin(Rad(roll)), 0);
        var chest = middle + (along * torso) + new Space(0, lifted, 0);
        return new(middle, chest, chest + (along * (25 - (lifted * 0.25))) + new Space(0, 2 + (lifted * 0.5), 0), across, along);
    }

    /// <summary>
    /// The trunk of a person as a solid: sections of the size of the pelvis, the waist, the ribs and the base of the neck, along a back that curls and turns little by little.
    /// The lower back stays on the floor when the shoulders come up. What is drawn is its outline as it is seen, and places on its skin.
    /// </summary>
    private sealed class Solid(WallView view, Trunk trunk, int nearer, bool isUpright = false)
    {
        /// <summary>From the joints of the hips (0) up to those of the shoulders (1): half the width and half the depth.</summary>
        private static readonly (double Up, double Wide, double Deep)[] Sections =
            [(-.14, 9, 6.5), (0, 13.2, 8.5), (.2, 12.4, 8), (.42, 11.2, 7.6), (.66, 12.6, 9.2), (.85, 13, 9), (1, 10.5, 7), (1.1, 6.5, 5)];

        private static double Dot(Space a, Space b) => (a.Ahead * b.Ahead) + (a.High * b.High) + (a.Right * b.Right);

        private (Space Middle, Space Side, Space Front, double Seen) At(double up)
        {
            var next = Array.FindIndex(Sections, 1, s => s.Up >= up) is var i && i < 0 ? Sections.Length - 1 : i;
            var (a, b) = (Sections[next - 1], Sections[next]);
            var k = (up - a.Up) / (b.Up - a.Up);
            var (wide, deep) = (a.Wide + ((b.Wide - a.Wide) * k), a.Deep + ((b.Deep - a.Deep) * k));
            var way = trunk.Chest - trunk.Middle;
            var curl = Math.Max(0, up);
            var along = Unit(isUpright ? way : way with { High = way.High * 2 * curl });
            var turned = Math.Min(1, curl) is var c ? c * c * (3 - (2 * c)) : 0; // the ribs turn, and the pelvis stays
            var across = Unit((new Space(0, 0, 1) * (1 - turned)) + (trunk.Across * turned));
            var front = Unit((trunk with { Along = along, Across = across }).Front);
            var middle = isUpright ? trunk.Middle + (way * up) : trunk.Middle + (way with { High = 0 }) * up + new Space(0, way.High * curl * curl, 0);
            var (side, belly) = (across * (nearer * wide), front * deep);
            // The middle of the half that is seen, in degrees from the front of the body to its nearer side.
            return (middle, side, belly, Math.Atan2(Dot(across, view.Way) * nearer / wide, Dot(front, view.Way) / deep) * 180 / Math.PI);
        }

        private static Space Unit(Space p) => p * (1 / p.Length);

        /// <summary>A place on the skin: 0 is the middle of the front, and 90 the nearer side. One that is behind the edge is drawn on the edge.</summary>
        public P Skin(double up, double degrees)
        {
            var (middle, side, front, seen) = At(up);
            var angle = Rad(Math.Clamp(degrees, seen - 90, seen + 90));
            return view.At(middle + (side * Math.Sin(angle)) + (front * Math.Cos(angle)));
        }

        /// <summary>The part between two heights, as it is seen from outside.</summary>
        public List<P> Outline(double from, double to)
        {
            var heights = Enumerable.Range(0, 7).Select(i => from + ((to - from) * i / 6)).ToList();
            return [.. heights.Select(up => Skin(up, 360)), .. heights.AsEnumerable().Reverse().Select(up => Skin(up, -360))];
        }
    }

    /// <summary>Each side gives its leg (the ankle, the way from the hip to the wall that the knee goes, the heel and the toes) and its arm (the hand, and where the elbow points).</summary>
    private static Body AtWall(WallView view, Trunk trunk, Func<int, Space, (Space Ankle, Space Knee, Space Heel, Space Toe)> leg, Func<int, (Space Hand, Space Elbow)> arm, double shoulders = 12.5)
    {
        (P Hip, P Knee, Foot Foot, P Shoulder, P Elbow, P Hand) Half(int side)
        {
            var hip = trunk.Middle + new Space(0, 0, 7 * side);
            var (ankle, knee, heel, toe) = leg(side, hip);
            var shoulder = trunk.Chest + (trunk.Across * (shoulders * side));
            var (hand, elbow) = arm(side);
            return (view.At(hip), view.At(Joint(hip, ankle, Thigh, Shin, knee)), new Foot(view.At(heel), view.At(ankle), view.At(toe)),
                view.At(shoulder), view.At(Joint(shoulder, hand, Arm, Fore, elbow)), view.At(hand));
        }
        static Space OnFloor(Space p) => p with { High = 0 };
        var nearer = Math.Sign(view.Turn);
        var (near, far) = (Half(nearer), Half(-nearer));
        return new Body(view.At(trunk.Head), near.Shoulder, near.Hip, near.Knee, near.Foot, far.Knee, far.Foot, near.Elbow, near.Hand, far.Elbow, far.Hand)
        {
            HipF = far.Hip, ShoulderF = far.Shoulder, IsTurned = true, IsOnProp = true, Solid = new Solid(view, trunk, nearer),
            Shade = [view.At(OnFloor(trunk.Middle + (trunk.Along * 24))), view.At(OnFloor(trunk.Head))],
        };
    }

    /// <summary>The leg straight up the wall, turned to the side by so many degrees. The feet are relaxed, half way between the ceiling and the head.</summary>
    private static (Space, Space, Space, Space) UpTheWall(double legs, int side, Space hip)
    {
        var up = new Space(-0.11, Math.Cos(Rad(legs)), Math.Sin(Rad(legs)));
        var toes = new Space(0.93, 0.36 * up.High, 0.36 * up.Right);
        var ankle = hip + (up * (Thigh + Shin - 2)) + new Space(0, 0, -1.5 * side);
        var heel = ankle + (up * 6) + (toes * -5);
        return (ankle, new Space(1, 0, 0), heel, heel + (toes * 19));
    }

    /// <summary>The foot flat on the wall, and the knee and the hip bent like on a chair.</summary>
    private static (Space, Space, Space, Space) FlatOnTheWall(Space hip)
    {
        var ankle = new Space(7, hip.High + Thigh, hip.Right);
        return (ankle, new Space(1, 1, 0), new Space(1, ankle.High - 5, hip.Right), new Space(1, ankle.High + 14, hip.Right));
    }

    /// <summary>1 is with the legs on the nearer side, -1 on the other.</summary>
    private static Body WallSway(double t) =>
        AtWall(FromTheHead, TrunkAtWall(11, 0, 39, -2), (side, hip) => UpTheWall(32 * t, side, hip), side => (new Space(53, 3, 52 * side), new Space(1, 0, 0))) with { Shade = null }; // the back stays on the floor

    /// <summary>The shoulders stay up. The hand of the side that bends goes along the thigh, and the other one comes back.</summary>
    private static Body WallSideReach(double t) =>
        AtWall(FromTheSide, TrunkAtWall(11, 27 * t, 36, 15), (side, hip) => UpTheWall(0, side, hip), side => (new Space(15 - (6 * t * side), 19 + (14 * t * side), 16 * side), new Space(0, -0.3, side)));

    /// <summary>From the floor one shoulder comes up, towards the knee of the other side.</summary>
    private static Body WallTwist(double t)
    {
        var up = Math.Abs(t);
        var trunk = TrunkAtWall(37, -9 * t, Lerp(39, 37, up), Lerp(-2, 10, up), 22 * t);
        return AtWall(KneesFromTheSide, trunk, (_, hip) => FlatOnTheWall(hip), side =>
            AtTheEar(trunk, side));
    }

    /// <summary>The hands beside the head and the elbows open. They stay so, and turn only together with the chest.</summary>
    private static (Space, Space) AtTheEar(Trunk trunk, int side) =>
        (trunk.Head + (trunk.Across * (9 * side)) + (trunk.Along * -3), (trunk.Across * side) + (trunk.Front * 0.45));

    /// <summary>The foot flat on the floor, for one who lies on the back.</summary>
    private static (Space, Space, Space, Space) FlatOnTheFloor(Space hip, double away)
    {
        var ankle = new Space(hip.Ahead - away, 8, hip.Right * 1.2);
        return (ankle, new Space(0, 1, 0), new Space(ankle.Ahead + 5, 1, ankle.Right), new Space(ankle.Ahead - 14, 1, ankle.Right));
    }

    /// <summary>As on the wall, with the feet on the floor.</summary>
    private static Body ObliqueCrunch(double t)
    {
        var up = Math.Abs(t);
        var trunk = TrunkAtWall(58, -9 * t, Lerp(39, 37, up), Lerp(-2, 10, up), 22 * t);
        return AtWall(FromTheFeet, trunk, (_, hip) => FlatOnTheFloor(hip, 44), side => AtTheEar(trunk, side));
    }

    /// <summary>The shoulders stay a little up, and the body bends to the side of the hand that goes to its heel.</summary>
    private static Body HeelReach(double t)
    {
        var trunk = TrunkAtWall(54, 14 * t, 36, 12);
        return AtWall(OnTheBack, trunk, (_, hip) => FlatOnTheFloor(hip, 33), side =>
        {
            // Both arms stay straight beside the body: one goes to its heel, and the other is drawn back along the thigh.
            var shoulder = trunk.Chest + (trunk.Across * (12.5 * side));
            var way = new Space(46 - (8 * t * side), 9, 18 * side) - shoulder;
            return (shoulder + (way * ((Arm + Fore - 0.5) / way.Length)), new Space(0, 0.3, side));
        });
    }

    /// <summary>1 is with the right leg stretched and the right shoulder up, towards the knee of the other side.</summary>
    private static Body Bicycle(double t)
    {
        var trunk = TrunkAtWall(66, -8 * t, 37, 9, 20 * t);
        static (Space, Space, Space, Space) Leg(Space hip, double out_)
        {
            var ankle = hip + new Space(Lerp(-22, -60, out_), Lerp(33, 18, out_), 0);
            var toes = new Space(Lerp(-0.25, -0.5, out_), Lerp(0.97, 0.87, out_), 0);
            var heel = ankle + new Space(-5, 0, 0) + (toes * -5);
            return (ankle, new Space(1, 1, 0), heel, heel + (toes * 19));
        }
        return AtWall(FromTheFeet, trunk, (side, hip) => Leg(hip, (1 + (t * side)) / 2), side => AtTheEar(trunk, side));
    }

    /// <summary>Sits and leans back by so many degrees, with a straight back. Without arms of its own the hands are on the floor behind.</summary>
    private static Body Sits(double lean, Func<int, Space, (Space, Space, Space, Space)> leg, Func<int, (Space, Space)>? arm = null)
    {
        var middle = new Space(64, 8, 0);
        var along = new Space(Math.Sin(Rad(lean)), Math.Cos(Rad(lean)), 0);
        var chest = middle + (along * 39);
        var trunk = new Trunk(middle, chest, chest + new Space(5, 21, 0), new Space(0, 0, 1), along);
        return AtWall(Sitting, trunk, leg, arm ?? (side => (new Space(99, 3, 19 * side), new Space(1, 0, 0.3 * side)))) with { Shade = null, Solid = new Solid(Sitting, trunk, 1, isUpright: true) };
    }

    /// <summary>A straight leg, so many degrees over the floor and so many to the right.</summary>
    private static (Space, Space, Space, Space) StraightOut(Space hip, double high, double right, double long_ = Thigh + Shin - 2)
    {
        var way = new Space(-Math.Cos(Rad(high)) * Math.Cos(Rad(right)), Math.Sin(Rad(high)), Math.Cos(Rad(high)) * Math.Sin(Rad(right)));
        return WithFoot(hip + (way * long_), way);
    }

    /// <summary>The foot at the end of a shin that goes this way, with the toes up and a little away.</summary>
    private static (Space, Space, Space, Space) WithFoot(Space ankle, Space way)
    {
        var toes = new Space(-0.5, 0.86, 0.3 * way.Right);
        var heel = ankle + (way * 4) + (toes * -5);
        return (ankle, new Space(0, 1, 0), heel, heel + (toes * 19));
    }

    /// <summary>Where the bottle stands, before the one who sits.</summary>
    private static readonly string Bottle = BottleAt(Sitting.At(new Space(24, 0, 0)));

    /// <summary>The same bottle, before the legs while they are on its farther side: from the middle of one way to the middle of the way back, by the times of the move.</summary>
    private static readonly string BottleBefore = $"<g>{Bottle}<animate attributeName=\"opacity\" calcMode=\"discrete\" dur=\"3.6s\" repeatCount=\"indefinite\" keyTimes=\"0;0.25;0.75\" values=\"0;1;0\"/></g>";

    private static string BottleAt(P foot) => $"<path class=\"ex-bottle\" d=\"M{N(foot.X - 4.5)} {N(foot.Y - 1)}v-9q0-3 2.7-4.5v-2.5h3.6v2.5q2.7 1.5 2.7 4.5v9q-4.5 2.5-9 0z\"/><rect class=\"ex-bottle-top\" x=\"{N(foot.X - 2.3)}\" y=\"{N(foot.Y - 20)}\" width=\"4.6\" height=\"3.4\" rx=\"1\"/>";

    /// <summary>Both legs together from one side of the bottle to the other: 1 is on the nearer side.</summary>
    private static Body SitLegsOver(double t) => Sits(37, (side, hip) => StraightOut(hip, 2 + (27 * (1 - (t * t))), (30 * t) - (3 * side)));

    /// <summary>Together over the bottle, and then open.</summary>
    private static Body SitOpenClose(double t) => Sits(37, (side, hip) => StraightOut(hip, Lerp(29, 6, t), Lerp(-3, 30, t) * side));

    /// <summary>From straight legs over the floor to the knees near the chest.</summary>
    private static Body SitKneesIn(double t) => Sits(37, (side, hip) =>
    {
        var ankle = hip + (new Space(-60, 11, -3 * side) * (1 - t)) + (new Space(-25, 11, -2 * side) * t);
        return WithFoot(ankle, new Space(-0.98, 0.18, 0));
    });

    /// <summary>One turn of both legs in the air.</summary>
    private static Body SitCircles(double t) => Sits(37, (side, hip) => StraightOut(hip, 23 + (14 * Math.Cos(2 * Math.PI * t)), (22 * Math.Sin(2 * Math.PI * t)) - (3 * side)));

    /// <summary>From the feet on the floor to a balance on the buttocks, with the shins level and the arms ahead.</summary>
    private static Body Boat(double t) => Sits(Lerp(22, 33, t), (side, hip) => WithFoot(hip + (new Space(-37, -3, 0) * (1 - t)) + (new Space(-51, 26, 0) * t), new Space(-0.95, Lerp(-0.3, 0, t), 0)),
        side => (new Space(Lerp(44, 49, t), Lerp(31, 35, t), 17 * side), new Space(0, -1, 0.5 * side)));

    /// <summary>On hands and knees: the nearer arm goes from under the body, round to the side, and up to the ceiling, and the chest turns with it.</summary>
    private static Body BackRotation(double t)
    {
        var turn = Lerp(-14, 42, t);
        var chest = new Space(82, Lerp(38, 42, t), 0);
        var across = new Space(0, -Math.Sin(Rad(turn)), Math.Cos(Rad(turn))); // the nearer side is the left one here
        var head = chest + new Space(17, Lerp(-3, 4, t), Lerp(2, -5, t));
        var way = Rad(Lerp(-128, 82, t));
        return AtWall(OnTheHands, new Trunk(new Space(42, 37, 0), chest, head, across, new Space(1, 0, 0)), (side, hip) =>
        {
            var ankle = new Space(12, 6, hip.Right);
            return (ankle, new Space(1, -1, 0), ankle + new Space(-5, 5, 0), ankle + new Space(-22, -3, 0));
        }, side => side > 0
            ? (new Space(84, 3, 15), new Space(-0.4, 0, 1))
            : (chest + (across * -14) + (new Space(0, Math.Sin(way), -Math.Cos(way)) * (Arm + Fore - 1)), new Space(-1, 0, 0)), shoulders: 14) with { Shade = null, Solid = null };
    }

    /// <summary>The body in one line on the hands and the toes, the feet apart; one hand and then the other goes to the shoulder of the other side.</summary>
    private static Body ShoulderTap(double t)
    {
        var chest = new Space(104, 42, 0);
        return AtWall(OnTheHands, new Trunk(new Space(65, 31, 0), chest, chest + new Space(23, 5, 0), new Space(0, 0, 1), new Space(1, 0, 0)), (side, _) =>
        {
            var ankle = new Space(5, 13, 17 * side);
            return (ankle, new Space(0, -1, 0), ankle + new Space(-7, 2, 0), ankle + new Space(4, -12, 0));
        }, side =>
        {
            var up = Math.Max(0, t * side);
            var hand = Lerp(up, new Space(105, 3, 15 * side), new Space(112, 37, -9 * side)) + (new Space(8, 0, 0) * Math.Sin(Math.PI * up));
            return (hand, new Space(-0.5, -up, side));
        }, shoulders: 14) with { Shade = null, Solid = null };
        static Space Lerp(double k, Space a, Space b) => a + ((b - a) * k);
    }

    /// <summary>On the hands and the toes, the chest so high. Arm is how far each one is ahead, and lift how far each leg is off the floor.</summary>
    private static Body OnHandsAndToes(double high, Func<int, double> arm, Func<int, double> lift, Func<int, double>? knee = null)
    {
        var chest = new Space(104, high, 0);
        var middle = new Space(65, 13 + ((high - 13) * 0.62), 0);
        return AtWall(OnTheHands, new Trunk(middle, chest, chest + new Space(23, 5, 0), new Space(0, 0, 1), new Space(1, 0, 0)), (side, _) =>
        {
            var (up, k) = (16 * lift(side), knee?.Invoke(side) ?? 0); // k: the knee out to the side, beside the elbow
            var back = new Space(5 + (up / 8), 13 + up, 17 * side);
            var ankle = back + ((new Space(56, 15, 30 * side) - back) * k) + new Space(0, 3 * Math.Sin(Math.PI * k), 0);
            return (ankle, new Space(k, (0.6 * k) - 1, 1.4 * k * side), ankle + new Space(-7, 2, 0), ankle + new Space(4, -12, 0));
        }, side =>
        {
            var a = Rad(88 * arm(side));
            return (new Space(104 + ((high - 3.5) * Math.Sin(a)), high - ((high - 3.5) * Math.Cos(a)), 15 * side), new Space(-0.8, -0.3, side));
        }, shoulders: 14) with { Shade = null, Solid = null };
    }

    /// <summary>One arm ahead and the opposite leg up, and then the other two.</summary>
    private static Body PlankReach(double t) => OnHandsAndToes(42, side => Math.Max(0, t * side), side => Math.Max(0, t * -side));

    /// <summary>Down with one knee beside the elbow, and then with the other one.</summary>
    private static Body KneeToElbowPushUp(double t) => OnHandsAndToes(Lerp(42, 25, Math.Abs(t)), _ => 0, _ => 0, side => Math.Max(0, t * side)) with { Palm = new P(1, 0), PalmF = new P(1, 0) };

    /// <summary>0 to 2 is down and up, 2 to 4 one arm and the opposite leg up and back, and 4 to 8 the same with the other two.</summary>
    private static Body PushUpReach(double t)
    {
        var (part, way) = (t % 4, t % 8 < 4 ? 1 : -1);
        var reach = part > 2 ? 1 - Math.Abs(part - 3) : 0;
        P? flat = part < 2 ? new P(1, 0) : null; // both hands are on the floor
        return OnHandsAndToes(part < 2 ? Lerp(42, 24, 1 - Math.Abs(part - 1)) : 42, side => side == way ? reach : 0, side => side == way ? 0 : reach) with { Palm = flat, PalmF = flat };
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
        return FingersAtEars(new Body(head, shoulder, hip, Joint(hip, near.Ankle, Thigh, Shin, 1), near, Joint(hip, far.Ankle, Thigh, Shin, 1), far, head, head, head, head) { Spine = back, Ball = new P(88, Floor - Ball) });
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
        var hand = body.Shoulder + new P(3, 38);
        return body with { Palm = null, PalmF = OnWall, HandF = body.HandN, ElbowF = body.ElbowN, HandN = hand, ElbowN = Joint(body.Shoulder, hand, Arm, Fore, -1), Weight = [hand + new P(-7, 2), hand + new P(7, 2)] };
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
        var (knee, foot) = (new P(80, 133), Short(new P(49, 134), new P(-13, 8)));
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
        var foot = OnToe(new P(35.3, Floor), 80);
        return PushUp(foot.Ankle, 103.5, Lerp(99, 122, t), new P(139, 137), foot, null);
    }

    private static Body KneePushUp(double t)
    {
        var knee = new P(66, 133);
        return PushUp(knee, 72, Lerp(98.5, 121, t), new P(132, 137), Short(new P(34.5, 134), new P(-13, 8)), knee);
    }

    private static Body WallPushUp(double t)
    {
        var foot = OnToe(new P(95, Floor), Lerp(0, 12, t));
        var lean = Lerp(12, 24, t);
        return Side(foot.Ankle + Up(lean, 63.9), lean, foot, foot, new P(141, 36), new P(141, 39)) with { Palm = OnWall, PalmF = OnWall };
    }

    private static Body PikePushUp(double t)
    {
        var foot = OnToe(new P(74, Floor), 25);
        var hip = Lerp(new P(84, 71), new P(94, 77), t); // the body goes forward too, so the head comes down in front of the hands
        var shoulder = hip + Up(Lerp(135, 139, t), Torso);
        var hand = new P(129, 137);
        var elbow = Joint(shoulder, hand, Arm, Fore, -1);
        var knee = Lerp(hip, foot.Ankle, 0.5);
        return new Body(shoulder + Up(Lerp(140, 122, t), 17), shoulder, hip, knee, foot, knee, foot, elbow, hand, elbow, hand);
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
        return new Body(new P(100, 9), new P(86, 29), new P(91.5, 69), new P(87, 100), Short(new P(84, 131), new P(-4, 7)), new P(113, 100), Short(new P(116, 131), new P(4, 7)),
            elbow, hand, Mirror(elbow), Mirror(hand)) { HipF = new P(108.5, 69), ShoulderF = new P(114, 29), HasArmsInFront = true };
    }

    private static Body BandPullApart(double t)
    {
        var body = Front(Lerp(new P(87, 36), new P(67, 32), t), Lerp(new P(91, 40), new P(47, 34), t));
        return body with { Band = [body.HandN, body.HandF] };
    }

    private static Body Press(double t)
    {
        var elbow = new P(86, 29) + Up(Lerp(-140, -14, t), Arm);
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

    /// <summary>Standing from the side, the forearms level and the palms down: only the hands move, and the dumbbells with them.</summary>
    private static Body WristRaise(double t)
    {
        var body = Curl(0);
        var hand = body.ElbowN + new P(Fore, 1);
        var way = Up(Lerp(140, 50, t), 1);
        var weight = hand + (way * 2);
        return body with { HandN = hand, HandF = hand, Palm = way, PalmF = way, Weight = [weight + new P(-7, 0), weight + new P(7, 0)] };
    }

    /// <summary>One arm straight ahead with the palm up; the fingers go down, and the other hand brings them toward the body.</summary>
    private static Body ForearmStretch(double t)
    {
        var (near, far) = (OnToe(new P(114, Floor), 0), OnToe(new P(109, Floor), 0));
        var body = Side(new P(100, 69), 2, near, far);
        var hand = body.Shoulder + new P(38.5, 3);
        var other = Lerp(body.Shoulder + new P(18, 31), hand + new P(-2, 13), t);
        return body with { HandN = hand, ElbowN = Lerp(body.Shoulder, hand, 0.5), Palm = Up(Lerp(90, 185, t), 1), HandF = other, ElbowF = Joint(body.Shoulder, other, Arm, Fore, -1) };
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
        return body with { ElbowN = elbow, HandN = hand, HandF = support, PalmF = new P(1, 0), ElbowF = Joint(body.Shoulder, support, Arm, Fore, -1), Weight = [hand + new P(-7, 2), hand + new P(7, 2)] };
    }

    private static Body FloorPress(double t)
    {
        var elbow = LyingShoulder + Up(Lerp(104, 4, t), Arm);
        var hand = elbow + Up(2, Fore);
        return Lying(Standing, StandingFar) with { ElbowN = elbow, ElbowF = elbow, HandN = hand, HandF = hand, Weight = [hand + new P(-7, -2), hand + new P(7, -2)] };
    }

    private static Body NarrowPushUp(double t)
    {
        var foot = OnToe(new P(35.3, Floor), 80);
        return PushUp(foot.Ankle, 103.5, Lerp(99, 122, t), new P(133, 137), foot, null);
    }

    private static Body FeetUpPushUp(double t)
    {
        var foot = OnToe(new P(60, Seat), 80);
        return PushUp(foot.Ankle, 103.5, Lerp(100, 122, t), new P(158, 137), foot, null);
    }

    /// <summary>From 0 to 1 the near arm goes down to its forearm, to 2 the far one, and to 4 they come back up in the same order.</summary>
    private static Body PlankUpDown(double t)
    {
        var (near, far) = (t <= 2 ? Math.Clamp(t, 0, 1) : 1 - Math.Clamp(t - 2, 0, 1), t <= 2 ? Math.Clamp(t - 1, 0, 1) : 1 - Math.Clamp(t - 3, 0, 1));
        var foot = OnToe(new P(35.3, Floor), 80);
        var body = PushUp(foot.Ankle, 103.5, Lerp(99, 113.5, (near + far) / 2), new P(139, 137), foot, null);
        (P Elbow, P Hand) ArmAt(double down, double behind)
        {
            var lift = new P(0, -5 * Math.Sin(Math.PI * down));
            var hand = Lerp(new P(139 - behind, 137), new P(161 - behind, 137), down) + lift;
            return (Lerp(Joint(body.Shoulder, hand, Arm, Fore, -1), new P(141 - behind, 134), down), hand);
        }
        var (n, f) = (ArmAt(near, 0), ArmAt(far, 3));
        return body with { ElbowN = n.Elbow, HandN = n.Hand, ElbowF = f.Elbow, HandF = f.Hand, Palm = new P(1, 0), PalmF = new P(1, 0) };
    }

    /// <summary>Standing, from the front: the ankles and the arms where they are given, in this order the near side and the other one. The arms are angles from straight up, outwards.</summary>
    private static Body FrontAt(P move, P near, P far, (double Upper, double Fore) arms)
    {
        var elbow = new P(86, 29) + Up(-arms.Upper, Arm);
        var body = Moved(Front(elbow, elbow + Up(-arms.Fore, Fore)), move);
        P Knee(P hip, P ankle, double out_) => Lerp(hip, ankle, 0.5) + new P(out_, 0);
        return body with
        {
            KneeN = Knee(body.Hip, near, -1.5), FootN = Short(near, new P(-4, 7)), KneeF = Knee(body.HipF!.Value, far, 1.5), FootF = Short(far, new P(4, 7)),
        };
    }

    /// <summary>0 is with the feet together, 1 with the feet apart, and between them the body is in the air.</summary>
    private static Body Jack(double t)
    {
        var air = new P(0, -6 * Math.Sin(Math.PI * t));
        var (near, far) = (new P(Lerp(92, 68, t), 131) + air, new P(Lerp(108, 132, t), 131) + air);
        return FrontAt(new P(0, 5 * t) + air, near, far, (Lerp(172, 24, t), Lerp(176, 4, t)));
    }

    /// <summary>1 is a step to the near side, -1 to the other. The foot that steps comes a little off the floor on the way.</summary>
    private static Body StepJack(double t)
    {
        var (near, far) = Sides(t);
        P Foot(double x, double k, int side) => new(x + (side * 30 * k), 131 - (5 * Math.Sin(Math.PI * k)));
        var open = near + far;
        return FrontAt(new P(13 * (far - near), 3 * open), Foot(92, near, -1), Foot(108, far, 1), (Lerp(172, 24, open), Lerp(176, 4, open)));
    }

    /// <summary>0 and 2 are open, 1 is crossed with the near leg in front, and 3 with the other one.</summary>
    private static Body CrossJack(double t)
    {
        var cross = InTheTurn(t / 2);
        var front = t < 2 ? 1 : -1;
        var air = new P(0, -6 * InTheTurn(t));
        var near = Lerp(new P(70, 131), new P(107, 131 + (2.5 * front)), cross) + air;
        var far = Lerp(new P(130, 131), new P(93, 131 - (2.5 * front)), cross) + air;
        var body = FrontAt(new P(0, 5 * (1 - cross)) + air, near, far, (88, 88));
        // the arms fold before the chest
        var (elbow, hand) = (Lerp(body.ElbowN, body.Shoulder + new P(-2, 19), cross), Lerp(body.HandN, body.Shoulder + new P(17, 13 + (3 * front)), cross));
        var (elbowF, handF) = (Lerp(body.ElbowF, body.ShoulderF!.Value + new P(2, 19), cross), Lerp(body.HandF, body.ShoulderF!.Value + new P(-17, 13 - (3 * front)), cross));
        return body with { ElbowN = elbow, HandN = hand, ElbowF = elbowF, HandF = handF };
    }

    /// <summary>From the side: 0 is with the far foot ahead, 1 with the near one, and the arms go the other way.</summary>
    private static Body SplitJack(double t)
    {
        var air = new P(0, -5 * Math.Sin(Math.PI * t));
        Foot At(double k) => OnToe(new P(Lerp(94, 130, k), Floor) + air, Lerp(38, 0, k), Math.Sin(Math.PI * t) * 0.6);
        return WithArms(Side(new P(102, Floor - 66) + air, 5, At(t), At(1 - t)), t);
    }

    /// <summary>1 is the near knee and the far elbow, -1 the others. The thigh comes towards the one who looks, so it is seen short.</summary>
    private static Body StandingCross(double t)
    {
        var (near, far) = Sides(t);
        var body = Moved(Front(new P(0, 0), new P(0, 0)), new P(0, 0));
        var down = new P(4 * (near - far), 7 * (near + far));
        var (shoulder, shoulderF) = (body.Shoulder + down, body.ShoulderF!.Value + down);
        (P Knee, Foot Foot) Leg(P hip, double lift, int out_)
        {
            var knee = hip + Lerp(new P(4.5 * out_, 31), new P(-7 * out_, -2), lift);
            var ankle = Lerp(new P(100 + (16 * out_), 131), hip + new P(-5 * out_, 27), lift);
            return (knee, Short(ankle, Lerp(new P(4 * out_, 7), new P(1.5 * out_, 8), lift)));
        }
        // the hands are before the chin, and the elbow comes down across
        static (P, P) ArmAt(P from, double k, int out_) => (from + Lerp(new P(5 * out_, 18), new P(-13 * out_, 16), k), from + Lerp(new P(-7 * out_, 3), new P(-12 * out_, -3), k));
        var (n, f) = (Leg(body.Hip, near, -1), Leg(body.HipF!.Value, far, 1));
        var ((elbow, hand), (elbowF, handF)) = (ArmAt(shoulder, far, -1), ArmAt(shoulderF, near, 1));
        return body with
        {
            Head = body.Head + (down * 1.15), Shoulder = shoulder, ShoulderF = shoulderF, KneeN = n.Knee, FootN = n.Foot, KneeF = f.Knee, FootF = f.Foot,
            ElbowN = elbow, HandN = hand, ElbowF = elbowF, HandF = handF,
        };
    }

    /// <summary>Where a hand or a foot is in a walk that stays in its place: half of the time on the floor, going back, and half in the air, going ahead.</summary>
    private static P InTheWalk(double t, double stride, double high)
    {
        var at = t - Math.Floor(t);
        return at < 0.5 ? new P(stride * (1 - (4 * at)), 0) : new P(-stride * Math.Cos(Math.PI * ((2 * at) - 1)), -high * Math.Sin(Math.PI * ((2 * at) - 1)));
    }

    /// <summary>On hands and feet with the knees close to the floor. One hand goes together with the opposite foot.</summary>
    private static Body BearCrawl(double t)
    {
        var (hip, shoulder) = (new P(94, 96), new P(133.5, 101));
        Foot Leg(double at) => OnToe(new P(84, Floor) + InTheWalk(at, 6, 5), 62);
        P Hand(double at) => new P(134, 137) + InTheWalk(at, 7, 6);
        var (n, f, hand, handF) = (Leg(t), Leg(t + 0.5), Hand(t + 0.5), Hand(t));
        return new Body(new P(150, 97), shoulder, hip, Joint(hip, n.Ankle, Thigh, Shin, 1), n, Joint(hip, f.Ankle, Thigh, Shin, 1), f,
            Joint(shoulder, hand, Arm, Fore, -1), hand, Joint(shoulder, handF, Arm, Fore, -1), handF);
    }

    /// <summary>Face up on the hands and the feet, with the hips a little above the floor.</summary>
    private static Body CrabWalk(double t)
    {
        var hip = new P(93, 120);
        var shoulder = hip + Up(-62, Torso);
        Foot Leg(double at) => OnAnkle(new P(131, 130.5) + InTheWalk(at, 6, 5), 0, 0);
        P Hand(double at) => new P(54, 137) + InTheWalk(at, 5, 5);
        var (n, f, hand, handF) = (Leg(t), Leg(t + 0.5), Hand(t + 0.5), Hand(t));
        return new Body(shoulder + Up(-18, 17), shoulder, hip, Joint(hip, n.Ankle, Thigh, Shin, 1), n, Joint(hip, f.Ankle, Thigh, Shin, 1), f,
            Joint(shoulder, hand, Arm, Fore, -1), hand, Joint(shoulder, handF, Arm, Fore, -1), handF) { Palm = new P(1, 0), PalmF = new P(1, 0) };
    }

    /// <summary>Low above the floor: 0 is with the far knee ahead and the near hand, 1 with the others, and 2 is 0 again.</summary>
    private static Body LizardCrawl(double t)
    {
        var k = t <= 1 ? t : 2 - t;
        var (hip, shoulder) = (new P(94, 115), new P(134, 115));
        // what goes ahead is in the air, and what goes back pushes the floor
        Foot Leg(double ahead, bool isUp) => OnAnkle(Lerp(new P(36, 128.4), new P(86, 127), ahead) + new P(0, isUp ? -7 * Math.Sin(Math.PI * ahead) : 0), Lerp(80, 50, ahead), isUp ? 0.6 : 0);
        // the knee goes out to the side, beside the elbow, so on the way the thigh is seen short
        P Knee(double ahead) => Lerp(new P(65, 121), new P(115, 126), ahead) + new P(0, 5 * Math.Sin(Math.PI * ahead));
        P Hand(double ahead, bool isUp) => Lerp(new P(128, 137), new P(158, 137), ahead) + new P(0, isUp ? -5 * Math.Sin(Math.PI * ahead) : 0);
        var (n, f, hand, handF) = (Leg(k, t < 1), Leg(1 - k, t > 1), Hand(1 - k, t > 1), Hand(k, t < 1));
        return new Body(new P(151, 110), shoulder, hip, Knee(k), n, Knee(1 - k), f,
            Joint(shoulder, hand, Arm, Fore, -1), hand, Joint(shoulder, handF, Arm, Fore, -1), handF) { Palm = new P(1, 0), PalmF = new P(1, 0) };
    }

    /// <summary>Face up on the hands and heels, from sitting to a straight line.</summary>
    private static Body ReversePlank(double t)
    {
        var foot = Short(new P(150, 130), new P(5, -8));
        var up = new P(51.5, 97.5);
        var hip = Lerp(new P(89, 127), Lerp(up, foot.Ankle, Torso / 103.5), t);
        var shoulder = hip + Up(Lerp(-42, -73, t), Torso);
        var hand = new P(51, 137);
        var knee = Joint(hip, foot.Ankle, Thigh, Shin, 1);
        var elbow = Joint(shoulder, hand, Arm, Fore, -1);
        return new Body(shoulder + Up(Lerp(-20, -66, t), 17), shoulder, hip, knee, foot, knee, foot, elbow, hand, elbow + new P(-2, 0), hand + new P(-3, 0)) { Palm = new P(1, 0), PalmF = new P(1, 0) };
    }

    /// <summary>On the belly; only the long arms go up.</summary>
    private static Body ProneRaise(double t)
    {
        var body = BackExtension(0.15);
        var hand = body.Shoulder + Up(Lerp(97, 72, t), 39);
        var elbow = Lerp(body.Shoulder, hand, 0.51) + new P(0, -1);
        return body with { HandN = hand, HandF = hand, ElbowN = elbow, ElbowF = elbow };
    }

    /// <summary>Leaning forward with a straight back, both elbows to the ribs.</summary>
    private static Body RowBoth(double t)
    {
        var body = Side(new P(84, 80), 60, OnToe(new P(112, Floor), 0), OnToe(new P(107, Floor), 0));
        var elbow = body.Shoulder + Up(Lerp(180, 256, t), Arm);
        var hand = elbow + new P(Lerp(0, 3, t), Fore);
        return body with { ElbowN = elbow, HandN = hand, ElbowF = elbow, HandF = hand };
    }

    private static Body DumbbellRowBoth(double t)
    {
        var body = RowBoth(t);
        return body with { Weight = [body.HandN + new P(-7, 2), body.HandN + new P(7, 2)] };
    }

    private static Body BackpackRow(double t)
    {
        var body = RowBoth(t);
        return body with { Bag = [body.HandN, body.HandN + new P(0, 26)] };
    }

    private static Body BackpackCurl(double t)
    {
        var body = Curl(Lerp(0.05, 0.92, t));
        return body with { Bag = [body.HandN, body.HandN + new P(0, 26)] };
    }

    /// <summary>From the side: the backpack between the hands, from the chest to over the head.</summary>
    private static Body BackpackPress(double t)
    {
        var body = Side(new P(98, 69), 0, OnToe(new P(112, Floor), 0), OnToe(new P(107, Floor), 0));
        var hand = body.Shoulder + new P(Lerp(19, 6, t), Lerp(4, -39, t) - (6 * Math.Sin(Math.PI * t)));
        hand = body.Shoulder + new P(hand.X - body.Shoulder.X + (9 * Math.Sin(Math.PI * t)), hand.Y - body.Shoulder.Y);
        var elbow = Joint(body.Shoulder, hand, Arm, Fore, -1);
        return body with { HandN = hand, HandF = hand, ElbowN = elbow, ElbowF = elbow, Bag = [hand + new P(2, -17), hand + new P(2, 9)], IsBagInPalms = true };
    }

    private static Body SideRaise(double t)
    {
        var elbow = new P(86, 29) + Up(Lerp(-168, -96, t), Arm);
        var hand = elbow + Up(Lerp(-176, -88, t), Fore);
        var body = Front(elbow, hand);
        var across = Up(Lerp(-86, 2, t), 6);
        return body with { Weight = [hand - across, hand + across], WeightF = [Mirror(hand - across), Mirror(hand + across)] };
    }

    /// <summary>From the front, the elbows at the ribs: only the forearms turn out.</summary>
    private static Body BandTurnOut(double t)
    {
        var elbow = new P(82, 48.5);
        var turn = Rad(Lerp(-42, 72, t)); // round the upper arm, seen a little from above
        var body = Front(elbow, elbow + new P(-19 * Math.Sin(turn), 1 + (7 * Math.Cos(turn))));
        return body with { Band = [body.HandN, body.HandF] };
    }

    /// <summary>With straight arms: the chest sinks between the shoulders (0), and the floor is pushed away (1).</summary>
    private static Body BladePushUp(double t)
    {
        var foot = OnToe(new P(35.3, Floor), 80);
        var body = PushUp(foot.Ankle, 103.5, Lerp(104, 97, t), new P(139, 137), foot, null);
        var elbow = Lerp(body.Shoulder, body.HandN, 0.5);
        return body with { ElbowN = elbow, ElbowF = elbow + new P(-2, 0), Arch = Lerp(-3, 6, t) };
    }

    /// <summary>On the belly: 1 is the near arm with the far leg, and -1 is the other two.</summary>
    private static Body BellySwim(double t)
    {
        var body = BackExtension(0.3);
        var (near, far) = ((1 + t) / 2, (1 - t) / 2);
        P Hand(double up) => body.Shoulder + Up(Lerp(100, 74, up), 39);
        (P Knee, Foot Foot) Leg(double up)
        {
            var way = Up(Lerp(-90.5, -76, up), 1);
            return (body.Hip + (way * Thigh), Short(body.Hip + (way * (Thigh + Shin)), (way * 13) + new P(0, 8)));
        }
        var (n, f) = (Leg(far), Leg(near));
        return body with
        {
            HandN = Hand(near), ElbowN = Lerp(body.Shoulder, Hand(near), 0.51), HandF = Hand(far), ElbowF = Lerp(body.Shoulder, Hand(far), 0.51),
            KneeN = n.Knee, FootN = n.Foot, KneeF = f.Knee, FootF = f.Foot,
        };
    }

    /// <summary>The arms are up beside the ears all the time, and the heels rise.</summary>
    private static Body ArrowOnToes(double t)
    {
        var (near, far) = (OnToe(new P(108, Floor), Lerp(0, 42, t)), OnToe(new P(106, Floor), Lerp(0, 42, t)));
        var hip = new P(near.Ankle.X + 2, near.Ankle.Y - 63.8);
        var hand = hip + Up(1, Torso) + new P(2, -39.5);
        var body = Side(hip, 1, near, far, hand, hand + new P(1, 1));
        return body with { Palm = new P(0.1, -1), PalmF = new P(0.1, -1) };
    }

    /// <summary>Leaning forward: each arm goes ahead, down, back and over the back, half a turn after the other.</summary>
    private static Body CrawlArms(double t)
    {
        var body = Side(new P(84, 80), 62, OnToe(new P(112, Floor), 0), OnToe(new P(107, Floor), 0));
        (P Elbow, P Hand) ArmAt(double turn)
        {
            turn = (turn - Math.Floor(turn)) * 2;
            var pull = 78 + (180 * turn);
            // In the water the hand is a little ahead of the elbow. Over the back the elbow leads, and the forearm hangs from it.
            var fore = turn <= 1 ? pull + (28 * Math.Sin(Math.PI * turn)) : 258 - (180 * (turn - 1));
            var elbow = body.Shoulder + Up(pull, Arm);
            return (elbow, elbow + Up(fore, Fore));
        }
        var (near, far) = (ArmAt(t), ArmAt(t + 0.5));
        return body with { ElbowN = near.Elbow, HandN = near.Hand, ElbowF = far.Elbow, HandF = far.Hand };
    }

    private const double DiscHeight = 9;

    private static Body Raised(Body b, double height) => Moved(b, new P(0, -height));

    private static Body Moved(Body b, P up)
    {
        P[]? All(P[]? points) => points?.Select(p => p + up).ToArray();
        Foot F(Foot f) => new(f.Heel + up, f.Ankle + up, f.Toe + up) { Bend = f.Bend + up };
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

    private static Body ChairSplitSquat(double t)
    {
        var hip = Lerp(new P(100, 73), new P(97, 98), t);
        return Side(hip, Lerp(4, 12, t), OnToe(new P(131, Floor), 0), Short(new P(66, Seat - 5), new P(-11, 2)), hip + new P(9, -6), hip + new P(4, -6));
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

    /// <summary>The farther forearm stays on the wall, and the chest turns away from it.</summary>
    private static Body ChestStretchInSpace(double t)
    {
        var turn = 38 * t;
        var middle = new Space(Lerp(-2, 2, t), 71, 0);
        var chest = Above(middle, 2);
        return InSpace(middle, chest, HeadOver(chest, 2), turn,
            side => side > 0 ? (new Space(2, 2, 9), 5, 0, new Space(1, 0, 0.05)) : (new Space(18, 2, -9), 5, 0, new Space(1, 0, -0.05)),
            side => side > 0 ? (chest + new Space(1, -37.5, 17), new Space(-1, 0, 0.4)) : (new Space(0, chest.High + 17, -31), new Space(0, -1, -1.2))) with { PalmF = OnWall };
    }

    /// <summary>Facing a wall, with the forearms on it.</summary>
    private static Body WallSlide(double t)
    {
        var foot = OnToe(new P(131, Floor), 0);
        var elbow = new P(WallX - 5, Lerp(36, 14, t));
        var body = Side(new P(Lerp(117, 122, t), 69), Lerp(4, 7, t), foot, foot, elbow + new P(2, -Fore), elbow + new P(2, -Fore));
        return body with { ElbowN = elbow, ElbowF = elbow, Palm = OnWall, PalmF = OnWall };
    }

    /// <summary>From the front: one hand on the hip, and the other arm over the head.</summary>
    private static Body SideStretch(double t)
    {
        var lean = Lerp(0, -24, t);
        var chest = new P(100, 69) + Up(lean, Torso);
        var across = new P(Math.Cos(Rad(lean)), Math.Sin(Rad(lean))) * 14;
        var (near, far) = (chest - across, chest + across);
        var arm = Lerp(172, -40, t);
        var elbow = far + Up(arm, Arm);
        var hip = new P(86, 66);
        var still = Front(near, hip);
        return still with { Head = chest + Up(lean * 1.2, 20), Shoulder = near, ShoulderF = far, ElbowN = Joint(near, hip, Arm, Fore, -1), HandN = hip, ElbowF = elbow, HandF = elbow + Up(arm - (14 * t), Fore), HasArmsInFront = false };
    }

    /// <summary>Sitting with the soles together, from the front: the knees are out to the sides, and the body leans a little forward, so it is seen shorter.</summary>
    private static Body InnerThighStretch(double t)
    {
        var shoulder = new P(86, Lerp(86, 92, t));
        var (hip, knee, hand) = (new P(92, 123), new P(62, 122), new P(95, 134));
        var foot = Short(new P(93, 137), new P(8, 1));
        var elbow = new P(Lerp(79, 74, t), Lerp(108, 111, t));
        return new Body(new P(100, shoulder.Y - Lerp(20, 17, t)), shoulder, hip, knee, foot, Mirror(knee), new(Mirror(foot.Heel), Mirror(foot.Ankle), Mirror(foot.Toe)), elbow, hand, Mirror(elbow), Mirror(hand))
            { HipF = Mirror(hip), ShoulderF = Mirror(shoulder), HasArmsInFront = true };
    }

    /// <summary>On the back: one ankle on the other thigh, which the hands bring to the chest.</summary>
    private static Body GluteStretch(double t)
    {
        var kneeF = LyingHip + Up(Lerp(22, -14, t), Thigh);
        var footF = Short(kneeF + Up(Lerp(112, 78, t), Shin), new P(4, -8));
        var ankle = Lerp(LyingHip, kneeF, 0.9) + new P(-2, -3);
        var knee = Lerp(LyingHip, ankle, 0.5) + new P(14, 7);
        var hand = Lerp(LyingHip, kneeF, 0.55) + new P(4, 0);
        var elbow = Lerp(LyingShoulder, hand, 0.5) + new P(0, 4);
        return Lying(Short(ankle, new P(-9, -2)), footF) with { KneeN = knee, KneeF = kneeF, HandN = hand, HandF = hand, ElbowN = elbow, ElbowF = elbow };
    }

    /// <summary>On one leg with a hand on the wall; the other hand holds the foot behind.</summary>
    private static Body ThighFrontStretch(double t)
    {
        var hip = new P(112, 69);
        var knee = hip + new P(-1, Thigh);
        var way = Up(Lerp(-176, -28, t), 1);
        var foot = Short(knee + (way * Shin), Lerp(new P(way.Y * 9, way.X * -9), way * 9, 0.75 * t));
        var hold = knee + (way * (Shin + 10)) + new P(-1, 0);
        var body = Side(hip, 2, foot, OnToe(new P(122, Floor), 0), Lerp(hip + new P(2, -3), hold, t), new P(WallX - 3, 33));
        return body with { KneeN = knee, PalmF = OnWall, ElbowN = Joint(body.Shoulder, body.HandN, Arm, Fore, -1) };
    }

    /// <summary>The back leg is straight with the heel down, and the front knee bends.</summary>
    private static Body CalfStretch(double t)
    {
        var near = OnToe(new P(64, Floor), 0);
        var lean = Lerp(23, 35, t);
        var hip = near.Ankle + Up(lean, 63.8);
        return Side(hip, Lerp(10, 18, t), near, OnToe(new P(118, Floor), 0), new P(WallX - 3, 40), new P(WallX - 3, 43)) with { Palm = OnWall, PalmF = OnWall };
    }

    private static Body HamstringStretch(double t)
    {
        // The hands hold the thigh, and only the knee opens.
        var knee = LyingHip + Up(-3, Thigh);
        var way = Up(Lerp(88, 9, t), 1);
        var body = Lying(Short(knee + (way * Shin), new P(way.Y * 9, way.X * -9)), OnToe(new P(140, Floor), 0));
        var hand = Lerp(LyingHip, knee, 0.5) + new P(3, 0);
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

    /// <summary>One knee in a band that hangs from the bar.</summary>
    private static Body BandPullUp(double t)
    {
        var body = PullUp(t, isPalmsAway: true);
        return body with { Band = [Bar + new P(3, 0), body.KneeN + new P(0, 5)] };
    }

    private static Body LSit(double t) => OnTheBars(0, Lerp(KneesUp, new P(63.9, 0), t), Lerp(10, -35, t));

    private static readonly string PostAhead = FloorLine + Box(136, -24, 5, Floor + 26);

    /// <summary>On one leg beside a post, along which the hands slide down.</summary>
    private static Body SupportedPistol(double t)
    {
        var hip = Lerp(new P(100, 70), new P(84, 112), t);
        var hand = new P(137, Lerp(48, 84, t));
        var near = OnToe(new P(113, Floor), 0);
        var far = Short(hip + new P(Lerp(26, 62.8, t), Lerp(56, 9, t)), new P(6, -7));
        return Side(hip, Lerp(4, 34, t), near, far, hand, hand + new P(0, 4));
    }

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

    /// <summary>From the floor, with bent arms, up to straight ones; the feet leave the floor on the way.</summary>
    private static Body BarSupport(double t) =>
        OnFeet(OnTheBars(Lerp(0.6, 0, t), Lerp(new P(-8, 48), BentBack, t), 45), OnToe(new P(112, Floor), 0), OnToe(new P(107, Floor), 0), Math.Max(0, 1 - (1.6 * t)));

    private static Body BenchPushUp(double t)
    {
        var foot = OnAnkle(new P(28, 127.4), 65, 0);
        var body = PushUp(foot.Ankle, 103.5, Lerp(72, 92, t), new P(122, 106), foot, null);
        return body with { Head = body.Shoulder + ((body.Shoulder - foot.Ankle) * (17 / 103.5)), Palm = new P(1, 0), PalmF = new P(1, 0) };
    }

    private static string BenchAt(double x) => Box(x, 110, 44, 5) + Box(x + 5, 115, 4, 27) + Box(x + 35, 115, 4, 27);

    /// <summary>So many turns of the rope at an even speed, about a hundred a minute.</summary>
    private static Phase[] Turns(int turns, MoveWord word = MoveWord.Jump) =>
        [.. Enumerable.Range(0, 4 * turns).Select(i => new Phase(0.15, i / (4.0 * turns), (i + 1) / (4.0 * turns), word, IsEven: true))];

    /// <summary>One step of each leg, over and over at an even pace: in a run about 150 steps a minute, and 100 in a march.</summary>
    private static Phase[] Steps(double seconds, MoveWord word) =>
        [.. Enumerable.Range(0, 4).Select(i => new Phase(seconds / 4, i / 4.0, (i + 1) / 4.0, word, IsEven: true))];

    private static Phase[] SideBySide(double ahead, MoveWord word, double hold, double back, MoveWord backWord) =>
    [
        new(ahead, 0, 1, word), new(hold, 1, 1, word), new(back, 1, 0, backWord), new(ahead, 0, -1, word), new(hold, -1, -1, word), new(back, -1, 0, backWord),
    ];

    /// <summary>From one side to the other without a stop in the middle.</summary>
    private static Phase[] SideToSide(double seconds, double hold) =>
        [new(hold / 2, 1, 1, MoveWord.Switch), new(seconds, 1, -1, MoveWord.Switch), new(hold, -1, -1, MoveWord.Switch), new(seconds, -1, 1, MoveWord.Switch), new(hold / 2, 1, 1, MoveWord.Switch)];

    /// <summary>About twenty a minute, as in the diagonal ones: the way down is still the longer one.</summary>
    private static readonly Phase[] Crunches = [new(1, 0, 1, MoveWord.Up), new(0.3, 1, 1, MoveWord.Up), new(1.5, 1, 0, MoveWord.DownSlowly), new(0.2, 0, 0)];
    /// <summary>The same with a weight, on a ball, hanging, or where the movement is small.</summary>
    private static readonly Phase[] SlowCrunches = [new(1.2, 0, 1, MoveWord.Up), new(0.5, 1, 1, MoveWord.Up), new(1.8, 1, 0, MoveWord.DownSlowly), new(0.3, 0, 0)];
    /// <summary>Slowly ahead with a wheel, and back.</summary>
    private static readonly Phase[] RollOut = [new(2.4, 0, 1, MoveWord.Forward), new(0.3, 1, 1, MoveWord.Forward), new(1.6, 1, 0, MoveWord.Back), new(0.5, 0, 0)];
    private static readonly Phase[] RaiseAndLower = [new(1.4, 0, 1, MoveWord.Up), new(1, 1, 1, MoveWord.Hold), new(3, 1, 0, MoveWord.DownSlowly), new(0.4, 0, 0)];
    /// <summary>Up once, and it stays there: a hold that goes down again looks like another exercise.</summary>
    private static readonly Phase[] Hold = [new(1.6, 0, 1, MoveWord.Up), new(6, 1, 1, MoveWord.Hold)];
    private static Phase[] HoldAfter(double seconds, MoveWord word) => [new(seconds, 0, 1, word), new(6, 1, 1, MoveWord.Hold)];
    /// <summary>Round, a stop, and back the other way.</summary>
    private static Phase[] RoundAndBack(double seconds) => [new(seconds, 0, 1, MoveWord.Turn), new(1.2, 1, 1), new(seconds, 1, 0, MoveWord.Turn), new(1.2, 0, 0)];
    private static readonly Phase[] LowerAndRise = [new(2.6, 0, 1, MoveWord.DownSlowly), new(0.5, 1, 1), new(1.3, 1, 0, MoveWord.Up), new(0.5, 0, 0)];

    /// <summary>Slowly down, and quickly back up with the help of the feet.</summary>
    private static Phase[] OnlyDown(double top, double bottom, double climbed, double lifted) =>
        [new(0.5, top, top), new(4, top, bottom, MoveWord.DownSlowly), new(0.5, bottom, bottom), new(1.4, bottom, climbed, MoveWord.Step), new(0.4, climbed, lifted, MoveWord.Step)];

    private static Move Of(ExerciseId exercise) => exercise switch
    {
        ExerciseId.HeelRaise => new(t => HeelRaise(t, 63.8), RaiseAndLower, Legs.Near, StepAndWall),
        ExerciseId.HeelRaiseBent => new(t => HeelRaise(t, 54), RaiseAndLower, Legs.Near, StepAndWall),
        ExerciseId.HeelHold => new(t => HeelRaise(Lerp(0.25, 1, t), 63.8), Hold, Legs.Near, StepAndWall),
        ExerciseId.Hops => new(t => Hop(t), [new(0.2, 0, 1, MoveWord.Jump), new(0.08, 1, 1, MoveWord.Jump), new(0.2, 1, 0, MoveWord.Jump), new(0.1, 0, 0, MoveWord.Jump)], Legs.Near, FloorLine),
        ExerciseId.JumpRope => new(JumpRope, Turns(1), Legs.Near, FloorLine),
        ExerciseId.Squat => new(t => SquatInSpace(t), LowerAndRise, Legs.Both, FloorLine),
        ExerciseId.SplitSquat => new(SplitSquat, LowerAndRise, Legs.Near, FloorLine),
        ExerciseId.HipHinge => new(HipHinge, LowerAndRise, Legs.Near, FloorLine),
        ExerciseId.Bridge => new(t => Bridge(t), RaiseAndLower, Legs.Near, Mat),
        ExerciseId.SideLegRaise => new(t => OnSide(SideLegRaise(t)), RaiseAndLower, Legs.Near, Mat),
        ExerciseId.Clamshell => new(t => OnSide(Clamshell(t)), [new(1.4, 0, 1, MoveWord.Open), new(1, 1, 1, MoveWord.Hold), new(2.2, 1, 0, MoveWord.DownSlowly), new(0.4, 0, 0)], Legs.Near, Mat),
        ExerciseId.PelvicDrop => new(PelvicDrop, [new(1.6, 0, 1, MoveWord.Up), new(1, 1, 1, MoveWord.Hold), new(2.6, 1, 0, MoveWord.DownSlowly), new(0.4, 0, 0)], Legs.Near, FloorLine + Box(52, 125, 48, 17) + Box(38, -24, 5, Floor + 26)),
        ExerciseId.Plank => new(Plank, Hold, Legs.Near, Mat),
        ExerciseId.SidePlank => new(t => OnSide(SidePlank(t)), Hold, Legs.Near, Mat),
        ExerciseId.AnkleRock => new(AnkleRock, [new(1.6, 0, 1, MoveWord.Forward), new(1, 1, 1, MoveWord.Hold), new(1.6, 1, 0, MoveWord.Back), new(0.4, 0, 0)], Legs.Near, FloorLine + Box(WallX, -24, 5, Floor + 26)),
        ExerciseId.HipFlexor => new(HipFlexor, [new(2, 0, 1, MoveWord.Forward), new(1, 1, 1, MoveWord.Hold)], Legs.Far, Mat),
        ExerciseId.LegSwing => new(LegSwing, [new(0.9, 0, 1, MoveWord.Forward), new(0.9, 1, 0, MoveWord.Backward)], Legs.Near, RailBeside),
        ExerciseId.CatCow => new(CatCow, [new(2.2, 0, 1, MoveWord.Round), new(0.6, 1, 1, MoveWord.Round), new(2.2, 1, 0, MoveWord.Arch), new(0.6, 0, 0, MoveWord.Arch)], Legs.Near, Mat),
        ExerciseId.KneePlank => new(KneePlank, Hold, Legs.Near, Mat),
        ExerciseId.KneeSidePlank => new(t => OnSide(KneeSidePlank(t)), Hold, Legs.Near, Mat),
        ExerciseId.SidePlankDip => new(t => OnSide(SidePlank(1 - (0.85 * t))), LowerAndRise, Legs.Near, Mat),
        ExerciseId.HeelTap => new(HeelTap, SideBySide(1.6, MoveWord.DownSlowly, 0.2, 1.2, MoveWord.Up), Legs.Near, Mat),
        ExerciseId.CurlUp => new(CurlUp, RaiseAndLower, Legs.Near, Mat),
        ExerciseId.DeadBug => new(DeadBug, SideBySide(1.8, MoveWord.Reach, 0.5, 1.5, MoveWord.Back), Legs.Near, Mat),
        ExerciseId.LegLower => new(LegLower, LowerAndRise, Legs.Near, Mat),
        ExerciseId.HollowHold => new(HollowHold, Hold, Legs.Near, Mat),
        ExerciseId.MountainClimber => new(MountainClimber, SideBySide(0.5, MoveWord.Forward, 0.1, 0.5, MoveWord.Back), Legs.Near, Mat),
        ExerciseId.BackExtension => new(BackExtension, RaiseAndLower, Legs.Near, Mat),
        ExerciseId.Crunch => new(t => Curled(t, 0, Standing, StandingFar), Crunches, Legs.Near, Mat),
        ExerciseId.LegsUpCrunch => new(t => Curled(t, 0, InTheAir, InTheAir), Crunches, Legs.Near, Mat),
        ExerciseId.ObliqueCrunch => new(ObliqueCrunch, SideBySide(1.1, MoveWord.Up, 0.4, 1.5, MoveWord.DownSlowly), Legs.Near, FromTheFeet.MatOnly()),
        ExerciseId.HeelReach => new(HeelReach, SideBySide(0.8, MoveWord.Reach, 0.3, 0.8, MoveWord.Back), Legs.Near, OnTheBack.MatOnly()),
        ExerciseId.Bicycle => new(Bicycle, SideToSide(1.3, 0.4), Legs.Near, FromTheFeet.MatOnly()),
        ExerciseId.KneeTuck => new(KneeTuck, [new(1.2, 0, 1, MoveWord.Up), new(0.4, 1, 1, MoveWord.Up), new(1.8, 1, 0, MoveWord.Back), new(0.2, 0, 0, MoveWord.Back)], Legs.Near, Mat),
        ExerciseId.ReverseCrunch => new(ReverseCrunch, SlowCrunches, Legs.Near, Mat),
        ExerciseId.SingleLegLower => new(SingleLegLower, SideBySide(1.8, MoveWord.DownSlowly, 0.3, 1.3, MoveWord.Up), Legs.Near, Mat),
        ExerciseId.Scissors => new(Scissors, SideToSide(1.1, 0.2), Legs.Near, Mat),
        ExerciseId.HeelRaiseBoth => new(HeelRaiseBoth, RaiseAndLower, Legs.Near, FloorLine + Box(143, -24, 5, Floor + 26)),
        ExerciseId.HipHingeTwo => new(HipHingeTwo, LowerAndRise, Legs.Near, FloorLine),
        ExerciseId.SingleLegBridge => new(SingleLegBridge, RaiseAndLower, Legs.Near, Mat),
        ExerciseId.StepUp => new(t => StepUpInSpace(t, StepHeight), RaiseAndLower, Legs.Near, FloorLine + StepAhead),
        ExerciseId.ReverseLunge => new(LungeInSpace, SideBySide(1.7, MoveWord.DownSlowly, 0.3, 1.3, MoveWord.Up), Legs.Both, FloorLine),
        ExerciseId.SeatedTwist => new(t => TwistInSpace(t), SideToSide(1.4, 0.4), Legs.Near, Mat),
        ExerciseId.GobletSquat => new(t => SquatInSpace(t, hasWeight: true), LowerAndRise, Legs.Both, FloorLine),
        ExerciseId.WeightedHinge => new(WeightedHinge, LowerAndRise, Legs.Near, FloorLine),
        ExerciseId.BandSideWalk => new(BandSideWalk, [.. new[] { (0, 1), (1, 2), (2, 3), (3, 4), (4, 3), (3, 2), (2, 1), (1, 0) }.Select((k, i) => new Phase(i % 2 == 0 ? 0.8 : 1.2, k.Item1, k.Item2, i < 4 ? MoveWord.Step : MoveWord.Back))], Legs.Both, FloorLine),
        ExerciseId.WallCrunch => new(t => Curled(t, 0, WallNear, WallFar), Crunches, Legs.Near, WallAt(FeetWall)),
        ExerciseId.WallTwist => new(WallTwist, SideBySide(1.1, MoveWord.Up, 0.4, 1.5, MoveWord.DownSlowly), Legs.Near, KneesFromTheSide.Behind()),
        ExerciseId.WallMarch => new(WallMarch, SideBySide(0.9, MoveWord.Up, 0.1, 1.1, MoveWord.DownSlowly), Legs.Near, WallAt(FeetWall)),
        ExerciseId.WallToeReach => new(ToeReach, Crunches, Legs.Near, WallAt(107)),
        ExerciseId.WallSway => new(WallSway, SideBySide(1.5, MoveWord.Side, 0.3, 1.5, MoveWord.Back), Legs.Both, FromTheHead.Behind()),
        ExerciseId.SitLegsOver => new(SitLegsOver, SideToSide(1.5, 0.3), Legs.Both, Sitting.MatOnly() + Bottle) { Before = BottleBefore },
        ExerciseId.SitOpenClose => new(SitOpenClose, [new(1.3, 0, 1, MoveWord.Open), new(0.3, 1, 1, MoveWord.Open), new(1.4, 1, 0, MoveWord.Back), new(0.3, 0, 0)], Legs.Both, Sitting.MatOnly() + Bottle),
        ExerciseId.SitKneesIn => new(SitKneesIn, [new(1.2, 0, 1, MoveWord.Up), new(0.4, 1, 1, MoveWord.Up), new(1.5, 1, 0, MoveWord.Forward), new(0.3, 0, 0)], Legs.Both, Sitting.MatOnly()),
        ExerciseId.SitCircles => new(SitCircles, [new(1.6, 0, 0.5, MoveWord.DownSlowly, true), new(1.6, 0.5, 1, MoveWord.Up, true)], Legs.Both, Sitting.MatOnly()),
        ExerciseId.Boat => new(Boat, Hold, Legs.Both, Sitting.MatOnly()),
        ExerciseId.WallSideReach => new(WallSideReach, SideBySide(1.1, MoveWord.Side, 0.4, 1.2, MoveWord.Back), Legs.Both, FromTheSide.Behind()),
        ExerciseId.ToeReach => new(ToeReach, Crunches, Legs.Near, Mat),
        ExerciseId.BallLegCurl => new(BallLegCurl, [new(1.5, 0, 1, MoveWord.Forward), new(0.5, 1, 1, MoveWord.Forward), new(2.2, 1, 0, MoveWord.Back), new(0.3, 0, 0, MoveWord.Back)], Legs.Near, Mat),
        ExerciseId.BallCrunch => new(BallCrunch, SlowCrunches, Legs.Near, FloorLine),
        ExerciseId.WeightedBridge => new(WeightedBridge, RaiseAndLower, Legs.Near, Mat),
        ExerciseId.WeightedHeelRaise => new(WeightedHeelRaise, RaiseAndLower, Legs.Near, FloorLine + Box(143, -24, 5, Floor + 26)),
        ExerciseId.WeightedTwist => new(t => TwistInSpace(t, hasWeight: true), SideToSide(1.7, 0.4), Legs.Near, Mat),
        ExerciseId.WeightedCrunch => new(WeightedCrunch, SlowCrunches, Legs.Near, Mat),
        ExerciseId.BandBridge => new(BandBridge, RaiseAndLower, Legs.Near, Mat),
        ExerciseId.BandSquat => new(t => SquatInSpace(t, hasBand: true), LowerAndRise, Legs.Both, FloorLine),
        ExerciseId.BallBridge => new(BallBridge, RaiseAndLower, Legs.Near, Mat),
        ExerciseId.BallPlank => new(BallPlank, Hold, Legs.Near, Mat),
        ExerciseId.WallPushUp => new(WallPushUp, [new(1.8, 0, 1, MoveWord.Forward), new(0.4, 1, 1), new(1.2, 1, 0, MoveWord.Back), new(0.4, 0, 0)], Legs.Near, FloorLine + Box(143, -24, 5, Floor + 26)),
        ExerciseId.KneePushUp => new(KneePushUp, LowerAndRise, Legs.Near, Mat),
        ExerciseId.PushUp => new(FullPushUp, LowerAndRise, Legs.Near, Mat),
        ExerciseId.ShoulderTap => new(ShoulderTap, SideBySide(0.8, MoveWord.Up, 0.3, 0.8, MoveWord.DownSlowly), Legs.Near, OnTheHands.MatOnly()),
        ExerciseId.PlankReach => new(PlankReach, SideBySide(1.2, MoveWord.Reach, 0.8, 1.4, MoveWord.DownSlowly), Legs.Near, OnTheHands.MatOnly()),
        ExerciseId.KneeToElbowPushUp => new(KneeToElbowPushUp, SideBySide(1.6, MoveWord.DownSlowly, 0.3, 1.2, MoveWord.Up), Legs.Near, OnTheHands.MatOnly()),
        ExerciseId.PushUpReach => new(PushUpReach, [new(1.4, 0, 1, MoveWord.DownSlowly), new(1, 1, 2, MoveWord.Up), new(1, 2, 3, MoveWord.Reach), new(0.6, 3, 3, MoveWord.Reach), new(1, 3, 4, MoveWord.DownSlowly),
            new(1.4, 4, 5, MoveWord.DownSlowly), new(1, 5, 6, MoveWord.Up), new(1, 6, 7, MoveWord.Reach), new(0.6, 7, 7, MoveWord.Reach), new(1, 7, 8, MoveWord.DownSlowly)], Legs.Near, OnTheHands.MatOnly()),
        ExerciseId.WristRaise => new(WristRaise, [new(1, 0, 1, MoveWord.Up), new(0.4, 1, 1, MoveWord.Up), new(2.2, 1, 0, MoveWord.DownSlowly), new(0.3, 0, 0)], Legs.Near, FloorLine),
        ExerciseId.ForearmStretch => new(ForearmStretch, HoldAfter(2, MoveWord.Back), Legs.Near, FloorLine),
        ExerciseId.PronePull => new(PronePull, [new(1.2, 0, 1, MoveWord.Back), new(0.6, 1, 1, MoveWord.Back), new(2, 1, 0, MoveWord.Forward), new(0.4, 0, 0)], Legs.Near, Mat),
        ExerciseId.PikePushUp => new(PikePushUp, LowerAndRise, Legs.Near, Mat),
        ExerciseId.BandPullApart => new(BandPullApart, [new(1.2, 0, 1, MoveWord.Open), new(0.6, 1, 1, MoveWord.Open), new(2, 1, 0, MoveWord.Back), new(0.4, 0, 0)], Legs.Near, FloorLine),
        ExerciseId.BandRow => new(BandRow, [new(1.2, 0, 1, MoveWord.Back), new(0.6, 1, 1, MoveWord.Back), new(2, 1, 0, MoveWord.Forward), new(0.4, 0, 0)], Legs.Near, Mat),
        ExerciseId.BandPress => new(BandPress, [new(1.3, 0, 1, MoveWord.Up), new(0.5, 1, 1, MoveWord.Up), new(2.2, 1, 0, MoveWord.DownSlowly), new(0.4, 0, 0)], Legs.Near, FloorLine),
        ExerciseId.BandCurl => new(BandCurl, [new(1.3, 0, 1, MoveWord.Up), new(0.5, 1, 1, MoveWord.Up), new(2.2, 1, 0, MoveWord.DownSlowly), new(0.4, 0, 0)], Legs.Near, FloorLine),
        ExerciseId.DumbbellRow => new(DumbbellRow, [new(1.3, 0, 1, MoveWord.Up), new(0.5, 1, 1, MoveWord.Up), new(2.2, 1, 0, MoveWord.DownSlowly), new(0.4, 0, 0)], Legs.Near, FloorLine + Box(130, 101, 38, 5) + Box(132, 104, 4, 37) + Box(162, 62, 5, 79)),
        ExerciseId.DumbbellPress => new(DumbbellPress, [new(1.3, 0, 1, MoveWord.Up), new(0.5, 1, 1, MoveWord.Up), new(2.2, 1, 0, MoveWord.DownSlowly), new(0.4, 0, 0)], Legs.Near, FloorLine),
        ExerciseId.DumbbellCurl => new(DumbbellCurl, [new(1.3, 0, 1, MoveWord.Up), new(0.5, 1, 1, MoveWord.Up), new(2.2, 1, 0, MoveWord.DownSlowly), new(0.4, 0, 0)], Legs.Near, FloorLine),
        ExerciseId.FloorPress => new(FloorPress, [new(1.3, 0, 1, MoveWord.Up), new(0.5, 1, 1, MoveWord.Up), new(2.2, 1, 0, MoveWord.DownSlowly), new(0.4, 0, 0)], Legs.Near, Mat),
        ExerciseId.SingleLegStand => new(t => OneLegInSpace(t, 0), Hold, Legs.Near, FloorLine),
        ExerciseId.DiscBalance => new(t => OneLegInSpace(t, DiscHeight), Hold, Legs.Near, FloorLine + DiscInSpace(18)),
        ExerciseId.DiscSquat => new(t => Raised(SquatInSpace(0.75 * t), DiscHeight) with { IsOnProp = true }, LowerAndRise, Legs.Both, FloorLine + DiscInSpace(25)),
        ExerciseId.DiscBridge => new(DiscBridge, RaiseAndLower, Legs.Near, Mat + Disc(129)),
        ExerciseId.DiscPlank => new(DiscPlank, Hold, Legs.Near, Mat + Disc(148)),
        ExerciseId.ChairBridge => new(ChairBridge, RaiseAndLower, Legs.Near, Mat + ChairAhead),
        ExerciseId.ChairCrunch => new(t => Curled(t, 0, OnChair, OnChair), Crunches, Legs.Near, Mat + ChairAhead),
        ExerciseId.ChairSingleBridge => new(ChairSingleBridge, RaiseAndLower, Legs.Near, Mat + ChairAhead),
        ExerciseId.SitToStand => new(SitToStandInSpace, RaiseAndLower, Legs.Both, FloorLine + ChairUnder),
        ExerciseId.ChairSplitSquat => new(ChairSplitSquat, LowerAndRise, Legs.Near, FloorLine + ChairBehind),
        ExerciseId.StepDown => new(StepDownInSpace, LowerAndRise, Legs.Near, FloorLine + StepUnder),
        ExerciseId.RollCalf => new(t => RollLegs(t, 51), [new(2.6, 0, 1, MoveWord.Forward), new(0.4, 1, 1, MoveWord.Forward), new(2.6, 1, 0, MoveWord.Backward), new(0.4, 0, 0, MoveWord.Backward)], Legs.Near, Mat),
        ExerciseId.RollThighBack => new(t => RollLegs(t, 21), [new(2.6, 0, 1, MoveWord.Forward), new(0.4, 1, 1, MoveWord.Forward), new(2.6, 1, 0, MoveWord.Backward), new(0.4, 0, 0, MoveWord.Backward)], Legs.Near, Mat),
        ExerciseId.RollThighFront => new(RollThighFront, [new(2.6, 0, 1, MoveWord.Forward), new(0.4, 1, 1, MoveWord.Forward), new(2.6, 1, 0, MoveWord.Backward), new(0.4, 0, 0, MoveWord.Backward)], Legs.Near, Mat),
        ExerciseId.RollGlute => new(RollGlute, [new(2.6, 0, 1, MoveWord.Forward), new(0.4, 1, 1, MoveWord.Forward), new(2.6, 1, 0, MoveWord.Backward), new(0.4, 0, 0, MoveWord.Backward)], Legs.Near, Mat),
        ExerciseId.RollUpperBack => new(RollUpperBack, [new(2.6, 0, 1, MoveWord.Forward), new(0.4, 1, 1, MoveWord.Forward), new(2.6, 1, 0, MoveWord.Backward), new(0.4, 0, 0, MoveWord.Backward)], Legs.Near, Mat),
        ExerciseId.BallFoot => new(BallFoot, [new(2.6, 0, 1, MoveWord.Forward), new(0.4, 1, 1, MoveWord.Forward), new(2.6, 1, 0, MoveWord.Backward), new(0.4, 0, 0, MoveWord.Backward)], Legs.Near, FloorLine),
        ExerciseId.BallGlute => new(t => BallAtWall(t, 0), [new(2.6, 0, 1, MoveWord.DownSlowly), new(0.4, 1, 1), new(2.6, 1, 0, MoveWord.Up), new(0.4, 0, 0)], Legs.Near, FloorLine + Box(BackWall - 5, -24, 5, Floor + 26)),
        ExerciseId.BallUpperBack => new(t => BallAtWall(t, 31), [new(2.6, 0, 1, MoveWord.DownSlowly), new(0.4, 1, 1), new(2.6, 1, 0, MoveWord.Up), new(0.4, 0, 0)], Legs.Near, FloorLine + Box(BackWall - 5, -24, 5, Floor + 26)),
        ExerciseId.HamstringStretch => new(HamstringStretch, Hold, Legs.Near, Mat),
        ExerciseId.ChildPose => new(ChildPose, [new(2, 0, 1, MoveWord.Back), new(1, 1, 1, MoveWord.Hold)], Legs.Near, Mat),
        ExerciseId.ChestStretch => new(ChestStretchInSpace, HoldAfter(2, MoveWord.Open), Legs.Near, FloorLine + BoxInSpace(-24, 18, 0, 165, -36, -33)),
        ExerciseId.BackRotation => new(BackRotation, [new(2.2, 0, 1, MoveWord.Open), new(0.8, 1, 1, MoveWord.Open), new(2.2, 1, 0, MoveWord.Back), new(0.4, 0, 0)], Legs.Near, OnTheHands.MatOnly()),
        ExerciseId.WallSlide => new(WallSlide, [new(2.2, 0, 1, MoveWord.Up), new(0.6, 1, 1, MoveWord.Up), new(2.2, 1, 0, MoveWord.DownSlowly), new(0.4, 0, 0)], Legs.Near, FloorLine + Box(WallX, -30, 5, Floor + 32)),
        ExerciseId.SideStretch => new(SideStretch, HoldAfter(2.4, MoveWord.Reach), Legs.Near, FloorLine),
        ExerciseId.InnerThighStretch => new(InnerThighStretch, HoldAfter(2, MoveWord.Forward), Legs.Both, Mat),
        ExerciseId.GluteStretch => new(GluteStretch, HoldAfter(2, MoveWord.Back), Legs.Near, Mat),
        ExerciseId.ThighFrontStretch => new(ThighFrontStretch, HoldAfter(2, MoveWord.Up), Legs.Near, FloorLine + Box(WallX, -24, 5, Floor + 26)),
        ExerciseId.CalfStretch => new(CalfStretch, HoldAfter(2, MoveWord.Forward), Legs.Near, FloorLine + Box(WallX, -24, 5, Floor + 26)),
        ExerciseId.MarchInPlace => new(t => StepsInPlace(t, 0), Steps(1.2, MoveWord.Switch), Legs.Near, FloorLine),
        ExerciseId.JogInPlace => new(t => RunInPlace(t, new P(-6, 46), 40), Steps(0.8, MoveWord.Jump), Legs.Near, FloorLine),
        ExerciseId.ButtKicks => new(t => RunInPlace(t, new P(-10, 7), 138), Steps(0.8, MoveWord.HeelsUp), Legs.Near, FloorLine),
        ExerciseId.HighKnees => new(t => RunInPlace(t, KneeUp, 15), Steps(0.8, MoveWord.KneesHigh), Legs.Near, FloorLine),
        ExerciseId.SkipInPlace => new(t => StepsInPlace(t, 9), Steps(1.2, MoveWord.Jump), Legs.Near, FloorLine),
        ExerciseId.RopeBeside => new(RopeBeside, Turns(1), Legs.Near, FloorLine),
        ExerciseId.RopeRun => new(t => RopeRun(t, new P(0, 42), 38), Turns(2), Legs.Near, FloorLine),
        ExerciseId.RopeFrontBack => new(RopeFrontBack, Turns(2), Legs.Near, FloorLine + Box(100, Floor - 2, 4, 9)),
        ExerciseId.RopeHighKnees => new(t => RopeRun(t, new P(26, 24), 15), Turns(2, MoveWord.KneesHigh), Legs.Near, FloorLine),
        ExerciseId.RopeOneLeg => new(t => WithRope(Hop(InTheTurn(t), onOne: true), t), Turns(1), Legs.Near, FloorLine),
        ExerciseId.DeadHang => new(DeadHang, Hold, Legs.Near, BarPost),
        ExerciseId.ScapularPull => new(ScapularPull, SlowCrunches, Legs.Near, BarPost),
        ExerciseId.LowBarRow => new(t => Mirrored(LowBarRow(t)), RaiseAndLower, Legs.Near, FloorLine + Box(71, 76, 4, 66)),
        ExerciseId.NegativePullUp => new(NegativePullUp, OnlyDown(1, 0, -1, -2), Legs.Near, BarPost + BenchAt(100)),
        ExerciseId.ChinUp => new(t => PullUp(t, isPalmsAway: false), RaiseAndLower, Legs.Near, BarPost),
        ExerciseId.PullUp => new(t => PullUp(t, isPalmsAway: true), RaiseAndLower, Legs.Near, BarPost),
        ExerciseId.HangingKneeRaise => new(t => OffTheGround(new P(103, 31.5), Lerp(0, -4, t), Bar, Lerp(new P(-14, 52), KneesUp, t), Lerp(50, 10, t)), SlowCrunches, Legs.Near, BarPost),
        ExerciseId.BarSupport => new(BarSupport, Hold, Legs.Near, BarsBeside),
        ExerciseId.NegativeDip => new(NegativeDip, OnlyDown(0, 1, 2, 3), Legs.Near, BarsBeside),
        ExerciseId.Dip => new(Dip, LowerAndRise, Legs.Near, BarsBeside),
        ExerciseId.SupportKneeRaise => new(t => OnTheBars(0, Lerp(LegsDown, KneesUp, t), Lerp(25, 10, t)), SlowCrunches, Legs.Near, BarsBeside),
        ExerciseId.BenchPushUp => new(BenchPushUp, LowerAndRise, Legs.Near, FloorLine + BenchAt(114)),
        ExerciseId.BenchStepUp => new(t => StepUpInSpace(t, GymBenchHeight), RaiseAndLower, Legs.Near, FloorLine + BenchAhead),
        ExerciseId.NarrowPushUp => new(NarrowPushUp, LowerAndRise, Legs.Near, Mat),
        ExerciseId.FeetUpPushUp => new(FeetUpPushUp, LowerAndRise, Legs.Near, FloorLine + ChairBehind),
        ExerciseId.PlankUpDown => new(PlankUpDown, [new(0.9, 0, 1, MoveWord.DownSlowly), new(0.9, 1, 2, MoveWord.DownSlowly), new(0.5, 2, 2), new(0.9, 2, 3, MoveWord.Up), new(0.9, 3, 4, MoveWord.Up), new(0.5, 4, 4)], Legs.Near, Mat),
        ExerciseId.JumpingJack => new(Jack, [new(0.42, 0, 1, MoveWord.Open), new(0.42, 1, 0, MoveWord.Close)], Legs.Both, FloorLine),
        ExerciseId.StepJack => new(StepJack, SideBySide(0.7, MoveWord.Side, 0.15, 0.7, MoveWord.Close), Legs.Both, FloorLine),
        ExerciseId.SplitJack => new(SplitJack, [new(0.42, 0, 1, MoveWord.ChangeLegs), new(0.42, 1, 0, MoveWord.ChangeLegs)], Legs.Both, FloorLine),
        ExerciseId.CrossJack => new(CrossJack, [new(0.42, 0, 1, MoveWord.Cross), new(0.42, 1, 2, MoveWord.Open), new(0.42, 2, 3, MoveWord.Cross), new(0.42, 3, 4, MoveWord.Open)], Legs.Both, FloorLine),
        ExerciseId.StandingCross => new(StandingCross, SideBySide(0.7, MoveWord.Cross, 0.15, 0.6, MoveWord.Back), Legs.Both, FloorLine),
        ExerciseId.BearCrawl => new(BearCrawl, Steps(1.8, MoveWord.Forward), Legs.Both, Mat),
        ExerciseId.CrabWalk => new(CrabWalk, Steps(1.8, MoveWord.Forward), Legs.Both, Mat),
        ExerciseId.LizardCrawl => new(LizardCrawl, [new(1.2, 0, 1, MoveWord.Forward), new(0.1, 1, 1, MoveWord.Forward), new(1.2, 1, 2, MoveWord.Forward), new(0.1, 2, 2, MoveWord.Forward)], Legs.Both, Mat),
        ExerciseId.ReversePlank => new(ReversePlank, Hold, Legs.Near, Mat),
        ExerciseId.BandTurnOut => new(BandTurnOut, [new(1.2, 0, 1, MoveWord.Open), new(0.6, 1, 1, MoveWord.Open), new(2, 1, 0, MoveWord.Back), new(0.4, 0, 0)], Legs.Near, FloorLine),
        ExerciseId.BladePushUp => new(BladePushUp, [new(1.2, 0, 1, MoveWord.Up), new(0.6, 1, 1, MoveWord.Up), new(1.5, 1, 0, MoveWord.DownSlowly), new(0.4, 0, 0)], Legs.Near, Mat),
        ExerciseId.BellySwim => new(BellySwim, SideToSide(0.9, 0.3), Legs.Both, Mat),
        ExerciseId.ArrowOnToes => new(ArrowOnToes, [new(1.2, 0, 1, MoveWord.Up), new(0.8, 1, 1, MoveWord.Hold), new(1.8, 1, 0, MoveWord.DownSlowly), new(0.4, 0, 0)], Legs.Both, FloorLine),
        ExerciseId.CrawlArms => new(CrawlArms, [.. Enumerable.Range(0, 4).Select(i => new Phase(0.8, i / 4.0, (i + 1) / 4.0, MoveWord.Reach, IsEven: true))], Legs.Near, FloorLine),
        ExerciseId.ProneRaise => new(ProneRaise, SlowCrunches, Legs.Near, Mat),
        ExerciseId.BackpackRow => new(BackpackRow, [new(1.3, 0, 1, MoveWord.Up), new(0.5, 1, 1, MoveWord.Up), new(2.2, 1, 0, MoveWord.DownSlowly), new(0.4, 0, 0)], Legs.Near, FloorLine),
        ExerciseId.BackpackPress => new(BackpackPress, [new(1.3, 0, 1, MoveWord.Up), new(0.5, 1, 1, MoveWord.Up), new(2.2, 1, 0, MoveWord.DownSlowly), new(0.4, 0, 0)], Legs.Near, FloorLine),
        ExerciseId.BackpackCurl => new(BackpackCurl, [new(1.3, 0, 1, MoveWord.Up), new(0.5, 1, 1, MoveWord.Up), new(2.2, 1, 0, MoveWord.DownSlowly), new(0.4, 0, 0)], Legs.Near, FloorLine),
        ExerciseId.BandPullUp => new(BandPullUp, RaiseAndLower, Legs.Near, BarPost),
        ExerciseId.LSit => new(LSit, Hold, Legs.Near, BarsBeside),
        ExerciseId.SupportedPistol => new(SupportedPistol, LowerAndRise, Legs.Near, PostAhead),
        ExerciseId.DumbbellRowBoth => new(DumbbellRowBoth, [new(1.3, 0, 1, MoveWord.Up), new(0.5, 1, 1, MoveWord.Up), new(2.2, 1, 0, MoveWord.DownSlowly), new(0.4, 0, 0)], Legs.Near, FloorLine),
        ExerciseId.SideRaise => new(SideRaise, [new(1.3, 0, 1, MoveWord.Up), new(0.5, 1, 1, MoveWord.Up), new(2.2, 1, 0, MoveWord.DownSlowly), new(0.4, 0, 0)], Legs.Near, FloorLine),
        ExerciseId.BoardBalance => new(t => OnBoard(t, 0, 0, true), Hold, Legs.Near, FloorLine + ShadowInSpace(0, 24)),
        ExerciseId.BoardQuarterTurn => new(BoardTurn, RoundAndBack(0.7), Legs.Near, FloorLine + TurnArrow(90)),
        ExerciseId.BoardHalfTurn => new(BoardTurn, RoundAndBack(1), Legs.Near, FloorLine + TurnArrow(180)),
        ExerciseId.BoardSpin => new(BoardTurn, RoundAndBack(1.5), Legs.Near, FloorLine + TurnArrow(330)),
        ExerciseId.WheelHold => new(WheelHold, Hold, Legs.Near, Mat),
        ExerciseId.WheelShort => new(WheelShort, RollOut, Legs.Near, Mat + Box(WheelShort(1).HandN.X + WheelSize, -24, 5, Floor + 26)),
        ExerciseId.WheelRollout => new(WheelRollout, RollOut, Legs.Near, Mat),
        ExerciseId.WheelDiagonal => new(WheelDiagonal, SideBySide(2.4, MoveWord.Forward, 0.3, 1.6, MoveWord.Back), Legs.Near, Mat),
        ExerciseId.BirdDog => new(BirdDog, SideBySide(1.6, MoveWord.Reach, 1.4, 1.8, MoveWord.Back), Legs.Near, Mat),
        _ => throw new ArgumentOutOfRangeException(nameof(exercise), exercise, "There is no drawing of this exercise."),
    };

    // ---- the second view ----

    private const double BesideIt = 145; // how far to the right of the first figure

    /// <summary><paramref name="Between"/> is before the farther leg, and behind the rest.</summary>
    private sealed record View(Func<double, Body> At, Legs Legs, string Behind, string Between = "");

    /// <summary>
    /// A second figure beside the first, only where there is something to see that the side hides: which way the knees go, whether
    /// the pelvis is level, or how wide the grip is. Two figures make each smaller, so the others don't have one.
    /// </summary>
    private static View? Second(ExerciseId exercise) => exercise switch
    {
        ExerciseId.ChinUp => new(t => PullUpBehind(t, 13, isPalmsAway: false), Legs.Near, BarSeen),
        ExerciseId.PullUp => new(t => PullUpBehind(t, 29, isPalmsAway: true), Legs.Near, BarSeen),
        ExerciseId.ScapularPull => new(ScapularPullBehind, Legs.Near, BarSeen),
        ExerciseId.RopeBeside => new(RopeBesideFront, Legs.Near, ""),
        _ => null,
    };

    private static readonly string BarSeen = Box(52 + BesideIt, -10, 96, 4) + Box(52 + BesideIt, -10, 4, 152) + Box(144 + BesideIt, -10, 4, 152);

    /// <summary>From behind, where the working back is seen. The hands are so far from the middle.</summary>
    private static Body PullUpBehind(double t, double grip, bool isPalmsAway)
    {
        var shoulder = new P(86, Lerp(isPalmsAway ? 28 : 31, 3, t));
        var hand = new P(100 - grip, Bar.Y);
        var elbow = isPalmsAway ? Joint(shoulder, hand, Arm, Fore, 1) : Lerp(shoulder, hand, 0.5) + new P(-3 * t, 16 * t);
        var hip = shoulder + new P(4, Torso);
        var (knee, foot) = (hip + new P(-1, 31), Short(hip + new P(-1, 40), new P(-1, 8)));
        return new Body(new P(100, shoulder.Y - 21), shoulder, hip, knee, foot, Mirror(knee), new(Mirror(foot.Heel), Mirror(foot.Ankle), Mirror(foot.Toe)), elbow, hand, Mirror(elbow), Mirror(hand))
            { HipF = Mirror(hip), ShoulderF = Mirror(shoulder), HasArmsInFront = true, IsFromBehind = true };
    }

    /// <summary>The same small movement from behind: the shoulders come down from the ears, and the arms stay straight.</summary>
    private static Body ScapularPullBehind(double t)
    {
        var body = PullUpBehind(0, 22, isPalmsAway: true);
        var up = new P(0, Lerp(3.5, -2, t));
        var shoulder = body.Shoulder + up;
        var elbow = Lerp(shoulder, body.HandN, 0.5);
        return Moved(body, up) with { Head = new P(100, shoulder.Y - Lerp(13, 21, t)), HandN = body.HandN, HandF = body.HandF, ElbowN = elbow, ElbowF = Mirror(elbow) };
    }

    /// <summary>
    /// The same movement from the front, in the same place and at the same moments: it takes turns with the view from the side, every few seconds.
    /// Only for a movement that comes back quickly, so that each view shows it a few times.
    /// </summary>
    private static Func<double, Body>? FromTheFront(ExerciseId exercise) => exercise switch
    {
        ExerciseId.HighKnees => HighKneesFront,
        _ => null,
    };

    private const double SecondsOfAView = 6;

    /// <summary>The knee comes up towards the one who looks, so the thigh is seen short.</summary>
    private static Body HighKneesFront(double t)
    {
        var up = InTheTurn(t);
        var air = new P(0, -4 * InTheTurn(2 * t));
        var body = Moved(Front(new P(0, 0), new P(0, 0)), air);
        (P Knee, Foot Foot) Leg(double lift)
        {
            var hip = body.Hip;
            var knee = hip + Lerp(new P(-3.5, 31), new P(-3, 7), lift);
            var ankle = Lerp(new P(85, 130), hip + new P(-1.5, 38), lift);
            return (knee, Short(ankle, Lerp(new P(-3, 7), new P(-1.5, 8), lift)));
        }
        // The arm that is ahead has its hand high before the chest; the other elbow is behind, and its hand beside the ribs.
        (P Elbow, P Hand) ArmAt(double ahead) => (body.Shoulder + Lerp(new P(-8, 15), new P(-5, 17), ahead), body.Shoulder + Lerp(new P(-5, 27), new P(5, 3), ahead));
        var (near, far) = (Leg(up), Leg(1 - up));
        var (n, f) = (ArmAt(1 - up), ArmAt(up));
        static Foot Other(Foot foot) => new(Mirror(foot.Heel), Mirror(foot.Ankle), Mirror(foot.Toe));
        return body with
        {
            KneeN = near.Knee, FootN = near.Foot, KneeF = Mirror(far.Knee), FootF = Other(far.Foot),
            ElbowN = n.Elbow, HandN = n.Hand, ElbowF = Mirror(f.Elbow), HandF = Mirror(f.Hand),
        };
    }

    private const int StepsPerPhase = 8;

    /// <summary>
    /// What is seen: close to the figure, so that it is large on a phone. Never closer than 150 wide, or a small movement would look like a big one.
    /// A drawing with a wall, a chair or a bar keeps its whole width.
    /// </summary>
    private static (int Left, int Top, int Width) Frame(List<Body> bodies, string behind)
    {
        var points = bodies.SelectMany(b => new[] { b.Shoulder, b.Hip, b.KneeN, b.KneeF, b.FootN.Toe, b.FootF.Toe, b.FootN.Heel, b.FootF.Heel, b.HandN, b.HandF, b.ElbowN, b.ElbowF }
            .Concat(b.Rope ?? []).Concat(b.Weight ?? []).Concat(b.WeightF ?? []).Concat(b.Band ?? []).Concat(b.Bag ?? []).SelectMany(p => Around(p, 10))
            .Concat(Around(b.Head, 12)).Concat(b.Ball is { } ball ? Around(ball, 21) : []).Concat(b.Roller is { } roller ? Around(roller, 10) : []).Concat(b.Wheel is { } wheel ? Around(wheel, WheelSize) : [])).ToList();
        var top = (int)Math.Floor(points.Min(p => p.Y)) - 3;
        if (behind != Mat && behind != FloorLine && !bodies[0].IsTurned)
        {
            return (0, points.Min(p => p.Y) >= 50 ? 46 : -30, 200);
        }
        top = Math.Clamp(top, -45, 74);
        var (least, most) = (points.Min(p => p.X) - 3, points.Max(p => p.X) + 3);
        if (bodies[0].IsOnProp)
        {
            (least, most) = (Math.Min(least, 34), Math.Max(most, 146));
        }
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
        var works = Muscles.Of(exercise).Main;
        var total = move.Phases.Sum(p => p.Seconds);
        var second = Second(exercise);
        var isBare = Footwear.IsBare(exercise);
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

        var front = FromTheFront(exercise);
        List<Body> frontBodies = front is null ? [] : [.. moments.Select(front)];
        var (left, top, width) = Frame([.. bodies, .. frontBodies], move.Behind);
        var high = second is null ? top : (int)Math.Min(-30, Math.Floor(moments.Min(t => Math.Min(move.At(t).Head.Y, second.At(t).Head.Y)) - 14)); // with a step or a bench the head is higher
        var s = new StringBuilder();
        s.Append(CultureInfo.InvariantCulture, $"<svg class=\"ex-art\" data-exercise=\"{exercise}\" viewBox=\"{(second is not null ? move.Behind == Mat ? "20 44 280 118" : $"20 {high} 280 {162 - high}" : $"{left} {top} {width} {162 - top}")}\" data-moves=\"{Moves(move.Phases)}\" aria-hidden=\"true\">");
        s.Append(move.Behind);
        if (second is not null)
        {
            s.Append(Line(new P(62 + BesideIt, Ground[0].Y), new P(138 + BesideIt, Ground[1].Y), "ex-floor")).Append(second.Behind);
        }
        var clock = $"dur=\"{total.ToString("0.##", CultureInfo.InvariantCulture)}s\" {(move.Phases[^1].Word == MoveWord.Hold ? "repeatCount=\"1\" fill=\"freeze\"" : "repeatCount=\"indefinite\"")}";
        s.Append("<g class=\"ex-move\">");
        var timing = $"keyTimes=\"{string.Join(';', times.Select(t => t.ToString("0.####", CultureInfo.InvariantCulture)))}\" {clock}";
        if (front is null)
        {
            Draw(s, bodies, works, move.Legs, isBare, timing);
        }
        else
        {
            var turns = Math.Max(1, (int)Math.Round(SecondsOfAView / total)); // whole movements, so that the change comes between two of them
            string View(string css, string values) => $"<g class=\"{css}\" opacity=\"{values[0]}\"><animate attributeName=\"opacity\" calcMode=\"discrete\" values=\"{values}\" keyTimes=\"0;0.5\" "
                + $"dur=\"{(2 * turns * total).ToString("0.##", CultureInfo.InvariantCulture)}s\" repeatCount=\"indefinite\"/>";
            s.Append(View("ex-view-side", "1;0"));
            Draw(s, bodies, works, move.Legs, isBare, timing);
            s.Append("</g>").Append(View("ex-view-front", "0;1"));
            Draw(s, frontBodies, works, Legs.Both, isBare, timing);
            s.Append("</g>");
        }
        if (second is not null)
        {
            Draw(s, [.. moments.Select(SecondAt)], works, second.Legs, isBare, timing, second.Between);
        }
        s.Append(move.Before);
        Words(s, move.Phases, total, clock, second is null ? left + (width / 2) : 160);
        s.Append("</g><g class=\"ex-still\">");
        Draw(s, [move.At(1)], works, move.Legs, isBare, null);
        s.Append(move.Before);
        if (second is not null)
        {
            Draw(s, [SecondAt(1)], works, second.Legs, isBare, null, second.Between);
        }
        s.Append("</g></svg>");
        return s.ToString();
    }

    private const string Shirt = "#2f7d95", Trousers = "#5b7690", Skin = "#d9a47e", Shoes = "#c8452f", Works = "#ff8a1f", Rope = "#8d7ab8", BallColour = "#a99bd0", Bag = "#7a8c4a", Iron = "#46545c";

    /// <summary>When each movement begins, in seconds, and at the end the length of all of them, so that the page can move the figure with the count of a routine.</summary>
    private static string Moves(Phase[] phases)
    {
        var at = 0.0;
        var begins = new List<double> { 0 };
        foreach (var phase in phases)
        {
            if (phase.From != phase.To && at > 0)
            {
                begins.Add(at);
            }
            at += phase.Seconds;
        }
        return string.Join(' ', begins.Append(at).Select(b => b.ToString("0.##", CultureInfo.InvariantCulture)));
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
