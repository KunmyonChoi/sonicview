import React, { useState, useRef, useEffect } from 'react';
import TrackPanel from './components/TrackPanel';
import LoadingScreen from './components/LoadingScreen';
import { Volume2, Layout, Columns, Play, Pause, SkipBack, X, Activity, Waves } from 'lucide-react';

function App() {
  const [isLoading, setIsLoading] = useState(true);
  // 'single' or 'compare'
  const [appMode, setAppMode] = useState('single');
  const [globalIsPlaying, setGlobalIsPlaying] = useState(false);
  const [globalViewMode, setGlobalViewMode] = useState('spectrogram');

  const singleTrackRef = useRef(null);
  const leftTrackRef = useRef(null);
  const rightTrackRef = useRef(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 2800);
    return () => clearTimeout(timer);
  }, []);

  const handleGlobalPlay = () => {
    if (globalIsPlaying) {
      // Pause all
      leftTrackRef.current?.pause();
      rightTrackRef.current?.pause();
      setGlobalIsPlaying(false);
    } else {
      // Play all
      leftTrackRef.current?.play();
      rightTrackRef.current?.play();
      setGlobalIsPlaying(true);
    }
  };

  const handleGlobalRestart = () => {
    leftTrackRef.current?.restart();
    rightTrackRef.current?.restart();
    setGlobalIsPlaying(true);
  };

  const handleGlobalReset = () => {
    leftTrackRef.current?.reset();
    rightTrackRef.current?.reset();
    setGlobalIsPlaying(false);
  };

  return (
    <div className="app-container" style={{ position: 'relative', width: '100%', minHeight: '100vh', overflow: 'hidden' }}>
      {/* Persistent Background / Loading Screen */}
      <LoadingScreen isLoaded={!isLoading} />

      {/* Main Content */}
      <div style={{
        position: 'relative',
        zIndex: 1,
        opacity: isLoading ? 0 : 1,
        transition: 'opacity 1s ease-in-out',
        height: '100vh',
        display: 'flex', flexDirection: 'column'
      }}>
        <header className="app-header" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '2rem 1rem 1rem 1rem', gap: '1.5rem' }}>
          <div className="logo" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <Volume2 size={48} color="#f472b6" style={{ filter: 'drop-shadow(0 0 10px rgba(244, 114, 182, 0.5))' }} />
            <h1 style={{ margin: 0, fontSize: '3rem', fontWeight: 800, background: 'linear-gradient(to right, #fff, #f472b6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', letterSpacing: '-0.02em' }}>SonicViz</h1>
          </div>

          <div className="mode-switch" style={{ display: 'flex', justifyContent: 'center', background: 'none' }}>
            <div style={{ display: 'flex', background: 'rgba(255,255,255,0.05)', borderRadius: '3rem', padding: '6px', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.1)' }}>
              <button
                className={`mode-btn ${appMode === 'single' ? 'active' : ''}`}
                onClick={() => { setAppMode('single'); setGlobalIsPlaying(false); }}
                title="Single Mode"
                style={{
                  background: appMode === 'single' ? 'rgba(255,255,255,0.15)' : 'transparent',
                  border: 'none', color: '#fff', padding: '8px 24px', borderRadius: '2rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '1rem', fontWeight: 500, transition: 'all 0.2s'
                }}
              >
                <Layout size={18} />
                <span>Single</span>
              </button>
              <button
                className={`mode-btn ${appMode === 'compare' ? 'active' : ''}`}
                onClick={() => { setAppMode('compare'); setGlobalIsPlaying(false); }}
                title="Comparison Mode"
                style={{
                  background: appMode === 'compare' ? 'rgba(255,255,255,0.15)' : 'transparent',
                  border: 'none', color: '#fff', padding: '8px 24px', borderRadius: '2rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '1rem', fontWeight: 500, transition: 'all 0.2s'
                }}
              >
                <Columns size={18} />
                <span>Compare</span>
              </button>
            </div>
          </div>
        </header>

        {appMode === 'compare' && (
          <div className="global-controls-bar" style={{
            display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '1rem',
            padding: '0 1rem 1rem 1rem',
            marginTop: '-0.5rem'
          }}>
            {/* View Toggle */}
            <div style={{ display: 'flex', gap: '0.25rem', background: 'rgba(255,255,255,0.05)', padding: '4px', borderRadius: '2rem', backdropFilter: 'blur(4px)', border: '1px solid rgba(255,255,255,0.1)' }}>
              <button
                className={`icon-btn secondary ${globalViewMode === 'chart' ? 'active' : ''}`}
                onClick={() => setGlobalViewMode('chart')}
                title="Bar Chart"
                style={{ width: 'auto', minWidth: '80px', padding: '0 1rem', borderRadius: '1.5rem', gap: '0.5rem', height: '36px', border: 'none', color: '#fff', cursor: 'pointer', background: globalViewMode === 'chart' ? 'rgba(255,255,255,0.2)' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.9rem' }}
              >
                <Activity size={16} />
                <span style={{}}>Bar</span>
              </button>
              <button
                className={`icon-btn secondary ${globalViewMode === 'spectrogram' ? 'active' : ''}`}
                onClick={() => setGlobalViewMode('spectrogram')}
                title="Spectrogram"
                style={{ width: 'auto', minWidth: '80px', padding: '0 1rem', borderRadius: '1.5rem', gap: '0.5rem', height: '36px', border: 'none', color: '#fff', cursor: 'pointer', background: globalViewMode === 'spectrogram' ? 'rgba(255,255,255,0.2)' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.9rem' }}
              >
                <Waves size={16} />
                <span style={{}}>Spec</span>
              </button>
            </div>

            <div style={{ width: '1px', height: '24px', background: 'rgba(255,255,255,0.1)' }}></div>

            {/* Playback Controls */}
            <div style={{ display: 'flex', gap: '0.5rem', background: 'rgba(255,255,255,0.05)', padding: '4px 12px', borderRadius: '2rem', backdropFilter: 'blur(4px)', border: '1px solid rgba(255,255,255,0.1)', alignItems: 'center' }}>
              <button className="icon-btn secondary" onClick={handleGlobalRestart} title="Replay Both" style={{ width: '36px', height: '36px', border: 'none', background: 'transparent', color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0 }}>
                <SkipBack size={18} />
              </button>
              <button className="icon-btn" onClick={handleGlobalPlay} title={globalIsPlaying ? "Pause Both" : "Play Both"} style={{ width: '44px', height: '44px', border: 'none', borderRadius: '50%', background: '#fff', color: '#000', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 10px rgba(255,255,255,0.1)', padding: 0 }}>
                {globalIsPlaying ? <Pause size={24} /> : <Play size={24} style={{ marginLeft: '2px' }} />}
              </button>
              <button className="icon-btn secondary" onClick={handleGlobalReset} title="Clear Both" style={{ width: '36px', height: '36px', border: 'none', background: 'transparent', color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0 }}>
                <X size={18} />
              </button>
            </div>
          </div>
        )}

        <main style={{ flex: 1, width: '100%', padding: '0 1rem 1rem 1rem', boxSizing: 'border-box', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          {appMode === 'single' ? (
            <TrackPanel ref={singleTrackRef} id="single" key="single-panel" showControls={true} />
          ) : (
            <div className="compare-grid" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: '1rem', height: '100%', width: '100%' }}>
              <div className="panel-wrapper" style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0 }}>
                <TrackPanel ref={leftTrackRef} id="left" key="left-panel" showControls={false} viewMode={globalViewMode} />
              </div>
              <div className="panel-wrapper" style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0 }}>
                <TrackPanel ref={rightTrackRef} id="right" key="right-panel" showControls={false} viewMode={globalViewMode} />
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
