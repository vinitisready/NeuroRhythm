"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deactivate = exports.activate = void 0;
const vscode = require("vscode");
const emotionDetector_1 = require("./models/emotionDetector");
const feedbackAdapter_1 = require("./utils/feedbackAdapter");
const dashboard_1 = require("./utils/dashboard");
let emotionDetector;
let feedbackAdapter;
let dashboard;
let isSessionActive = false;
function activate(context) {
    emotionDetector = new emotionDetector_1.EmotionDetector();
    feedbackAdapter = new feedbackAdapter_1.FeedbackAdapter();
    dashboard = new dashboard_1.Dashboard(context);
    const startSession = vscode.commands.registerCommand('neurorhythm.startSession', async () => {
        if (isSessionActive) {
            vscode.window.showWarningMessage('NeuroRhythm session already active');
            return;
        }
        try {
            await emotionDetector.initialize();
            isSessionActive = true;
            vscode.window.showInformationMessage('NeuroRhythm session started - monitoring emotions');
            // Start emotion monitoring
            startEmotionMonitoring();
        }
        catch (error) {
            vscode.window.showErrorMessage(`Failed to start NeuroRhythm: ${error}`);
        }
    });
    const stopSession = vscode.commands.registerCommand('neurorhythm.stopSession', () => {
        if (!isSessionActive)
            return;
        emotionDetector.stop();
        isSessionActive = false;
        vscode.window.showInformationMessage('NeuroRhythm session stopped');
    });
    const showDashboard = vscode.commands.registerCommand('neurorhythm.showDashboard', () => {
        dashboard.show();
    });
    context.subscriptions.push(startSession, stopSession, showDashboard);
}
exports.activate = activate;
function startEmotionMonitoring() {
    const interval = setInterval(async () => {
        if (!isSessionActive) {
            clearInterval(interval);
            return;
        }
        try {
            const emotions = await emotionDetector.detectEmotions();
            const adaptedFeedback = feedbackAdapter.adaptFeedback(emotions);
            dashboard.updateEmotionData(emotions);
            // Apply adaptive feedback to current code review
            if (adaptedFeedback.shouldAdjust) {
                applyAdaptiveFeedback(adaptedFeedback);
            }
        }
        catch (error) {
            console.error('Emotion detection error:', error);
        }
    }, 200); // <200ms processing requirement
}
function applyAdaptiveFeedback(feedback) {
    const editor = vscode.window.activeTextEditor;
    if (!editor)
        return;
    // Apply stress-reducing modifications to diagnostics
    if (feedback.stressLevel > 0.7) {
        vscode.window.showInformationMessage('💡 High stress detected - taking a gentler approach');
    }
}
function deactivate() {
    if (emotionDetector) {
        emotionDetector.stop();
    }
}
exports.deactivate = deactivate;
//# sourceMappingURL=extension.js.map