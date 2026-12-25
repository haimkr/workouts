namespace Workouts;

/// <summary>The proposed belly and core workout of the day: the ready ones in turn, and after <see cref="CycleDays"/> days they start again.</summary>
public static class DailyCore
{
    public static int CycleDays => Enum.GetValues<CoreFocus>().Length;

    /// <param name="day">The day by the person's own clock.</param>
    public static CoreFocus FocusOn(DateOnly day) => (CoreFocus)(day.DayNumber % CycleDays);

    /// <param name="day">The day by the person's own clock.</param>
    public static Workout On(DateOnly day, WorkoutLevel level, int rounds = 1) => ReadyCore.Of(FocusOn(day), level, rounds);
}
