// Next, React
import { FC, useState, useEffect } from 'react';
import pkg from '../../../package.json';

// ❌ DO NOT EDIT ANYTHING ABOVE THIS LINE

export const HomeView: FC = () => {
  return (
    <div className="flex min-h-screen flex-col bg-black text-white">
      {/* HEADER – fake Scrolly feed tabs */}
      <header className="flex items-center justify-center border-b border-white/10 py-3">
        <div className="flex items-center gap-2 rounded-full bg-white/5 px-2 py-1 text-[11px]">
          <button className="rounded-full bg-slate-900 px-3 py-1 font-semibold text-white">
            Feed
          </button>
          <button className="rounded-full px-3 py-1 text-slate-400">
            Casino
          </button>
          <button className="rounded-full px-3 py-1 text-slate-400">
            Kids
          </button>
        </div>
      </header>

      {/* MAIN – central game area (phone frame) */}
      <main className="flex flex-1 items-center justify-center px-4 py-3">
        <div className="relative aspect-[9/16] w-full max-w-sm overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 shadow-[0_0_40px_rgba(56,189,248,0.35)]">
          {/* Fake “feed card” top bar inside the phone */}
          <div className="flex items-center justify-between px-3 py-2 text-[10px] text-slate-400">
            <span className="rounded-full bg-white/5 px-2 py-1 text-[9px] uppercase tracking-wide">
              Scrolly Game
            </span>
            <span className="text-[9px] opacity-70">#NoCodeJam</span>
          </div>

          {/* The game lives INSIDE this phone frame */}
          <div className="flex h-[calc(100%-26px)] flex-col items-center justify-start px-3 pb-3 pt-1">
            <GameSandbox />
          </div>
        </div>
      </main>

      {/* FOOTER – tiny version text */}
      <footer className="flex h-5 items-center justify-center border-t border-white/10 px-2 text-[9px] text-slate-500">
        <span>Scrolly · v{pkg.version}</span>
      </footer>
    </div>
  );
};

// ✅ THIS IS THE ONLY PART YOU EDIT FOR THE JAM
// Replace this entire GameSandbox component with the one AI generates.
// Keep the name `GameSandbox` and the `FC` type.

const GameSandbox: FC = () => {
  const LEVELS = [
    { greens: 10, redSpeed: 1, redInterval: 2500 },
    { greens: 12, redSpeed: 1, redInterval: 2200 },
    { greens: 14, redSpeed: 2, redInterval: 2000 },
    { greens: 16, redSpeed: 2, redInterval: 1800 },
    { greens: 18, redSpeed: 3, redInterval: 1600 },
    { greens: 20, redSpeed: 4, redInterval: 1400 },
    { greens: 22, redSpeed: 4, redInterval: 1200 },
    { greens: 25, redSpeed: 4, redInterval: 1100 },
    { greens: 28, redSpeed: 5, redInterval: 1000 },
    { greens: 30, redSpeed: 5, redInterval: 800 },
  ];

  const [started, setStarted] = useState(false);
  const [level, setLevel] = useState(0);
  const [greens, setGreens] = useState(0);
  const [strikes, setStrikes] = useState(0);
  const [reds, setReds] = useState<{ x: number; y: number; id: number }[]>([]);
  const [greensOrbs, setGreensOrbs] = useState<{ x: number; y: number; id: number }[]>([]);
  const [rocketX, setRocketX] = useState(50);
  const [gameOver, setGameOver] = useState(false);
  const [levelComplete, setLevelComplete] = useState(false);
  const [moonShards, setMoonShards] = useState<number>(() => {
    if (typeof window === "undefined") return 0;
    return Number(localStorage.getItem("moonShards") || 0);
  });

  const levelConfig = LEVELS[level];

  useEffect(() => {
    if (!started || gameOver || levelComplete) return;

    const redSpawner = setInterval(() => {
      setReds((r) => [
        ...r,
        { x: Math.random() * 90, y: 0, id: Date.now() },
      ]);
    }, levelConfig.redInterval);

    const greenSpawner = setInterval(() => {
      setGreensOrbs((g) => [
        ...g,
        { x: Math.random() * 90, y: 0, id: Date.now() + 1 },
      ]);
    }, 1500);

    return () => {
      clearInterval(redSpawner);
      clearInterval(greenSpawner);
    };
  }, [started, gameOver, levelComplete, level]);

  useEffect(() => {
    if (!started || gameOver || levelComplete) return;

    const tick = setInterval(() => {
      setReds((r) =>
        r
          .map((o) => ({ ...o, y: o.y + levelConfig.redSpeed }))
          .filter((o) => o.y < 100)
      );
      setGreensOrbs((g) =>
        g
          .map((o) => ({ ...o, y: o.y + 1 }))
          .filter((o) => o.y < 100)
      );
    }, 50);

    return () => clearInterval(tick);
  }, [started, gameOver, levelComplete, level]);

  useEffect(() => {
    reds.forEach((o) => {
      if (Math.abs(o.x - rocketX) < 5 && o.y > 85) {
        setReds((r) => r.filter((x) => x.id !== o.id));
        setStrikes((s) => s + 1);
      }
    });

    greensOrbs.forEach((o) => {
      if (Math.abs(o.x - rocketX) < 5 && o.y > 85) {
        setGreensOrbs((g) => g.filter((x) => x.id !== o.id));
        setGreens((c) => c + 1);
      }
    });
  }, [reds, greensOrbs, rocketX]);

  useEffect(() => {
    if (strikes >= 3) setGameOver(true);
  }, [strikes]);

  useEffect(() => {
    if (greens >= levelConfig.greens) setLevelComplete(true);
  }, [greens]);

  const resetLevel = () => {
    setGreens(0);
    setStrikes(0);
    setReds([]);
    setGreensOrbs([]);
    setGameOver(false);
    setLevelComplete(false);
  };

  const nextLevel = () => {
    if (level === 9) {
      const next = moonShards + 1;
      setMoonShards(next);
      localStorage.setItem("moonShards", String(next));
      setStarted(false);
      setLevel(0);
    } else {
      setLevel((l) => l + 1);
      resetLevel();
    }
  };

  return (
    <div className="w-full max-w-sm mx-auto bg-black text-white rounded-xl overflow-hidden aspect-[9/16] flex flex-col items-center justify-between p-4">
      {!started && (
        <div className="flex flex-col items-center justify-center h-full text-center space-y-4">
          <h1 className="text-2xl font-bold">🚀 Journey to the Moon</h1>
          <p className="text-sm">
            Drag the control below to guide your rocket and collect green boosts.
            Avoid the reds! Reach the moon to earn Moon Shards.
          </p>
          <button
            onClick={() => {
              resetLevel();
              setStarted(true);
            }}
            className="bg-green-500 px-6 py-2 rounded-full text-black font-bold"
          >
            START
          </button>
        </div>
      )}

      {started && (
        <>
          <div className="w-full flex justify-between text-xs">
            <div>Greens: {greens} / {levelConfig.greens}</div>
            <div>🌙 {moonShards}</div>
            <div>{"📉".repeat(strikes)}</div>
          </div>

          <div className="relative w-full flex-1 bg-gradient-to-b from-gray-900 to-black rounded-lg overflow-hidden">
            <div
              className="absolute bottom-2 text-xl"
              style={{ left: `${rocketX}%`, transform: "translateX(-50%)" }}
            >
              🚀
            </div>

            {reds.map((o) => (
              <div
                key={o.id}
                className="absolute text-lg"
                style={{ left: `${o.x}%`, top: `${o.y}%` }}
              >
                🔴
              </div>
            ))}

            {greensOrbs.map((o) => (
              <div
                key={o.id}
                className="absolute text-lg"
                style={{ left: `${o.x}%`, top: `${o.y}%` }}
              >
                🟢
              </div>
            ))}
          </div>

          {(gameOver || levelComplete) && (
            <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center text-center space-y-3">
              {gameOver && (
                <>
                  <h2 className="text-xl">❌ Mission Failed</h2>
                  <p>You were hit 3 times. Try again!</p>
                  <button onClick={resetLevel} className="bg-red-500 px-4 py-2 rounded-full">
                    Restart Level
                  </button>
                </>
              )}

              {levelComplete && (
                <>
                  <h2 className="text-xl">🌕 Level {level + 1} Complete!</h2>
                  <p>{level === 9 ? "You've reached the moon!" : "Get ready for the next challenge."}</p>
                  <button onClick={nextLevel} className="bg-green-500 px-4 py-2 rounded-full text-black">
                    {level === 9 ? "Restart Journey" : "Next Level"}
                  </button>
                </>
              )}
            </div>
          )}

          <div
            className="w-full h-12 bg-gray-700 rounded-full relative mt-2"
            onMouseMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              setRocketX(Math.min(100, Math.max(0, ((e.clientX - rect.left) / rect.width) * 100)));
            }}
            onTouchMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              setRocketX(
                Math.min(
                  100,
                  Math.max(0, ((e.touches[0].clientX - rect.left) / rect.width) * 100)
                )
              );
            }}
          >
            <div
              className="absolute top-1/2 -translate-y-1/2 w-8 h-8 bg-white rounded-full"
              style={{ left: `${rocketX}%`, transform: "translate(-50%, -50%)" }}
            />
          </div>
        </>
      )}
    </div>
  );
};


