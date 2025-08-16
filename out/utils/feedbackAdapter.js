"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FeedbackAdapter = void 0;
class FeedbackAdapter {
    constructor() {
        this.emotionHistory = [];
        this.maxHistorySize = 10;
    }
    adaptFeedback(emotions) {
        this.updateHistory(emotions);
        const avgStress = this.calculateAverageStress();
        const avgFrustration = this.calculateAverageFrustration();
        return {
            shouldAdjust: avgStress > 0.6 || avgFrustration > 0.5,
            stressLevel: avgStress,
            adjustmentType: this.determineAdjustmentType(avgStress, avgFrustration),
            suggestedBreak: avgStress > 0.8 && avgFrustration > 0.7
        };
    }
    updateHistory(emotions) {
        this.emotionHistory.push(emotions);
        if (this.emotionHistory.length > this.maxHistorySize) {
            this.emotionHistory.shift();
        }
    }
    calculateAverageStress() {
        if (this.emotionHistory.length === 0)
            return 0;
        const sum = this.emotionHistory.reduce((acc, data) => acc + data.facial.stress, 0);
        return sum / this.emotionHistory.length;
    }
    calculateAverageFrustration() {
        if (this.emotionHistory.length === 0)
            return 0;
        const sum = this.emotionHistory.reduce((acc, data) => acc + data.facial.frustration, 0);
        return sum / this.emotionHistory.length;
    }
    determineAdjustmentType(stress, frustration) {
        if (stress > 0.7 || frustration > 0.6) {
            return 'soften';
        }
        else if (stress < 0.3 && frustration < 0.2) {
            return 'encourage';
        }
        return 'neutral';
    }
    softenMessage(originalMessage) {
        const softeningMap = {
            'Error': 'Suggestion',
            'must': 'should',
            'required': 'recommended',
            'invalid': 'needs adjustment',
            'wrong': 'could be improved',
            'bad': 'suboptimal',
            'fail': 'needs attention'
        };
        let softenedMessage = originalMessage;
        Object.entries(softeningMap).forEach(([harsh, gentle]) => {
            softenedMessage = softenedMessage.replace(new RegExp(harsh, 'gi'), gentle);
        });
        return `💡 ${softenedMessage}`;
    }
    encourageMessage(originalMessage) {
        const encouragingPrefixes = [
            '🚀 Great progress! ',
            '✨ You\'re doing well! ',
            '💪 Keep it up! ',
            '🎯 Nice work! '
        ];
        const randomPrefix = encouragingPrefixes[Math.floor(Math.random() * encouragingPrefixes.length)];
        return randomPrefix + originalMessage;
    }
}
exports.FeedbackAdapter = FeedbackAdapter;
//# sourceMappingURL=feedbackAdapter.js.map