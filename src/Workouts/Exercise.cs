namespace Workouts;

/// <summary>
/// The exercises. The value is the public number that is written in links: it never changes and is never given to another
/// exercise. The names are stored by programs that use the library, so they don't change either. An exercise that was
/// published is never deleted: its texts, level, amounts and drawing may be corrected, and it may be marked
/// <see cref="Exercise.NotRecommended"/>. A different exercise gets a new number.
/// </summary>
public enum ExerciseId
{
    HeelRaise = 1,
    HeelRaiseBent = 2,
    HeelHold = 3,
    Hops = 4,
    JumpRope = 5,
    Squat = 6,
    SplitSquat = 7,
    HipHinge = 8,
    Bridge = 9,
    SideLegRaise = 10,
    Clamshell = 11,
    PelvicDrop = 12,
    /// <summary>Only the number is taken: its text has to be written and sourced for the general public first.</summary>
    PelvicFloor = 13,
    Plank = 14,
    SidePlank = 15,
    BirdDog = 16,
    AnkleRock = 17,
    HipFlexor = 18,
    LegSwing = 19,
    CatCow = 20,
    KneePlank = 21,
    KneeSidePlank = 22,
    SidePlankDip = 23,
    HeelTap = 24,
    CurlUp = 25,
    DeadBug = 26,
    LegLower = 27,
    HollowHold = 28,
    MountainClimber = 29,
    BackExtension = 30,
    Crunch = 31,
    LegsUpCrunch = 32,
    ObliqueCrunch = 33,
    HeelReach = 34,
    Bicycle = 35,
    KneeTuck = 36,
    ReverseCrunch = 37,
    SingleLegLower = 38,
    Scissors = 39,
    HeelRaiseBoth = 40,
    HipHingeTwo = 41,
    SingleLegBridge = 42,
    StepUp = 43,
    ReverseLunge = 44,
    SeatedTwist = 45,
    GobletSquat = 46,
    WeightedHinge = 47,
    BandSideWalk = 48,
    ToeReach = 49,
    BallLegCurl = 50,
    BallCrunch = 51,
    WeightedBridge = 52,
    WeightedHeelRaise = 53,
    WeightedTwist = 54,
    WeightedCrunch = 55,
    BandBridge = 56,
    BandSquat = 57,
    BallBridge = 58,
    BallPlank = 59,
    WallPushUp = 60,
    KneePushUp = 61,
    PushUp = 62,
    ShoulderTap = 63,
    PronePull = 64,
    PikePushUp = 65,
    BandPullApart = 66,
    BandRow = 67,
    BandPress = 68,
    BandCurl = 69,
    DumbbellRow = 70,
    DumbbellPress = 71,
    DumbbellCurl = 72,
    FloorPress = 73,
    SingleLegStand = 74,
    DiscBalance = 75,
    DiscSquat = 76,
    DiscBridge = 77,
    DiscPlank = 78,
    ChairBridge = 79,
    ChairCrunch = 80,
    ChairSingleBridge = 81,
    SitToStand = 82,
    ChairSplitSquat = 83,
    StepDown = 84,
    RollCalf = 85,
    RollThighBack = 86,
    RollThighFront = 87,
    RollGlute = 88,
    RollUpperBack = 89,
    BallFoot = 90,
    BallGlute = 91,
    BallUpperBack = 92,
    HamstringStretch = 93,
    ChildPose = 94,
    RopeBeside = 95,
    RopeRun = 96,
    RopeFrontBack = 97,
    RopeHighKnees = 98,
    RopeOneLeg = 99,
    DeadHang = 100,
    ScapularPull = 101,
    LowBarRow = 102,
    NegativePullUp = 103,
    ChinUp = 104,
    PullUp = 105,
    HangingKneeRaise = 106,
    BarSupport = 107,
    NegativeDip = 108,
    Dip = 109,
    SupportKneeRaise = 110,
    BenchPushUp = 111,
    BenchStepUp = 112,
    ChestStretch = 113,
    BackRotation = 114,
    WallSlide = 115,
    SideStretch = 116,
    InnerThighStretch = 117,
    GluteStretch = 118,
    ThighFrontStretch = 119,
    CalfStretch = 120,
    MarchInPlace = 121,
    JogInPlace = 122,
    ButtKicks = 123,
    HighKnees = 124,
    SkipInPlace = 125,
    NarrowPushUp = 126,
    FeetUpPushUp = 127,
    PlankUpDown = 128,
    ReversePlank = 129,
    ProneRaise = 130,
    BackpackRow = 131,
    BackpackPress = 132,
    BackpackCurl = 133,
    BandPullUp = 134,
    LSit = 135,
    SupportedPistol = 136,
    DumbbellRowBoth = 137,
    SideRaise = 138,
    WallCrunch = 139,
    WallTwist = 140,
    WallMarch = 141,
    WallToeReach = 142,
    WallSway = 143,
    WallSideReach = 144,
    SitLegsOver = 145,
    SitOpenClose = 146,
    SitKneesIn = 147,
    SitCircles = 148,
    Boat = 149,
    BandTurnOut = 150,
    BladePushUp = 151,
    BellySwim = 152,
    ArrowOnToes = 153,
    CrawlArms = 154,
    JumpingJack = 155,
    StepJack = 156,
    SplitJack = 157,
    CrossJack = 158,
    StandingCross = 159,
    BearCrawl = 160,
    CrabWalk = 161,
    LizardCrawl = 162,
    BoardBalance = 163,
    BoardQuarterTurn = 164,
    BoardHalfTurn = 165,
    BoardSpin = 166,
    WheelHold = 167,
    WheelShort = 168,
    WheelRollout = 169,
    WheelDiagonal = 170,
    PlankReach = 171,
    WristRaise = 172,
    ForearmStretch = 173,
    KneeToElbowPushUp = 174,
    PushUpReach = 175,
}

public enum ExerciseGroup
{
    Calf,
    Legs,
    Pelvis,
    Core,
    Mobility,
    Upper,
}

/// <summary>What has to be at home for an exercise. A wall and a mat don't count.</summary>
public enum Equipment
{
    /// <summary>One low step that doesn't move.</summary>
    Step,
    /// <summary>A large exercise ball.</summary>
    Ball,
    Dumbbells,
    /// <summary>A short closed band for around the legs.</summary>
    Loop,
    Rope,
    /// <summary>A long band, open or closed, for the arms.</summary>
    Band,
    /// <summary>A round cushion with air in it, for balance.</summary>
    Disc,
    /// <summary>One that doesn't move, against a wall.</summary>
    Chair,
    /// <summary>A foam roller.</summary>
    Roller,
    /// <summary>A tennis ball, or another small one.</summary>
    SmallBall,
    /// <summary>A firm bar to hang from.</summary>
    PullUpBar,
    /// <summary>Two firm bars, or a low one to lie under.</summary>
    ParallelBars,
    /// <summary>A firm one outside, about as high as the knee.</summary>
    Bench,
    /// <summary>A closed one, with a few books or bottles in it.</summary>
    Backpack,
    /// <summary>A small curved board for one foot, that turns on a smooth floor.</summary>
    SpinBoard,
    /// <summary>An ab wheel: a small wheel with a handle on each side.</summary>
    Wheel,
}

public enum SideRule
{
    /// <summary>Both sides work together.</summary>
    None,
    /// <summary>The sides change at every repetition.</summary>
    Alternate,
    /// <summary>One side, then the other: by time, the clock says when half of it is over.</summary>
    Halfway,
}

/// <summary>A text in both languages. One of them alone doesn't compile.</summary>
public sealed record Text(string En, string He);

public sealed record Exercise(ExerciseId Id, ExerciseGroup Group, int Level, SideRule Side)
{
    public const int MaxLevel = 5;

    /// <summary>A usual amount to start with, for a program that plans in sets.</summary>
    public required int Sets { get; init; }
    /// <summary>Seconds when <see cref="IsTime"/>, else repetitions (of each side, when there are sides).</summary>
    public required int Amount { get; init; }
    public bool IsTime { get; init; }
    /// <summary>One set by the clock, both sides together. Repetitions become a time in which they are done slowly, and a few hard ones a short time.</summary>
    public int Seconds => (IsTime ? Amount : Amount switch { <= 4 => 20, <= 6 => 30, _ => Side == SideRule.Halfway ? 30 : 40 }) * (Side == SideRule.Halfway ? 2 : 1);
    /// <summary>Held without moving, so a drawing that goes up and down would mislead while the clock runs.</summary>
    public bool IsHeld { get; init; }
    /// <summary>What it can't be done without.</summary>
    public IReadOnlyList<Equipment> Needs { get; init; } = [];
    public const int MaxRevision = 99;

    /// <summary>
    /// Goes up by one when a person with an old link should know of a change: the exercise changed in a way that matters, or
    /// isn't recommended any more. A link keeps the revision its maker saw, so only what is newer than that is shown.
    /// </summary>
    public int Revision { get; init; }
    /// <summary>What changed in the last revision.</summary>
    public Text? Changed { get; init; }
    /// <summary>Why it isn't recommended any more; null for all the others. It is not proposed, but links that have it still work.</summary>
    public Text? NotRecommended { get; init; }
    /// <summary>The newer exercise to do instead of one that isn't recommended.</summary>
    public ExerciseId? ReplacedBy { get; init; }

    public required Text Name { get; init; }
    public required Text Why { get; init; }
    /// <summary>For whom it fits, and what it needs.</summary>
    public required Text Who { get; init; }
    public required IReadOnlyList<Text> How { get; init; }
    public required Text Watch { get; init; }
    /// <summary>How to make this exercise easier, and harder when there is a point in it.</summary>
    public required Text MakeEasier { get; init; }
    public Text? MakeHarder { get; init; }

    /// <summary>Another exercise of the list, when this one is too hard or too easy.</summary>
    public ExerciseId? Easier { get; init; }
    public ExerciseId? Harder { get; init; }
}
