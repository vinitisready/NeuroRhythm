import * as vscode from 'vscode';
import { EmotionDetector } from './models/emotionDetector';
import { FeedbackAdapter, AdaptiveFeedback } from './utils/feedbackAdapter';
import { Dashboard } from './utils/dashboard';

let emotionDetector: EmotionDetector;
let feedbackAdapter: FeedbackAdapter;
let dashboard: Dashboard;
let isSessionActive = false;

export function activate(context: vscode.ExtensionContext) {
    emotionDetector = new EmotionDetector();
    feedbackAdapter = new FeedbackAdapter();
    dashboard = new Dashboard(context);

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
            
        } catch (error) {
            vscode.window.showErrorMessage(`Failed to start NeuroRhythm: ${error}`);
        }
    });

    const stopSession = vscode.commands.registerCommand('neurorhythm.stopSession', () => {
        if (!isSessionActive) return;
        
        emotionDetector.stop();
        isSessionActive = false;
        vscode.window.showInformationMessage('NeuroRhythm session stopped');
    });

    const showDashboard = vscode.commands.registerCommand('neurorhythm.showDashboard', () => {
        dashboard.show();
    });

    context.subscriptions.push(startSession, stopSession, showDashboard);
}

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
            
        } catch (error) {
            console.error('Emotion detection error:', error);
        }
    }, 200); // <200ms processing requirement
}

function applyAdaptiveFeedback(feedback: AdaptiveFeedback) {
    const editor = vscode.window.activeTextEditor;
    if (!editor) return;

    // Apply stress-reducing modifications to diagnostics
    if (feedback.stressLevel > 0.7) {
        vscode.window.showInformationMessage('💡 High stress detected - taking a gentler approach');
    }
}

export function deactivate() {
    if (emotionDetector) {
        emotionDetector.stop();
    }
}