import * as vscode from 'vscode';
import { EmotionData } from '../models/emotionDetector';

export class Dashboard {
    private panel: vscode.WebviewPanel | undefined;
    private emotionData: EmotionData[] = [];
    private readonly maxDataPoints = 50;

    constructor(private context: vscode.ExtensionContext) {}

    updateEmotionData(data: EmotionData): void {
        this.emotionData.push(data);
        if (this.emotionData.length > this.maxDataPoints) {
            this.emotionData.shift();
        }

        if (this.panel) {
            this.panel.webview.postMessage({
                type: 'updateData',
                data: this.emotionData
            });
        }
    }

    show(): void {
        if (this.panel) {
            this.panel.reveal();
            return;
        }

        this.panel = vscode.window.createWebviewPanel(
            'neurorhythm.dashboard',
            'NeuroRhythm Dashboard',
            vscode.ViewColumn.Beside,
            {
                enableScripts: true,
                retainContextWhenHidden: true,
                localResourceRoots: [],
                portMapping: []
            }
        );

        this.panel.webview.html = this.getWebviewContent();

        this.panel.onDidDispose(() => {
            this.panel = undefined;
        });
    }

    private getWebviewContent(): string {
        return `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>NeuroRhythm Dashboard</title>
            <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
            <style>
                body {
                    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                    margin: 0;
                    padding: 20px;
                    background: var(--vscode-editor-background);
                    color: var(--vscode-editor-foreground);
                }
                .dashboard-grid {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 20px;
                    margin-bottom: 20px;
                }
                .metric-card {
                    background: var(--vscode-editor-inactiveSelectionBackground);
                    border-radius: 8px;
                    padding: 16px;
                    border: 1px solid var(--vscode-panel-border);
                }
                .metric-title {
                    font-size: 14px;
                    font-weight: 600;
                    margin-bottom: 8px;
                    opacity: 0.8;
                }
                .metric-value {
                    font-size: 24px;
                    font-weight: 700;
                    margin-bottom: 4px;
                }
                .metric-trend {
                    font-size: 12px;
                    opacity: 0.7;
                }
                .chart-container {
                    background: var(--vscode-editor-inactiveSelectionBackground);
                    border-radius: 8px;
                    padding: 16px;
                    border: 1px solid var(--vscode-panel-border);
                    height: 300px;
                }
                .status-indicator {
                    display: inline-block;
                    width: 8px;
                    height: 8px;
                    border-radius: 50%;
                    margin-right: 8px;
                }
                .status-good { background-color: #4CAF50; }
                .status-warning { background-color: #FF9800; }
                .status-critical { background-color: #F44336; }
                .camera-section {
                    background: var(--vscode-editor-inactiveSelectionBackground);
                    border-radius: 8px;
                    padding: 16px;
                    border: 1px solid var(--vscode-panel-border);
                    margin-bottom: 20px;
                }
                .camera-toggle {
                    background: var(--vscode-button-background);
                    color: var(--vscode-button-foreground);
                    border: none;
                    padding: 8px 16px;
                    border-radius: 4px;
                    cursor: pointer;
                    margin-bottom: 10px;
                }
                .camera-toggle:hover {
                    background: var(--vscode-button-hoverBackground);
                }
                .camera-view {
                    display: none;
                    text-align: center;
                }
                .camera-view.active {
                    display: block;
                }
                #cameraFeed {
                    width: 320px;
                    height: 240px;
                    border-radius: 8px;
                    border: 2px solid var(--vscode-panel-border);
                    background: #000;
                }
                .camera-error {
                    color: var(--vscode-errorForeground);
                    text-align: center;
                    padding: 20px;
                }
            </style>
        </head>
        <body>
            <h1>🧠 NeuroRhythm Dashboard</h1>
            
            <div class="camera-section">
                <button class="camera-toggle" onclick="toggleCamera()">📹 Show/Hide Simulation Info</button>
                <div class="camera-view" id="cameraView">
                    <div id="cameraStatus" style="display: none;">
                        <p>📹 <strong>Simulation Mode Active</strong></p>
                        <p>💡 Using realistic emotion patterns based on time</p>
                        <p>🎯 Watch the metrics update with natural variations</p>
                        <p>🔄 Patterns simulate real facial expressions and voice</p>
                    </div>
                    <video id="cameraFeed" autoplay muted style="display:none;"></video>
                </div>
            </div>
            
            <div class="dashboard-grid">
                <div class="metric-card">
                    <div class="metric-title">Stress Level</div>
                    <div class="metric-value" id="stressValue">--</div>
                    <div class="metric-trend" id="stressTrend">No data</div>
                </div>
                
                <div class="metric-card">
                    <div class="metric-title">Focus Score</div>
                    <div class="metric-value" id="focusValue">--</div>
                    <div class="metric-trend" id="focusTrend">No data</div>
                </div>
                
                <div class="metric-card">
                    <div class="metric-title">Confidence</div>
                    <div class="metric-value" id="confidenceValue">--</div>
                    <div class="metric-trend" id="confidenceTrend">No data</div>
                </div>
                
                <div class="metric-card">
                    <div class="metric-title">Voice Sentiment</div>
                    <div class="metric-value" id="sentimentValue">--</div>
                    <div class="metric-trend" id="sentimentTrend">No data</div>
                </div>
            </div>

            <div class="chart-container">
                <canvas id="emotionChart"></canvas>
            </div>

            <script>
                const ctx = document.getElementById('emotionChart').getContext('2d');
                const chart = new Chart(ctx, {
                    type: 'line',
                    data: {
                        labels: [],
                        datasets: [
                            {
                                label: 'Stress',
                                data: [],
                                borderColor: '#F44336',
                                backgroundColor: 'rgba(244, 67, 54, 0.1)',
                                tension: 0.4
                            },
                            {
                                label: 'Focus',
                                data: [],
                                borderColor: '#4CAF50',
                                backgroundColor: 'rgba(76, 175, 80, 0.1)',
                                tension: 0.4
                            },
                            {
                                label: 'Confidence',
                                data: [],
                                borderColor: '#2196F3',
                                backgroundColor: 'rgba(33, 150, 243, 0.1)',
                                tension: 0.4
                            }
                        ]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        scales: {
                            y: {
                                beginAtZero: true,
                                max: 1
                            }
                        },
                        plugins: {
                            legend: {
                                labels: {
                                    color: 'var(--vscode-editor-foreground)'
                                }
                            }
                        }
                    }
                });

                let cameraInitialized = false;
                
                window.addEventListener('message', event => {
                    const message = event.data;
                    if (message.type === 'updateData') {
                        updateDashboard(message.data);
                    } else if (message.type === 'cameraStream') {
                        initializeCamera(message.stream);
                    }
                });
                
                function toggleCamera() {
                    const cameraView = document.getElementById('cameraView');
                    const isActive = cameraView.classList.contains('active');
                    
                    if (isActive) {
                        cameraView.classList.remove('active');
                        stopCamera();
                    } else {
                        cameraView.classList.add('active');
                        requestCamera();
                    }
                }
                
                function requestCamera() {
                    // Show simulation info instead of trying camera access
                    const cameraStatus = document.getElementById('cameraStatus');
                    if (cameraStatus.style.display === 'none') {
                        cameraStatus.style.display = 'block';
                    } else {
                        cameraStatus.style.display = 'none';
                    }
                }
                
                function stopCamera() {
                    const video = document.getElementById('cameraFeed');
                    if (video.srcObject) {
                        const stream = video.srcObject;
                        stream.getTracks().forEach(track => track.stop());
                        video.srcObject = null;
                        cameraInitialized = false;
                    }
                }

                function updateDashboard(data) {
                    if (data.length === 0) return;
                    
                    const latest = data[data.length - 1];
                    
                    // Update metric cards
                    updateMetric('stress', latest.facial.stress);
                    updateMetric('focus', latest.facial.focus);
                    updateMetric('confidence', latest.facial.confidence);
                    updateMetric('sentiment', latest.voice.sentiment);
                    
                    // Update chart
                    chart.data.labels = data.map((_, i) => i);
                    chart.data.datasets[0].data = data.map(d => d.facial.stress);
                    chart.data.datasets[1].data = data.map(d => d.facial.focus);
                    chart.data.datasets[2].data = data.map(d => d.facial.confidence);
                    chart.update('none');
                }

                function updateMetric(type, value) {
                    const valueEl = document.getElementById(type + 'Value');
                    const trendEl = document.getElementById(type + 'Trend');
                    
                    valueEl.textContent = Math.round(value * 100) + '%';
                    
                    let status = 'good';
                    let statusText = 'Good';
                    
                    if (type === 'stress' && value > 0.7) {
                        status = 'critical';
                        statusText = 'High stress detected';
                    } else if (type === 'stress' && value > 0.5) {
                        status = 'warning';
                        statusText = 'Moderate stress';
                    }
                    
                    trendEl.innerHTML = '<span class="status-indicator status-' + status + '"></span>' + statusText;
                }
            </script>
        </body>
        </html>`;
    }
}