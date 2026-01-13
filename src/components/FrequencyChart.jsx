import React, { useEffect, useRef, useState } from 'react';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend
);

const options = {
    responsive: true,
    maintainAspectRatio: false,
    animation: {
        duration: 0,
    },
    scales: {
        x: {
            display: true,
            ticks: {
                display: true,
                color: '#94a3b8',
                maxTicksLimit: 10,
            },
            grid: {
                display: false,
                color: 'rgba(255, 255, 255, 0.05)',
            },
            title: {
                display: true,
                text: 'Frequency (low -> high)',
                color: '#64748b'
            }
        },
        y: {
            min: 0,
            max: 255,
            display: true,
            grid: {
                color: 'rgba(255, 255, 255, 0.1)',
            },
            ticks: {
                display: true,
                color: '#94a3b8',
                stepSize: 64,
            },
            title: {
                display: true,
                text: 'Amplitude',
                color: '#64748b'
            }
        },
    },
    plugins: {
        legend: {
            display: false,
        },
        title: {
            display: false,
        },
        tooltip: {
            enabled: false,
        }
    },
};

const FrequencyChart = ({ analyzer, isPlaying }) => {
    const [chartData, setChartData] = useState({
        labels: Array(64).fill(''),
        datasets: [
            {
                data: Array(64).fill(0),
                backgroundColor: 'rgba(56, 189, 248, 0.8)', // Sky 400
                borderRadius: 4,
            },
        ],
    });

    const requestRef = useRef();

    const updateChart = () => {
        if (!analyzer || !isPlaying) return;

        const dataArray = analyzer.getFrequencyData();
        if (dataArray) {
            // Downsample or slice if too many bins. 
            // Analyser fftSize 2048 -> 1024 bins. We can pick a subset or average them.
            // For simplicity, let's take the first 64 bins which cover low-mid freq nicely, 
            // or step through them.

            const labels = [];
            const dataPoints = [];
            const step = Math.floor(dataArray.length / 64);
            const sampleRate = analyzer.audioContext.sampleRate;
            const fftSize = analyzer.analyserNode.fftSize;

            for (let i = 0; i < 64; i++) {
                const value = dataArray[i * step];

                // Calculate frequency: index * sampleRate / fftSize
                // index here is (i * step)
                const freq = (i * step) * sampleRate / fftSize;

                let label = '';
                // Only show label every few bars to unclutter, or let Chart.js auto-skip (maxTicksLimit)
                // For ChartJS we provide all labels, it skips ticks.
                if (freq < 1000) {
                    label = Math.round(freq);
                } else {
                    label = (freq / 1000).toFixed(1) + 'k';
                }

                labels.push(label);
                dataPoints.push(value);
            }

            setChartData({
                labels,
                datasets: [
                    {
                        data: dataPoints,
                        backgroundColor: (context) => {
                            const ctx = context.chart.ctx;
                            const gradient = ctx.createLinearGradient(0, 0, 0, 400);
                            gradient.addColorStop(0, 'rgba(250, 204, 21, 1)'); // Yellow
                            gradient.addColorStop(0.5, 'rgba(244, 63, 94, 1)'); // Rose
                            gradient.addColorStop(1, 'rgba(124, 58, 237, 1)'); // Violet
                            return gradient;
                        },
                        borderRadius: 4,
                        barPercentage: 0.9,
                        categoryPercentage: 0.9
                    }
                ]
            });
        }

        requestRef.current = requestAnimationFrame(updateChart);
    };

    useEffect(() => {
        if (isPlaying) {
            requestRef.current = requestAnimationFrame(updateChart);
        } else {
            cancelAnimationFrame(requestRef.current);
        }
        return () => cancelAnimationFrame(requestRef.current);
    }, [isPlaying, analyzer]);

    return <div className="chart-container"><Bar options={options} data={chartData} /></div>;
};

export default FrequencyChart;
