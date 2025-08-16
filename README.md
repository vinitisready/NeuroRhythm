# 🧠 NeuroRhythm Link

> A VS Code extension that adapts code review feedback using real-time facial and voice emotion detection.

## ✨ Features

- **Real-time Emotion Detection** - CNN+RNN models for micro-expression and sentiment analysis
- **<200ms Processing Latency** - Optimized for real-time performance
- **Adaptive Feedback** - Automatically adjusts code review tone based on stress levels
- **Live Dashboard** - Visual emotion tracking and productivity metrics
- **Stress Reduction** - Softens harsh feedback when high stress is detected

## 🚀 Quick Start

1. **Install Dependencies**
   ```bash
   cd neurorhythm-link
   npm install
   ```

2. **Compile TypeScript**
   ```bash
   npm run compile
   ```

3. **Open in VS Code**
   - Press `F5` to launch extension development host
   - Run command: "Start NeuroRhythm Session"

## 🛠️ Architecture

### Emotion Detection Pipeline
- **Facial Analysis**: CNN model processes webcam frames for micro-expressions
- **Voice Analysis**: RNN model analyzes audio for sentiment and energy
- **Real-time Processing**: <200ms latency requirement maintained

### Adaptive Algorithms
- **Stress Detection**: Monitors facial stress indicators and voice patterns
- **Feedback Modification**: Softens harsh language when stress levels are high
- **Productivity Tracking**: Correlates emotions with coding productivity

## 📊 Models

The extension uses custom-trained models:
- **Face Emotion CNN**: Detects stress, frustration, confidence, focus
- **Voice Sentiment RNN**: Analyzes sentiment, energy, clarity

## 🎯 Usage

1. Start a NeuroRhythm session
2. Begin code review or development
3. Extension monitors emotions in real-time
4. Feedback automatically adapts to your emotional state
5. View live metrics in the dashboard

## 🔧 Configuration

The extension automatically:
- Initializes camera and microphone access
- Loads pre-trained ML models
- Starts emotion monitoring at 200ms intervals
- Adapts VS Code diagnostics and feedback

## 📈 Dashboard Metrics

- **Stress Level**: Real-time stress detection
- **Focus Score**: Concentration measurement
- **Confidence**: Self-assurance indicators
- **Voice Sentiment**: Audio emotion analysis

## 🤝 Contributing

This is a proof-of-concept implementation. To enhance:
1. Train custom models on larger datasets
2. Add more emotion categories
3. Implement advanced stress reduction algorithms
4. Add team collaboration features

## 📝 License

MIT License - Built for improving developer well-being and productivity.