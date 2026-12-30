using FM27Access.Plugin.Server;
using Xunit;

namespace FM27Access.Tests;

public class MainThreadDispatcherTests
{
    private static int QueuedWorkCount()
    {
        var queue=typeof(MainThreadDispatcher).GetField("_queue",
            System.Reflection.BindingFlags.Static|System.Reflection.BindingFlags.NonPublic)!.GetValue(null)!;
        return (int)queue.GetType().GetProperty("Count")!.GetValue(queue)!;
    }

    [Fact]
    public async Task StoppingReleasesAlreadyQueuedCallerWithoutAnotherUnityFrame()
    {
        MainThreadDispatcher.Stopped=false;
        MainThreadDispatcher.Drain();
        bool executed=false;
        var caller=Task.Run(()=>MainThreadDispatcher.Invoke(()=>executed=true,10000));
        try
        {
            Assert.True(SpinWait.SpinUntil(()=>QueuedWorkCount()>0,2000),"Actual dispatcher work was enqueued");
            MainThreadDispatcher.Stopped=true;
            Assert.Same(caller,await Task.WhenAny(caller,Task.Delay(1000)));
            var error=await Assert.ThrowsAsync<InvalidOperationException>(async()=>await caller);
            Assert.Contains("mod has stopped",error.Message);
            Assert.Equal(0,QueuedWorkCount());
            Assert.False(executed);
        }
        finally
        {
            // A failing old implementation must still release its real worker.
            MainThreadDispatcher.Drain();
            try{await caller;}catch(InvalidOperationException){}
            MainThreadDispatcher.Stopped=false;
        }
    }

    [Fact]
    public async Task StopAndConcurrentProducersCannotRetainOrExecutePendingCommands()
    {
        MainThreadDispatcher.Stopped=false;
        MainThreadDispatcher.Drain();
        int executed=0;
        var callers=Enumerable.Range(0,16).Select(_=>Task.Run(()=>Record.Exception(()=>
            MainThreadDispatcher.Invoke(()=>Interlocked.Increment(ref executed),10000)))).ToArray();
        try
        {
            Assert.True(SpinWait.SpinUntil(()=>QueuedWorkCount()>0,2000));
            MainThreadDispatcher.Stopped=true;
            var errors=await Task.WhenAll(callers).WaitAsync(TimeSpan.FromSeconds(2));
            Assert.All(errors,error=>Assert.Contains("mod has stopped",Assert.IsType<InvalidOperationException>(error).Message));
            Assert.Equal(0,QueuedWorkCount());
            Assert.Equal(0,executed);
        }
        finally
        {
            MainThreadDispatcher.Drain();
            await Task.WhenAll(callers);
            MainThreadDispatcher.Stopped=false;
        }
    }

    [Fact]
    public async Task TimedOutCommandsReleaseTheirQueueEntriesWithoutAnotherFrame()
    {
        MainThreadDispatcher.Drain();
        int executed = 0;
        try
        {
            await Task.Factory.StartNew(() =>
            {
                for (int i = 0; i < 128; i++)
                    Assert.Throws<TimeoutException>(() =>
                        MainThreadDispatcher.Invoke(() => Interlocked.Increment(ref executed), 0));
            }, CancellationToken.None, TaskCreationOptions.LongRunning, TaskScheduler.Default);
            Assert.Equal(0, QueuedWorkCount());
        }
        finally
        {
            MainThreadDispatcher.Drain();
        }
        Assert.Equal(0, executed);
    }

    [Fact]
    public async Task TimeoutBetweenTwoLiveCommandsPreservesTheirOrderAndResults()
    {
        MainThreadDispatcher.Drain();
        var order = new List<int>();
        Task<int> Enqueue(int id) => Task.Factory.StartNew(
            () => MainThreadDispatcher.Invoke(() => { order.Add(id); return id; }, 10000),
            CancellationToken.None, TaskCreationOptions.LongRunning, TaskScheduler.Default);

        try
        {
            var first = Enqueue(1);
            Assert.True(SpinWait.SpinUntil(() => QueuedWorkCount() == 1, 2000));
            await Task.Factory.StartNew(() =>
            {
                Assert.Throws<TimeoutException>(() => MainThreadDispatcher.Invoke(() => 3, 0));
                Assert.Throws<ArgumentOutOfRangeException>(() => MainThreadDispatcher.Invoke(() => 4, -2));
            }, CancellationToken.None, TaskCreationOptions.LongRunning, TaskScheduler.Default);
            Assert.Equal(1, QueuedWorkCount());
            var second = Enqueue(2);
            Assert.True(SpinWait.SpinUntil(() => QueuedWorkCount() == 2, 2000));
            MainThreadDispatcher.Drain();
            Assert.Equal(new[] { 1, 2 }, await Task.WhenAll(first, second));
            Assert.Equal(new[] { 1, 2 }, order);
        }
        finally
        {
            MainThreadDispatcher.Drain();
        }
    }

    [Fact]
    public void StoppedDispatcherRejectsWorkEvenOnItsFormerMainThread()
    {
        MainThreadDispatcher.Drain();
        bool executed = false;
        MainThreadDispatcher.Stopped = true;
        try
        {
            var error = Assert.Throws<InvalidOperationException>(() =>
                MainThreadDispatcher.Invoke(() => executed = true));
            Assert.Contains("mod has stopped", error.Message);
            MainThreadDispatcher.Drain();
            Assert.False(executed);
        }
        finally { MainThreadDispatcher.Stopped = false; }
    }
}
