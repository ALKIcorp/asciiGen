import React, { useState, useRef } from 'react';
import { useStore } from '../store/store';
import { motion } from 'framer-motion';
import './OverlayUI.css';

const Slider = ({ index, value, onChange }: { index: number, value: number, onChange: (val: number) => void }) => {
    return (
        <div className="slider-container">
            <label className="slider-label">
                MOD_CH_{index < 9 ? `0${index + 1}` : index + 1}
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
    const { sliders, setSlider, randomize, presets, loadPreset, savePreset, importPresets } = useStore();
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
                SYSTEM_READY // V.1.0.0
            </p>

            <div className="section">
                <h2 className="section-title">MODULATION</h2>
                {sliders.map((val, i) => (
                    <Slider key={i} index={i} value={val} onChange={(v) => setSlider(i, v)} />
                ))}
            </div>

            <div className="section">
                <h2 className="section-title">PRESETS</h2>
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
                        RANDOMIZE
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
                    <button onClick={handleExport} className="btn btn-action">
                        EXPORT JSON
                    </button>
                    <button onClick={() => fileInputRef.current?.click()} className="btn btn-action">
                        IMPORT JSON
                    </button>
                    <input type="file" ref={fileInputRef} onChange={handleImport} className="hidden" accept=".json,.txt" style={{ display: 'none' }} />
                </div>
            </div>
        </motion.div>
    );
};
