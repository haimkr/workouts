using System.Globalization;
using System.Xml.Linq;

namespace Workouts.Tests;

public class ExerciseTests
{
    /// <summary>A copy on purpose. Adding a line is fine; changing or removing one breaks links that were already sent.</summary>
    private const string Published = """
        1 HeelRaise, 2 HeelRaiseBent, 3 HeelHold, 4 Hops, 5 JumpRope, 6 Squat, 7 SplitSquat, 8 HipHinge, 9 Bridge, 10 SideLegRaise,
        11 Clamshell, 12 PelvicDrop, 13 PelvicFloor, 14 Plank, 15 SidePlank, 16 BirdDog, 17 AnkleRock, 18 HipFlexor, 19 LegSwing, 20 CatCow,
        21 KneePlank, 22 KneeSidePlank, 23 SidePlankDip, 24 HeelTap, 25 CurlUp, 26 DeadBug, 27 LegLower, 28 HollowHold, 29 MountainClimber, 30 BackExtension,
        31 Crunch, 32 LegsUpCrunch, 33 ObliqueCrunch, 34 HeelReach, 35 Bicycle, 36 KneeTuck, 37 ReverseCrunch, 38 SingleLegLower, 39 Scissors, 40 HeelRaiseBoth,
        41 HipHingeTwo, 42 SingleLegBridge, 43 StepUp, 44 ReverseLunge, 45 SeatedTwist, 46 GobletSquat, 47 WeightedHinge, 48 BandSideWalk, 49 ToeReach, 50 BallLegCurl, 51 BallCrunch, 52 WeightedBridge, 53 WeightedHeelRaise, 54 WeightedTwist, 55 WeightedCrunch, 56 BandBridge, 57 BandSquat, 58 BallBridge, 59 BallPlank, 60 WallPushUp, 61 KneePushUp, 62 PushUp, 63 ShoulderTap, 64 PronePull, 65 PikePushUp, 66 BandPullApart, 67 BandRow, 68 BandPress, 69 BandCurl, 70 DumbbellRow, 71 DumbbellPress, 72 DumbbellCurl, 73 FloorPress, 74 SingleLegStand, 75 DiscBalance, 76 DiscSquat, 77 DiscBridge, 78 DiscPlank, 79 ChairBridge, 80 ChairCrunch, 81 ChairSingleBridge, 82 SitToStand, 83 ChairSplitSquat, 84 StepDown, 85 RollCalf, 86 RollThighBack, 87 RollThighFront, 88 RollGlute, 89 RollUpperBack, 90 BallFoot, 91 BallGlute, 92 BallUpperBack, 93 HamstringStretch, 94 ChildPose, 95 RopeBeside, 96 RopeRun, 97 RopeFrontBack, 98 RopeHighKnees, 99 RopeOneLeg, 100 DeadHang, 101 ScapularPull, 102 LowBarRow, 103 NegativePullUp, 104 ChinUp, 105 PullUp, 106 HangingKneeRaise, 107 BarSupport, 108 NegativeDip, 109 Dip, 110 SupportKneeRaise, 111 BenchPushUp, 112 BenchStepUp,
        113 ChestStretch, 114 BackRotation, 115 WallSlide, 116 SideStretch, 117 InnerThighStretch, 118 GluteStretch, 119 ThighFrontStretch, 120 CalfStretch, 121 MarchInPlace, 122 JogInPlace, 123 ButtKicks, 124 HighKnees, 125 SkipInPlace,
        126 NarrowPushUp, 127 FeetUpPushUp, 128 PlankUpDown, 129 ReversePlank, 130 ProneRaise, 131 BackpackRow, 132 BackpackPress, 133 BackpackCurl, 134 BandPullUp, 135 LSit, 136 SupportedPistol, 137 DumbbellRowBoth, 138 SideRaise,
        139 WallCrunch, 140 WallTwist, 141 WallMarch, 142 WallToeReach, 143 WallSway, 144 WallSideReach,
        145 SitLegsOver, 146 SitOpenClose, 147 SitKneesIn, 148 SitCircles, 149 Boat,
        150 BandTurnOut, 151 BladePushUp, 152 BellySwim, 153 ArrowOnToes, 154 CrawlArms,
        155 JumpingJack, 156 StepJack, 157 SplitJack, 158 CrossJack, 159 StandingCross, 160 BearCrawl, 161 CrabWalk, 162 LizardCrawl,
        163 BoardBalance, 164 BoardQuarterTurn, 165 BoardHalfTurn, 166 BoardSpin,
        167 WheelHold, 168 WheelShort, 169 WheelRollout, 170 WheelDiagonal,
        171 PlankReach, 172 WristRaise, 173 ForearmStretch, 174 KneeToElbowPushUp, 175 PushUpReach
        """;

    [Fact]
    public void Numbers_and_names_never_change() =>
        Assert.Equal(Published.Split([',', '\n'], StringSplitOptions.TrimEntries | StringSplitOptions.RemoveEmptyEntries), Enum.GetValues<ExerciseId>().Select(e => $"{(int)e} {e}"));

    [Fact]
    public void Every_exercise_is_in_the_library_once_except_the_one_that_waits_for_its_text() =>
        Assert.Equal(Enum.GetValues<ExerciseId>().Where(e => e != ExerciseId.PelvicFloor), Exercises.All.Select(e => e.Id));

    [Fact]
    public void Every_text_is_there_in_both_languages()
    {
        foreach (var e in Exercises.All)
        {
            Assert.InRange(e.How.Count, 3, 5);
            Text?[] texts = [e.Name, e.Why, e.Who, e.Watch, e.MakeEasier, e.MakeHarder, e.Changed, e.NotRecommended, .. e.How];
            foreach (var text in texts.OfType<Text>())
            {
                Assert.True(text.En.Any(char.IsAsciiLetter) && !text.En.Any(IsHebrew), $"{e.Id}: {text.En}");
                Assert.True(text.He.Any(IsHebrew), $"{e.Id}: {text.He}");
            }
        }

        static bool IsHebrew(char c) => c is >= 'א' and <= 'ת';
    }

    [Fact]
    public void The_easier_and_the_harder_exercise_really_are()
    {
        foreach (var e in Exercises.All)
        {
            Assert.InRange(e.Level, 1, Exercise.MaxLevel);
            Assert.True(e.Easier is not { } a || (a != e.Id && Exercises.Get(a).Level <= e.Level), $"{e.Id}: easier");
            Assert.True(e.Harder is not { } b || (b != e.Id && Exercises.Get(b).Level >= e.Level), $"{e.Id}: harder");
            Assert.True(!e.IsHeld || e.IsTime, $"{e.Id}: held, so by time");
        }
    }

    [Fact]
    public void A_replacement_is_a_recommended_exercise_and_only_for_one_that_is_not() => Assert.All(Exercises.All, e =>
    {
        Assert.InRange(e.Revision, 0, Exercise.MaxRevision);
        Assert.True(e.Revision > 0 == (e.Changed is not null || e.NotRecommended is not null), $"{e.Id}: a revision and its reason come together");
        Assert.True(e.ReplacedBy is null || e.NotRecommended is not null, $"{e.Id}: replaced without a reason");
        Assert.True(e.ReplacedBy is not { } r || (r != e.Id && Exercises.Get(r).NotRecommended is null), $"{e.Id}: replacement");
        Assert.True(new[] { e.Easier, e.Harder }.OfType<ExerciseId>().All(n => Exercises.Get(n).NotRecommended is null), $"{e.Id}: leads to one that isn't recommended");
    });

    [Fact]
    public void Every_drawing_is_whole_and_stays_inside_its_frame()
    {
        foreach (var e in Exercises.All)
        {
            var svg = XDocument.Parse(Drawing.Svg(e.Id)).Root!;
            var moving = svg.Descendants("animate").ToList();
            Assert.NotEmpty(moving);
            var frame = svg.Attribute("viewBox")!.Value.Split(' ').Select(Number).ToList();
            foreach (var a in moving)
            {
                var times = a.Attribute("keyTimes")!.Value.Split(';').Select(Number).ToList();
                var values = a.Attribute("values")!.Value.Split(';');
                Assert.Equal(times.Count, values.Length); // else the browser doesn't move it
                Assert.Equal(0, times[0]);
                Assert.Equal(times.Order(), times);
                if (a.Attribute("attributeName")!.Value == "points")
                {
                    Assert.Equal(1, times[^1]);
                    if (e.IsHeld)
                    {
                        Assert.Equal(("1", "freeze"), (a.Attribute("repeatCount")!.Value, a.Attribute("fill")!.Value)); // up once, and it stays
                    }
                    else
                    {
                        Assert.Equal("indefinite", a.Attribute("repeatCount")!.Value);
                        Assert.Equal(values[0], values[^1]); // no jump when it starts again
                    }
                    foreach (var p in values.SelectMany(v => v.Split(' ')).Select(p => p.Split(',')))
                    {
                        Assert.InRange(Number(p[0]), frame[0], frame[0] + frame[2]);
                        Assert.InRange(Number(p[1]), frame[1], 146);
                    }
                }
            }
        }

        static double Number(string s) => double.Parse(s, CultureInfo.InvariantCulture);
    }

    /// <summary>The page puts a drawing in as markup, so only what a drawing needs may be in it.</summary>
    [Fact]
    public void A_drawing_has_no_script_link_style_or_words()
    {
        string[] elements = ["svg", "g", "line", "rect", "polyline", "path", "ellipse", "text", "animate", "animateTransform"];
        string[] attributes = ["class", "data-exercise", "data-word", "data-moves", "viewBox", "aria-hidden", "x", "y", "x1", "y1", "x2", "y2", "rx", "ry", "cx", "cy", "width", "height", "stroke", "stroke-width", "stroke-linejoin", "fill", "points", "d", "transform", "opacity",
            "attributeName", "type", "calcMode", "values", "keyTimes", "dur", "repeatCount"];
        foreach (var e in Exercises.All)
        {
            var svg = XDocument.Parse(Drawing.Svg(e.Id)).Root!;
            Assert.All(svg.DescendantsAndSelf(), x => Assert.Contains(x.Name.ToString(), elements));
            Assert.All(svg.DescendantsAndSelf().Attributes(), a => Assert.Contains(a.Name.ToString(), attributes));
            var moves = svg.Attribute("data-moves")!.Value.Split(' ').Select(m => double.Parse(m, System.Globalization.CultureInfo.InvariantCulture)).ToList(); // the page reads them as numbers
            Assert.True(moves.Count > 1 && moves[0] == 0 && moves.Zip(moves.Skip(1)).All(m => m.First < m.Second));
            Assert.Equal("", svg.Value);
            Assert.All(svg.Descendants("text"), t => Assert.True(Enum.TryParse<MoveWord>(t.Attribute("data-word")!.Value, out _)));
        }
    }

    [Fact]
    public void A_warm_up_is_easy_movement_that_needs_nothing()
    {
        var suits = Exercises.All.Where(e => WarmUps.Of(e.Id).Count > 0).ToList();
        Assert.All(suits, e => Assert.True(e.Needs.Count == 0 && !e.IsHeld && e.Level <= 3 && e.NotRecommended is null));
        // Of every kind some easy ones, more than a warm-up takes, so it can change.
        Assert.All(Enum.GetValues<WarmUpFor>(), kind => Assert.True(suits.Count(e => e.Level <= 2 && WarmUps.Of(e.Id).Contains(kind)) >= (kind == WarmUpFor.Moving ? 2 : 3)));
    }
}
