import React, { useCallback } from 'react';
import { Upload } from 'lucide-react';

const AudioUploader = ({ onFileSelected }) => {
    const handleFileChange = (event) => {
        const file = event.target.files[0];
        if (file) {
            onFileSelected(file);
        }
    };

    const handleDrop = (event) => {
        event.preventDefault();
        const file = event.dataTransfer.files[0];
        if (file) {
            onFileSelected(file);
        }
    };

    const handleDragOver = (event) => {
        event.preventDefault();
    };

    return (
        <div
            className="upload-container"
            onDrop={handleDrop}
            onDragOver={handleDragOver}
        >
            <input
                type="file"
                accept="audio/*"
                onChange={handleFileChange}
                id="audio-upload"
                style={{ display: 'none' }}
            />
            <label htmlFor="audio-upload" className="upload-label">
                <Upload size={48} className="upload-icon" />
                <p>Click or Drag & Drop audio file here</p>
                <span className="upload-hint">Supports MP3, WAV, OGG</span>
            </label>
        </div>
    );
};

export default AudioUploader;
