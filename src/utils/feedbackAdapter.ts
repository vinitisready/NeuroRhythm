import { EmotionData } from '../models/emotionDetector';

export interface AdaptiveFeedback {
    shouldAdjust: boolean;
    stressLevel: number;
    adjustmentType: 'soften' | 'encourage' | 'neutral';
    suggestedBreak: boolean;
}

export class FeedbackAdapter {
    private emotionHistory: EmotionData[] = [];
    private readonly maxHistorySize = 10;

    adaptFeedback(emotions: EmotionData): AdaptiveFeedback {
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

    private updateHistory(emotions: EmotionData): void {
        this.emotionHistory.push(emotions);
        if (this.emotionHistory.length > this.maxHistorySize) {
            this.emotionHistory.shift();
        }
    }

    private calculateAverageStress(): number {
        if (this.emotionHistory.length === 0) return 0;
        
        const sum = this.emotionHistory.reduce((acc, data) => acc + data.facial.stress, 0);
        return sum / this.emotionHistory.length;
    }

    private calculateAverageFrustration(): number {
        if (this.emotionHistory.length === 0) return 0;
        
        const sum = this.emotionHistory.reduce((acc, data) => acc + data.facial.frustration, 0);
        return sum / this.emotionHistory.length;
    }

    private determineAdjustmentType(stress: number, frustration: number): 'soften' | 'encourage' | 'neutral' {
        if (stress > 0.7 || frustration > 0.6) {
            return 'soften';
        } else if (stress < 0.3 && frustration < 0.2) {
            return 'encourage';
        }
        return 'neutral';
    }

    softenMessage(originalMessage: string): string {
        const softeningMap: { [key: string]: string } = {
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

    encourageMessage(originalMessage: string): string {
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