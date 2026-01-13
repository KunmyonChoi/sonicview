# SonicViz 🎵

**SonicViz** is a real-time, high-fidelity Audio Frequency Analyzer and Spectrogram Visualizer built with React and the Web Audio API. It is designed to provide professional-grade visualization in a beautiful, modern interactive interface.

<a href="https://www.netlify.com">
  <img src="https://www.netlify.com/v3/img/components/netlify-color-accent.svg" alt="Deploys by Netlify" />
</a>

![SonicViz Banner](public/screenshots/banner.png)

## 🚀 Features

### 🎧 Core Capabilities
- **Real-Time Analysis**: High-performance audio frequency analysis.
- **Drag & Drop**: Intuitive file upload system with glassmorphism UI.
- **Dual Modes**: 
    - **Single Mode**: Focused analysis for detailed inspection.
    - **Comparison Mode**: Side-by-side A/B comparison of two audio tracks (great for mixing/mastering checks).
- **Multiple Visualizations**:
    - **Bar Chart**: Precise frequency bar distribution with axis labels.
    - **Spectrogram**: Detailed timeline heatmap of frequency intensity.

### ✨ Experience & Aesthetics
- **Premium UI**: Modern dark theme, glassmorphism effects, and smooth transitions.
- **Persistent Ambient Background**: Abstract particle wave system runs in the background.
- **Responsive Layout**: Adapts to full-screen workflows on various devices.
- **Detailed Metadata**: Displays Sample Rate, Bitrate, Codec, Container, and File Size.

## 📸 Screenshots

| Single Mode (Bar Chart) | Comparison Mode (Spectrogram) |
|:---:|:---:|
| <img src="public/screenshots/single_mode.png" width="400" alt="Single Mode"> | <img src="public/screenshots/compare_mode.png" width="400" alt="Comparison Mode"> |


## 🛠️ Tech Stack

- **Frontend**: [React](https://reactjs.org/) (Vite)
- **Audio Engine**: [Web Audio API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API)
- **Visualization**: HTML5 Canvas, [Chart.js](https://www.chartjs.org/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Styling**: CSS3 (Flexbox/Grid, Animations, Glassmorphism)

## 📦 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Installation

1.  Clone the repository:
    ```bash
    git clone https://github.com/KunmyonChoi/sonicviz.git
    cd sonicviz
    ```

2.  Install dependencies:
    ```bash
    npm install
    # or
    yarn install
    ```

3.  Run the development server:
    ```bash
    npm run dev
    ```

4.  Open your browser at `http://localhost:5173`.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is open-source and available under the [MIT License](LICENSE).
