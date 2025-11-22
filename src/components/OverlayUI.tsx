import React, { useState, useRef } from 'react';
import { useStore, THEMES, type ThemeName } from '../store/store';
import { motion, AnimatePresence } from 'framer-motion';
import { Oscilloscope } from './Oscilloscope';
import './OverlayUI.css';

const SLIDER_GROUPS = {
    PHYSICS: [
        { index: 1, name: 'SPEED' },
        { index: 2, name: 'SCALE' },
        { index: 0, name: 'DENSITY' },
    ],
    AESTHETICS: [
        { index: 6, name: 'GLOW' },
        { index: 5, name: 'COLOR_MIX' },
        { index: 4, name: 'WAVE' },
    ],
    CHAOS: [
        { index: 3, name: 'NOISE' },
        { index: 7, name: 'GLITCH' },
        { index: 8, name: 'CLARITY' }, // For Cryptographer mode
    ]
};

const Slider = ({ name, value, onChange }: { name: string, value: number, onChange: (val: number) => void }) => {
    return (
        <div className="slider-container">
            <label className="slider-label">
                {name} <span style={{ opacity: 0.5 }}>[{Math.round(value * 100)}]</span>
            </label>
            <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={value}
                onChange={(e) => onChange(parseFloat(e.target.value))}
                className="slider-input"
                style={{
                    background: `linear-gradient(to right, var(--accent-glow) ${value * 100}%, rgba(255,255,255,0.1) ${value * 100}%)`
                }}
            />
        </div>
    );
};

export const OverlayUI = () => {
    const {
        sliders, setSlider, randomize, presets, loadPreset, savePreset, importPresets,
        theme, setTheme, secretMessage, setSecretMessage, isRecording, setIsRecording
    } = useStore();

    const [activeTab, setActiveTab] = useState<'PHYSICS' | 'AESTHETICS' | 'CHAOS'>('PHYSICS');
    const [presetName, setPresetName] = useState('');
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleExport = () => {
        const data = JSON.stringify(presets, null, 2);
        const blob = new Blob([data], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'ascii_presets.json';
        a.click();
    };

    const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (ev) => {
                if (ev.target?.result) {
                    importPresets(ev.target.result as string);
                }
            };
            reader.readAsText(file);
        }
    };

    // Placeholder for recording logic to avoid lint error
    const toggleRecording = () => {
        setIsRecording(!isRecording);
        console.log("Recording toggled:", !isRecording);
    };

    return (
        <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1, ease: "easeOut" }}
            className="overlay-container"
        >
            <h1 className="title">
                ASCII_GEN <span style={{ color: 'var(--accent-glow)' }}>2047</span>
            </h1>
            <p className="subtitle">
                NEURAL_LINK // V.2.0.0
            </p>

            <Oscilloscope />

            <div className="tabs">
                {(Object.keys(SLIDER_GROUPS) as Array<keyof typeof SLIDER_GROUPS>).map(tab => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`tab-btn ${activeTab === tab ? 'active' : ''}`}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            <div className="section">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={activeTab}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2 }}
                    >
                        {SLIDER_GROUPS[activeTab].map(({ index, name }) => (
                            <Slider
                                key={index}
                                name={name}
                                value={sliders[index]}
                                onChange={(v) => setSlider(index, v)}
                            />
                        ))}
                    </motion.div>
                </AnimatePresence>
            </div>

            <div className="section">
                <h2 className="section-title">THEME_OVERRIDE</h2>
                <div className="theme-grid">
                    {(Object.keys(THEMES) as ThemeName[]).map(t => (
                        <button
                            key={t}
                            onClick={() => setTheme(t)}
                            className={`btn ${theme === t ? 'active-theme' : ''}`}
                            style={{
                                borderColor: theme === t ? THEMES[t].primary : 'transparent',
                                color: theme === t ? THEMES[t].primary : 'inherit'
                            }}
                        >
                            {t}
                        </button>
                    ))}
                </div>
            </div>

            <div className="section">
                <h2 className="section-title">CRYPTOGRAPHER</h2>
                <input
                    type="text"
                    value={secretMessage}
                    onChange={(e) => setSecretMessage(e.target.value)}
                    placeholder="ENTER_HIDDEN_MESSAGE..."
                    className="text-input"
                    style={{ fontFamily: 'monospace', letterSpacing: '2px' }}
                />
            </div>

            <div className="section">
                <h2 className="section-title">SYSTEM_IO</h2>
                <div className="preset-grid">
                    {Object.keys(presets).map(name => (
                        <button
                            key={name}
                            onClick={() => loadPreset(name)}
                            className="btn"
                        >
                            {name}
                        </button>
                    ))}
                </div>

                <div className="input-group">
                    <button onClick={randomize} className="btn btn-primary" style={{ width: '100%' }}>
                        RANDOMIZE_CORE
                    </button>
                </div>

                <div className="input-group">
                    <input
                        type="text"
                        value={presetName}
                        onChange={(e) => setPresetName(e.target.value)}
                        placeholder="NEW_PRESET_NAME"
                        className="text-input"
                    />
                    <button
                        onClick={() => { if (presetName) savePreset(presetName); setPresetName(''); }}
                        className="btn"
                    >
                        SAVE
                    </button>
                </div>

                <div className="actions">
                    <button
                        onClick={toggleRecording}
                        className={`btn btn-action ${isRecording ? 'btn-danger' : ''}`}
                        style={{ borderColor: isRecording ? 'red' : undefined, color: isRecording ? 'red' : undefined }}
                    >
                        {isRecording ? 'STOP_REC' : 'REC_CINEMA'}
                    </button>
                    <button onClick={handleExport} className="btn btn-action">
                        EXPORT_JSON
                    </button>
                    <button onClick={() => fileInputRef.current?.click()} className="btn btn-action">
                        IMPORT_JSON
                    </button>
                    <input type="file" ref={fileInputRef} onChange={handleImport} className="hidden" accept=".json,.txt" style={{ display: 'none' }} />
                </div>
            </div>
        </motion.div>
    );
};
