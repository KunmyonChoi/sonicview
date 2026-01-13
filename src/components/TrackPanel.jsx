import React, { useState, useEffect, useMemo, forwardRef, useImperativeHandle } from 'react';
import AudioUploader from './AudioUploader';
import FrequencyChart from './FrequencyChart';
import Spectrogram from './Spectrogram';
import { AudioAnalyzer } from '../utils/audioAnalyzer';
import { Play, Pause, X, Volume2, Activity, Waves, SkipBack } from 'lucide-react';

const TrackPanel = forwardRef(({ id, showControls = true, viewMode: propViewMode }, ref) => {
    const [file, setFile] = useState(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [fileName, setFileName] = useState('');
    const [metadata, setMetadata] = useState(null);
    const [audioBuffer, setAudioBuffer] = useState(null);
    const [localViewMode, setLocalViewMode] = useState('spectrogram');

    // Use external viewMode if provided, otherwise local.
    // In Comparison mode (showControls=false), we expect parent to pass propViewMode.
    const activeViewMode = propViewMode || localViewMode;

    // Create a dedicated analyzer instance for this track
    const analyzer = useMemo(() => new AudioAnalyzer(), []);

    // Expose controls to parent
    useImperativeHandle(ref, () => ({
        play: () => {
            if (audioBuffer) {
                if (!isPlaying) {
                    if (!analyzer.sourceNode || !analyzer.sourceNode.buffer) {
                        analyzer.play(audioBuffer);
                    } else {
                        analyzer.resume();
                    }
                    setIsPlaying(true);
                }
            }
        },
        pause: () => {
            if (isPlaying) {
                analyzer.audioContext.suspend();
                setIsPlaying(false);
            }
        },
        restart: () => {
            if (audioBuffer) {
                analyzer.restart(audioBuffer);
                setIsPlaying(true);
            }
        },
        reset: () => {
            analyzer.stop();
            setFile(null);
            setFileName('');
            setMetadata(null);
            setAudioBuffer(null);
            setIsPlaying(false);
            setLocalViewMode('spectrogram');
        },
        isPlaying: isPlaying,
        hasFile: !!file
    }));

    const handleFileSelected = async (selectedFile) => {
        setFile(selectedFile);
        setFileName(selectedFile.name);
        setIsProcessing(true);
        setMetadata(null);
        setIsPlaying(false);

        try {
            const { buffer, metadata } = await analyzer.loadAudio(selectedFile);
            setAudioBuffer(buffer);
            setMetadata(metadata);
            setIsProcessing(false);
            // No auto-play
        } catch (error) {
            console.error("Error loading audio:", error);
            setIsProcessing(false);
            alert("Failed to load audio file.");
        }
    };

    const togglePlay = () => {
        if (!isPlaying && audioBuffer && (!analyzer.sourceNode || !analyzer.sourceNode.buffer)) {
            analyzer.play(audioBuffer);
            setIsPlaying(true);
            return;
        }

        if (isPlaying) {
            analyzer.audioContext.suspend();
            setIsPlaying(false);
        } else {
            analyzer.resume();
            setIsPlaying(true);
        }
    };

    const restartPlay = () => {
        if (audioBuffer) {
            analyzer.restart(audioBuffer);
            setIsPlaying(true);
        }
    };

    const reset = () => {
        analyzer.stop();
        setFile(null);
        setFileName('');
        setMetadata(null);
        setAudioBuffer(null);
        setIsPlaying(false);
        setLocalViewMode('spectrogram');
    };

    return (
        <div className="track-panel" style={{ display: 'flex', flexDirection: 'column', height: '100%', width: '100%', position: 'relative' }}>
            {!file ? (
                <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <AudioUploader onFileSelected={handleFileSelected} />
                </div>
            ) : (
                <div className="visualizer-view" style={{ display: 'flex', flexDirection: 'column', height: '100%', gap: '0.5rem', overflow: 'hidden' }}>
                    <div className="status-bar" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', padding: '0.5rem', background: 'rgba(255,255,255,0.03)', borderRadius: '0.5rem' }}>
                        <div className="file-info" style={{ display: 'flex', flexDirection: 'column', gap: '2px', overflow: 'hidden' }}>
                            <span className="file-name" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', fontSize: '0.9rem', fontWeight: 500 }}>{fileName}</span>
                            {metadata && (
                                <div className="metadata" style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 8px', fontSize: '0.75rem', opacity: 0.8 }}>
                                    <span><span style={{ color: '#64748b' }}>Size:</span> {metadata.fileSize} MB</span>
                                    <span className="separator">•</span>
                                    <span><span style={{ color: '#64748b' }}>Bitrate:</span> {metadata.bitRate} kbps</span>
                                    <span className="separator">•</span>
                                    <span><span style={{ color: '#64748b' }}>Fmt:</span> {metadata.container} / {metadata.codec}</span>
                                    <span className="separator">•</span>
                                    <span><span style={{ color: '#64748b' }}>SR:</span> {(metadata.sampleRate / 1000).toFixed(1)} kHz</span>
                                </div>
                            )}
                        </div>

                        {showControls && (
                            <div className="controls" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                                <div style={{ display: 'flex', gap: '0.5rem', flex: '1 1 auto' }}>
                                    <button
                                        className={`icon-btn secondary ${activeViewMode === 'chart' ? 'active' : ''}`}
                                        onClick={() => setLocalViewMode('chart')}
                                        title="Bar Chart"
                                        style={{ flex: 1, padding: '0 0.5rem', borderRadius: '2rem', gap: '0.25rem', justifyContent: 'center', minWidth: '80px', height: '32px' }}
                                    >
                                        <Activity size={16} />
                                        <span style={{ fontSize: '0.8rem' }}>Bar</span>
                                    </button>
                                    <button
                                        className={`icon-btn secondary ${activeViewMode === 'spectrogram' ? 'active' : ''}`}
                                        onClick={() => setLocalViewMode('spectrogram')}
                                        title="Spectrogram"
                                        style={{ flex: 1, padding: '0 0.5rem', borderRadius: '2rem', gap: '0.25rem', justifyContent: 'center', minWidth: '80px', height: '32px' }}
                                    >
                                        <Waves size={16} />
                                        <span style={{ fontSize: '0.8rem' }}>Spec</span>
                                    </button>
                                </div>

                                <div className="divider" style={{ width: '1px', height: '20px', background: 'rgba(255,255,255,0.1)', margin: '0 0.25rem' }}></div>

                                <div style={{ display: 'flex', gap: '0.5rem', flex: '0 0 auto', alignItems: 'center' }}>
                                    <button className="icon-btn secondary" onClick={restartPlay} title="Replay" style={{ width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        <SkipBack size={16} />
                                    </button>
                                    <button className="icon-btn" onClick={togglePlay} style={{ width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        {isPlaying ? <Pause size={20} /> : <Play size={20} />}
                                    </button>
                                    <button className="icon-btn secondary" onClick={reset} title="Close" style={{ width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        <X size={16} />
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>

                    {isProcessing && <div className="loading">Processing Audio...</div>}

                    <div className="chart-wrapper" style={{ flex: 1, minHeight: 0, position: 'relative', borderRadius: '0.5rem', overflow: 'hidden', background: '#000' }}>
                        {activeViewMode === 'chart' ? (
                            <FrequencyChart analyzer={analyzer} isPlaying={isPlaying} />
                        ) : (
                            <Spectrogram analyzer={analyzer} isPlaying={isPlaying} />
                        )}
                    </div>
                </div>
            )}
        </div>
    );
});

export default TrackPanel;
