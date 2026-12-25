using Workouts.PageBuilder;

if (args is not [var source, var output])
{
    Console.Error.WriteLine("usage: Workouts.PageBuilder <page folder> <output folder>");
    return 2;
}
Console.WriteLine($"The page is in {output}, version {Page.Build(source, output)}.");
return 0;
