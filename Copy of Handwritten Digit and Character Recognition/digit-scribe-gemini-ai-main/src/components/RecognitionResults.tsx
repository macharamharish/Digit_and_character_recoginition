
import React from 'react';
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Brain, Target, MessageSquare, Lightbulb } from 'lucide-react';
import { RecognitionResult } from '@/services/geminiService';

interface RecognitionResultsProps {
  result: RecognitionResult | null;
  isAnalyzing: boolean;
}

const RecognitionResults: React.FC<RecognitionResultsProps> = ({ result, isAnalyzing }) => {
  if (isAnalyzing) {
    return (
      <Card className="p-6 neural-pulse">
        <div className="flex items-center justify-center space-y-4 flex-col">
          <div className="flex items-center gap-3">
            <Brain className="w-8 h-8 text-purple-600 animate-pulse" />
            <div className="text-lg font-semibold text-gray-800">AI Neural Analysis</div>
          </div>
          <div className="w-16 h-16 border-4 border-purple-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-gray-600 text-center">
            Processing handwriting patterns through neural networks...
          </p>
        </div>
      </Card>
    );
  }

  if (!result) {
    return (
      <Card className="p-6 border-dashed border-2 border-gray-300">
        <div className="text-center space-y-4">
          <Brain className="w-16 h-16 text-gray-400 mx-auto" />
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Ready for Analysis</h3>
            <p className="text-gray-600">
              Draw something on the canvas above and the AI will analyze your handwriting using advanced neural networks.
            </p>
          </div>
        </div>
      </Card>
    );
  }

  const getConfidenceColor = (confidence: string) => {
    switch (confidence.toLowerCase()) {
      case 'high': return 'bg-green-100 text-green-800 border-green-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getConfidenceIcon = (confidence: string) => {
    switch (confidence.toLowerCase()) {
      case 'high': return '🎯';
      case 'medium': return '🔍';
      case 'low': return '❓';
      default: return '🤖';
    }
  };

  return (
    <Card className="p-6 space-y-6">
      <div className="flex items-center gap-3 mb-4">
        <Brain className="w-6 h-6 text-purple-600" />
        <h3 className="text-lg font-semibold text-gray-800">AI Recognition Results</h3>
      </div>

      {/* Main Prediction */}
      <div className="text-center space-y-4">
        <div className="flex items-center justify-center gap-4">
          <div className="text-6xl font-bold text-purple-600 bg-purple-50 rounded-2xl p-6 border-2 border-purple-200">
            {result.prediction}
          </div>
        </div>
        
        <div className="flex items-center justify-center gap-2">
          <Target className="w-4 h-4" />
          <span className="font-medium text-gray-700">Prediction:</span>
          <Badge variant="outline" className="text-lg px-3 py-1">
            {result.prediction}
          </Badge>
        </div>
      </div>

      {/* Confidence Level */}
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <span className="text-2xl">{getConfidenceIcon(result.confidence)}</span>
          <span className="font-medium text-gray-700">Confidence Level</span>
        </div>
        <Badge className={`${getConfidenceColor(result.confidence)} text-sm px-3 py-1`}>
          {result.confidence.toUpperCase()} CONFIDENCE
        </Badge>
      </div>

      {/* AI Explanation */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-blue-600" />
          <span className="font-medium text-gray-700">AI Analysis</span>
        </div>
        <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
          <p className="text-gray-700 leading-relaxed">{result.explanation}</p>
        </div>
      </div>

      {/* Alternative Suggestions */}
      {result.suggestions && result.suggestions.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-amber-600" />
            <span className="font-medium text-gray-700">Alternative Possibilities</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {result.suggestions.map((suggestion, index) => (
              <Badge 
                key={index} 
                variant="secondary" 
                className="bg-amber-50 text-amber-800 border border-amber-200"
              >
                {suggestion}
              </Badge>
            ))}
          </div>
        </div>
      )}

      <div className="pt-4 border-t border-gray-200">
        <div className="flex items-center justify-center gap-2 text-sm text-gray-500">
          <Brain className="w-4 h-4" />
          <span>Powered by Gemini 2.0 Flash Neural Networks</span>
        </div>
      </div>
    </Card>
  );
};

export default RecognitionResults;
