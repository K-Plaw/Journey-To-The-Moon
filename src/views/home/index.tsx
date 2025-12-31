// Next, React
import { FC, useState } from 'react';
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

import { useEffect, useRef } from 'react';
const GameSandbox: FC = () => {
  const [showHelp, setShowHelp] = useState(false);
  
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [soundOn, setSoundOn] = useState(false);

  const toggleSound = () => {
  if (!audioRef.current) return;

  if (soundOn) {
    audioRef.current.pause();
  } else {
    audioRef.current.volume = 0.3;
    audioRef.current.play().catch(() => {
      // silently fail if browser blocks
    });
  }

  setSoundOn(!soundOn);
};

const tapFeedback = () => {
  if (navigator.vibrate) {
    navigator.vibrate(20);
  }
};


const helpSwipeStartY = useRef<number | null>(null);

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
  const [paused, setPaused] = useState(false);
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
    if (!started || paused || gameOver || levelComplete) return;

    const redSpawner = setInterval(() => {
      setReds((r) => [...r, { x: Math.random() * 90, y: 0, id: Date.now() }]);
    }, levelConfig.redInterval);

    const greenSpawner = setInterval(() => {
      setGreensOrbs((g) => [...g, { x: Math.random() * 90, y: 0, id: Date.now() + 1 }]);
    }, 1500);

    return () => {
      clearInterval(redSpawner);
      clearInterval(greenSpawner);
    };
  }, [started, paused, gameOver, levelComplete, level]);

  useEffect(() => {
    if (!started || paused || gameOver || levelComplete) return;



    
    const tick = setInterval(() => {
      setReds((r) =>
        r
          .map((o) => {
            const wobble = level > 6 ? Math.sin(o.y / 5) * 2 : 0;
            return { ...o, y: o.y + levelConfig.redSpeed, x: o.x + wobble };
          })
          .filter((o) => o.y < 100)
      );

      setGreensOrbs((g) =>
        g.map((o) => ({ ...o, y: o.y + 1 })).filter((o) => o.y < 100)
      );
    }, 50);

    return () => clearInterval(tick);
  }, [started, paused, gameOver, levelComplete, level]);

  useEffect(() => {
    if (paused) return;

    const H = 10;
    const V_MIN = 78;
    const V_MAX = 95;

    const hitReds = reds.filter(
      (o) => Math.abs(o.x - rocketX) < H && o.y >= V_MIN && o.y <= V_MAX
    );

    const hitGreens = greensOrbs.filter(
      (o) => Math.abs(o.x - rocketX) < H && o.y >= V_MIN && o.y <= V_MAX
    );

    if (hitReds.length) {
      setReds((r) => r.filter((o) => !hitReds.some((h) => h.id === o.id)));
      setStrikes((s) => s + hitReds.length);
    }

    if (hitGreens.length) {
      setGreensOrbs((g) => g.filter((o) => !hitGreens.some((h) => h.id === o.id)));
      setGreens((c) => c + hitGreens.length);
    }
  }, [reds, greensOrbs, rocketX, paused]);

  useEffect(() => {
    if (strikes >= 3) setGameOver(true);
  }, [strikes]);

  useEffect(() => {
    if (greens >= levelConfig.greens) setLevelComplete(true);
  }, [greens]);

   useEffect(() => {
  if (showHelp || paused || gameOver || levelComplete) {
    document.body.style.overflow = "hidden";
  } else {
    document.body.style.overflow = "";
  }
}, [showHelp, paused, gameOver, levelComplete]);

  const resetLevel = () => {
    setGreens(0);
    setStrikes(0);
    setReds([]);
    setGreensOrbs([]);
    setGameOver(false);
    setLevelComplete(false);
    setPaused(false);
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
    <>
      <style>{`
        .game-root {
          width: 100%;
          height: 100vh;
          background: black;
          display: flex;
          justify-content: center;
          align-items: center;
        }
        .game-canvas {
          width: 360px;
          height: 640px;
          background: #3b2f1c;
          position: relative;
          overflow: hidden;
          border-radius: 16px;
        }


        .start-screen {
          position: absolute;
          inset: 0;
          background: #3b2f1c;
          overflow: hidden;
        }

        .stars-bg {
          position: absolute;
          inset: 0;
          background-image: url('https://www.dropbox.com/scl/fi/s9adurnt9rxw9yguc2w91/start-bg-starry.jpg?rlkey=zmvi3udwgqcrhpxyc13mldduj&st=fzm9y9vl&raw=1');
          background-size: cover;
          background-position: center;
          opacity: 0.35;
        }

        .moon {
          width: 280px;
          height: 280px;
          position: absolute;
          top: 140px;
          left: 50%;
          transform: translateX(-50%);
          background-size: cover;
          background-position: center;
          border-radius: 50%;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          z-index: 2;
        }

        .moon-title {
          font-size: 28px;
          font-weight: bold;
          color: #3b2f1c;
          line-height: 1.2;
          margin-top: 40px;
          margin-bottom: 20px;
        }


        .title-rocket {
          position: absolute;
          left: -40px;
          top: 30px;
          width: 120px;
        }


        .start-btn {
          background: #9c8c6b;
          border: none;
          padding: 10px 28px;
          border-radius: 999px;
          font-size: 14px;
          font-weight: bold;
          cursor: pointer;
        }

        .help-button {
          position: absolute;
          top: 12px;
          right: 12px;
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background: #9c8c6b;
          border: none;
          font-size: 18px;
          cursor: pointer;
          z-index: 3;
        }

        .help-card {
          background: #7a6443;
          padding: 20px;
          border-radius: 20px;
          width: 280px;
          max-width: 85%;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
          animation: popIn 0.25s ease-out;
        }

        @keyframes popIn {
          from {
            transform: scale(0.9) translateY(10px);
            opacity: 0;
          }
          to {
            transform: scale(1) translateY(0);
            opacity: 1;
          }
        }


        .help-card h2 {
          margin: 4px 0;
          font-size: 18px;
        }


        .help-card ul {
          font-size: 13px;
          line-height: 1.5;
          text-align: center;
        }

        .modal-card {
          background: #7a6443;
          padding: 20px;
          border-radius: 20px;
          width: 280px;
          max-width: 85%;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 14px;
          text-align: center;
          animation: popIn 0.25s ease-out;
        }

        @keyframes popIn {
          from {
            transform: scale(0.9) translateY(10px);
            opacity: 0;
          }
          to {
            transform: scale(1) translateY(0);
            opacity: 1;
          }
        }


        .help-icon {
          width: 48px;
          height: 48px;
        }

        .resume-btn {
          width: 180px;
          height: 48px;
          background: transparent;
          border: none;
          padding: 0;
          cursor: pointer;
        }

        .resume-btn img {
          width: 100%;
          height: 100%;
          object-fit: contain;
        }

        

        /* Help button */
        .help-button {
          position: absolute;
          top: 12px;
          right: 12px;
          width: 36px;
          height: 36px;
          background: transparent;
          border: none;
          cursor: pointer;
          z-index: 3;
        }

        /* Sound button */
        .sound-button {
          position: absolute;
          bottom: 16px;
          left: 16px;
          width: 44px;
          height: 44px;
          background: transparent;
          border: none;
          cursor: pointer;
          z-index: 3;
        }


        //MAIN GAMEPLAY SCREN STYLES
        .game-viewport {
          width: 100%;
          height: 100%;
          display: flex;
          flex-direction: column;
        }

        .game-frame {
          height: 100%;
          display: flex;
          flex-direction: column;
          padding: 10px;
          box-sizing: border-box;
        }

        .hud {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 12px;
          height: 32px;
          flex-shrink: 0;
        }

        .hud {
          position: absolute;
          top: 12px;
          left: 12px;
          right: 12px;
          display: flex;
          justify-content: space-between;
          z-index: 10;
        }

        .hud-pill {
          padding: 10px 18px;
          border-radius: 999px;
          font-size: 12px;
          font-weight: bold;
        }

        .hud-pill.green {
          background: #15803d;
          color: white;
        }

        .hud-pill.red {
          background: #7f1d1d;
          color: white;
          min-width: 40px;
          text-align: center;
        }


        .hud-pill.brown {
          background: #7a6443;
          color: white;
        }



        .game-area {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 72px;
          background: #3b2f1c;
          overflow: hidden;

          background-image: url("https://www.dropbox.com/scl/fi/o4gbi1mfsga6jz3rj9yz3/bg.jpg?rlkey=k8n68q0r5aetk8lhmf3c6i32t&st=3pjzcyp7&raw=1");
          background-size: cover;
          background-position: center;
          background-repeat: no-repeat;

          z-index: 5; /* 👈 THIS IS THE FIX */
        }



        .rocket {
          position: absolute;
          bottom: 12px;
          transform: translateX(-50%);
          width: 75px;
          height: 75px;
          z-index: 6;
        }

        .rocket img {
          width: 100%;
          height: 100%;
          object-fit: contain;
        }


        .orb {
          position: absolute;
          font-size: 32px;
        }

        .orb.red { color: red; }
        .orb.green { color: #22c55e; }

        .slider {
          position: absolute;
          bottom: 12px;
          left: 12px;
          right: 12px;

          height: 56px;
          background: #1f2937;
          border-radius: 999px;

          display: flex;
          align-items: center;
          padding: 0 12px;
          gap: 10px;

          z-index: 20;
        }


        .slider-knob {
          position: absolute;
          top: 50%;
          width: 32px;
          height: 32px;
          background: white;
          border-radius: 50%;
          transform: translate(-50%, -50%);
        }

        .slider-track {
          flex: 1;
          height: 16px;
          background: #374151;
          border-radius: 999px;
          position: relative;
          margin: 0 12px;
        }

        .control-btn {
          width: 44px;
          height: 44px;
          background: transparent;
          border: none;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .control-btn img {
          width: 32px;
          height: 32px;
        }


        .overlay {
          position: absolute;
          inset: 0;
          background: rgba(0, 0, 0, 0.6);
          backdrop-filter: blur(6px);
          -webkit-backdrop-filter: blur(6px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 30;
          animation: fadeIn 0.25s ease-out;
        }

        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }



        .overlay h2 {
          font-size: 20px;
        }

        .btn {
          padding: 8px 16px;
          border-radius: 999px;
          font-weight: bold;
          border: none;
          cursor: pointer;
        }

        .btn.primary { background: #22c55e; color: black; }
        .btn.danger { background: #ef4444; color: white; }
        .btn.neutral { background: #6b7280; color: black; }
      `}</style>

      {/* Soundtrack */}
      <audio
        ref={audioRef}
        src="https://www.dropbox.com/scl/fi/85ft7oiegh07bctl08s7d/soundtrack1.mp3?rlkey=2y9d9swkaldrwc91ujtx1desg&st=r8938f79&raw=1"
        loop
      />

      <div className="game-root">
        <div className="game-canvas">
          {!started && (
            <div className="start-screen">
              <div className="stars-bg" />

              {/* Help Button */}
              <button
                className="help-button"
                onClick={() => setShowHelp(true)}
              >
                <img
                  src="https://www.dropbox.com/scl/fi/7eo0dlcxyot3hi7ccivip/help-rnd-btn.png?rlkey=kv068sjz9p3abje1jm83w4a9n&st=bh9y4c67&raw=1"
                  alt="❓"
                  className="icon-img"
                />
              </button>


              {/* Moon */}
              <div
                className="moon"
                style={{
                  backgroundImage: "url('https://www.dropbox.com/scl/fi/d83zax14lnb03un9mwave/moon-dotted.png?rlkey=3o31dpfvsnno2d0ag11f8konz&st=y2x29ktg&raw=1')",
                }}
              >
                <div className="moon-title-wrap">
                  <img
                    src="https://www.dropbox.com/scl/fi/9cnygayoh154rw5ijh9ez/title-rocket.png?rlkey=pp4fw165thacw3m8axzaqu5hv&st=xd04ptex&raw=1"
                    alt="Rocket"
                    className="title-rocket"
                  />

                  <div className="moon-title">
                    Journey to<br />the Moon
                  </div>
                </div>


                <button
                  className="start-btn"
                  onClick={() => {
                    resetLevel();
                    setStarted(true);

                    if (audioRef.current && !soundOn) {
                      audioRef.current.volume = 0.3;
                      audioRef.current.play().catch(() => {
                        console.warn("Browser blocked autoplay");
                      });
                      setSoundOn(true);
                    }
                  }}
                >
                  START
                </button>

              </div>

              <button className="sound-button" onClick={toggleSound}>
                <img
                  src={soundOn ? "https://www.dropbox.com/scl/fi/ib95ccs7gxfk97v5z4r1g/sound-btn.png?rlkey=ji3xgx4efps4etplcntmpppvi&st=xeqbxprs&raw=1" : "https://www.dropbox.com/scl/fi/x78ghjkf6ws5lwp2qw8n9/no-sound-btn.png?rlkey=1dlldts11jnsa9pdlwnq96npp&st=igdvmv57&raw=1"}
                  alt="🔊"
                  className="icon-img"
                />
              </button>



              {/* How To Play Overlay */}
              {showHelp && (
                <div
                  className="overlay"
                  onClick={() => setShowHelp(false)}
                  onTouchStart={(e) => (helpSwipeStartY.current = e.touches[0].clientY)}
                  onTouchEnd={(e) => {
                    if (helpSwipeStartY.current === null) return;
                    const diff = e.changedTouches[0].clientY - helpSwipeStartY.current;
                    if (diff > 80) setShowHelp(false);
                    helpSwipeStartY.current = null;
                  }}
                >
                  <div
                    className="modal-card"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <img
                      src="https://www.dropbox.com/scl/fi/7eo0dlcxyot3hi7ccivip/help-rnd-btn.png?rlkey=kv068sjz9p3abje1jm83w4a9n&st=4zb8iskb&raw=1"
                      alt="❓"
                      className="help-icon"
                    />

                    <h2>How To Play</h2>

                    <ul>
                      <li>Drag the control to guide your rocket 🚀</li>
                      <li>Collect green boosts 🟢</li>
                      <li>Avoid red hazards 🔴</li>
                      <li>Reach the moon to earn shards 🌙</li>
                    </ul>

                    <button
                      className="resume-btn"
                      onClick={() => {
                        tapFeedback();
                        setShowHelp(false);
                      }}
                    >
                      <img
                        src="https://www.dropbox.com/scl/fi/udi8g76kou6f24nt4z11z/resume-journey.png?rlkey=jvzwi6kr25iizlrx6gj97fv8i&st=spov4lmr&raw=1"
                        alt="Resume"
                      />
                    </button>
                  </div>
                </div>
              )}

            </div>
          )}


          {started && (
            <>
            <div className='game-viewport'>
              <div className="game-frame">
                <div className="hud">
                  <div className="hud-pill green">
                    Greens: {greens}/{levelConfig.greens}
                  </div>

                  <div className="hud-pill red">
                    {"📉".repeat(strikes || 0)}
                  </div>

                  <div className="hud-pill brown">
                    🌙 {moonShards}
                  </div>
                </div>

                <div className="game-area">
                  <div
                    className="rocket"
                    style={{ left: `${rocketX}%` }}
                  >
                    <img
                      src="https://www.dropbox.com/scl/fi/r88t22pyvnwmdoist0wha/rocket.png?rlkey=k0x2zn8qdg068836xcrtb5kuk&st=piq9ut0w&raw=1"
                      alt="🚀"
                    />
                  </div>


                  {reds.map(o => (
                    <div key={o.id} className="orb red" style={{ left: `${o.x}%`, top: `${o.y}%` }}>🔴</div>
                  ))}

                  {greensOrbs.map(o => (
                    <div key={o.id} className="orb green" style={{ left: `${o.x}%`, top: `${o.y}%` }}>🟢</div>
                  ))}
                </div>

                <div className="slider">
                  {/* Sound Button */}
                  <button
                    className="control-btn"
                    onClick={toggleSound}
                  >
                    <img
                      src={soundOn
                        ? "https://www.dropbox.com/scl/fi/ib95ccs7gxfk97v5z4r1g/sound-btn.png?rlkey=ji3xgx4efps4etplcntmpppvi&st=idxyqdqj&raw=1"
                        : "https://www.dropbox.com/scl/fi/x78ghjkf6ws5lwp2qw8n9/no-sound-btn.png?rlkey=1dlldts11jnsa9pdlwnq96npp&st=n7biflqs&raw=1"}
                      alt="🔊"
                    />
                  </button>

                  {/* Slider track */}
                  <div
                    className="slider-track"
                    onMouseMove={(e) => {
                      if (paused) return;
                      const r = e.currentTarget.getBoundingClientRect();
                      setRocketX(Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100)));
                    }}
                    onTouchMove={(e) => {
                      if (paused) return;
                      const r = e.currentTarget.getBoundingClientRect();
                      setRocketX(Math.min(100, Math.max(0, ((e.touches[0].clientX - r.left) / r.width) * 100)));
                    }}
                  >
                    <div className="slider-knob" style={{ left: `${rocketX}%` }} />
                  </div>

                  {/* Pause */}
                  <button
                    className="control-btn"
                    onClick={() => setPaused(true)}
                  >
                    <img
                      src="https://www.dropbox.com/scl/fi/8w8w60vv728h0qn2wnm8x/pause.png?rlkey=tm4es5tvem21fow9u2gu1wi4r&st=pj7oujj9&raw=1"
                      alt="⏸"
                      className="icon-img"/>
                  </button>
                </div>
                {/* Pause Overlay */}
                {paused && (
                  <div
                    className="overlay"
                    onClick={() => setPaused(false)}
                    onTouchStart={(e) => (helpSwipeStartY.current = e.touches[0].clientY)}
                    onTouchEnd={(e) => {
                      if (helpSwipeStartY.current === null) return;
                      const diff = e.changedTouches[0].clientY - helpSwipeStartY.current;
                      if (diff > 80) setPaused(false);
                      helpSwipeStartY.current = null;
                    }}
                  >
                    <div
                      className="modal-card"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <h2>⏸ Paused</h2>

                      <button
                        className="btn primary"
                        onClick={() => {
                          tapFeedback();
                          setPaused(false);
                        }}
                      >
                        Resume
                      </button>

                      <button
                        className="btn neutral"
                        onClick={() => {
                          tapFeedback();
                          resetLevel();
                        }}
                      >
                        Restart
                      </button>

                      <button
                        className="btn neutral"
                        onClick={() => {
                          tapFeedback();
                          setStarted(false);
                          setPaused(false);
                        }}
                      >
                        Go Home
                      </button>
                    </div>
                  </div>
                )}


                {(gameOver || levelComplete) && !paused && (
                  <div className="overlay">
                    <div className='modal-card'>
                      {gameOver && (
                        <>
                          <h2>❌ Mission Failed</h2>
                          <button className="btn danger" onClick={resetLevel}>Restart Level</button>
                        </>
                      )}

                      {levelComplete && (
                        <>
                          <h2>🌕 Level {level + 1} Complete!</h2>
                          <button className="btn primary" onClick={nextLevel}>
                            {level === 9 ? "Restart Journey" : "Next Level"}
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
            </>
          )}
        </div>
      </div>
    </>
  );
};
