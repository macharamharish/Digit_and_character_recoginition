
import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Brain, Sparkles, Zap, Target, Pen, Upload } from 'lucide-react';
import { toast } from "sonner";
import DrawingCanvas from '@/components/DrawingCanvas';
import ImageUpload from '@/components/ImageUpload';
import RecognitionResults from '@/components/RecognitionResults';
import { geminiService, RecognitionResult } from '@/services/geminiService';

const Index = () => {
  const [currentImage, setCurrentImage] = useState<string>('');
  const [result, setResult] = useState<RecognitionResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [activeTab, setActiveTab] = useState('draw');

  const handleImageChange = (imageDataUrl: string) => {
    setCurrentImage(imageDataUrl);
    if (!imageDataUrl) {
      setResult(null);
    }
  };

  const analyzeHandwriting = async () => {
    if (!currentImage) {
      toast.error("Please draw something or upload an image first!");
      return;
    }

    setIsAnalyzing(true);
    setResult(null);

    try {
      console.log("Starting analysis...");
      const recognitionResult = await geminiService.recognizeHandwriting(currentImage);
      console.log("Analysis complete:", recognitionResult);
      
      setResult(recognitionResult);
      
      if (recognitionResult.prediction !== "Error") {
        toast.success(`Recognized: ${recognitionResult.prediction}`);
      }
    } catch (error) {
      console.error("Analysis failed:", error);
      toast.error("Failed to analyze handwriting. Please try again.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen neural-bg">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="relative">
              <Brain className="w-12 h-12 text-white neural-pulse" />
              <Sparkles className="w-6 h-6 text-yellow-300 absolute -top-1 -right-1 animate-pulse" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-white">
              DigitScribe AI
            </h1>
          </div>
          
          <p className="text-xl text-purple-100 mb-8 max-w-3xl mx-auto leading-relaxed">
            Advanced handwritten digit and character recognition powered by Gemini 2.0 Flash. 
            Draw any digit (0-9) or character (A-Z, a-z) or upload an image and watch our neural networks analyze your handwriting in real-time.
          </p>

          {/* Feature highlights */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto mb-8">
            <Card className="p-4 bg-white/10 backdrop-blur border-white/20 text-white">
              <div className="flex items-center gap-3 mb-2">
                <Zap className="w-6 h-6 text-yellow-300" />
                <h3 className="font-semibold">Real-time Analysis</h3>
              </div>
              <p className="text-purple-100 text-sm">
                Instant recognition with neural network processing
              </p>
            </Card>
            
            <Card className="p-4 bg-white/10 backdrop-blur border-white/20 text-white">
              <div className="flex items-center gap-3 mb-2">
                <Target className="w-6 h-6 text-green-300" />
                <h3 className="font-semibold">High Accuracy</h3>
              </div>
              <p className="text-purple-100 text-sm">
                Advanced AI models for precise character recognition
              </p>
            </Card>
            
            <Card className="p-4 bg-white/10 backdrop-blur border-white/20 text-white">
              <div className="flex items-center gap-3 mb-2">
                <Brain className="w-6 h-6 text-blue-300" />
                <h3 className="font-semibold">Smart Explanations</h3>
              </div>
              <p className="text-purple-100 text-sm">
                Detailed AI analysis of your handwriting patterns
              </p>
            </Card>
          </div>
        </div>

        {/* Main Application */}
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Input Methods */}
            <div className="space-y-6">
              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid w-full grid-cols-2 bg-white/10 backdrop-blur border-white/20">
                  <TabsTrigger 
                    value="draw" 
                    className="flex items-center gap-2 data-[state=active]:bg-white/20 data-[state=active]:text-white text-purple-100"
                  >
                    <Pen className="w-4 h-4" />
                    Draw
                  </TabsTrigger>
                  <TabsTrigger 
                    value="upload" 
                    className="flex items-center gap-2 data-[state=active]:bg-white/20 data-[state=active]:text-white text-purple-100"
                  >
                    <Upload className="w-4 h-4" />
                    Upload
                  </TabsTrigger>
                </TabsList>
                
                <TabsContent value="draw" className="mt-6">
                  <DrawingCanvas 
                    onImageChange={handleImageChange}
                    isAnalyzing={isAnalyzing}
                  />
                </TabsContent>
                
                <TabsContent value="upload" className="mt-6">
                  <ImageUpload 
                    onImageUpload={handleImageChange}
                    isAnalyzing={isAnalyzing}
                  />
                </TabsContent>
              </Tabs>
              
              <div className="flex justify-center">
                <Button 
                  onClick={analyzeHandwriting}
                  disabled={!currentImage || isAnalyzing}
                  size="lg"
                  className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white px-8 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
                >
                  {isAnalyzing ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                      Analyzing with AI...
                    </>
                  ) : (
                    <>
                      <Brain className="w-5 h-5 mr-2" />
                      Analyze {activeTab === 'draw' ? 'Handwriting' : 'Image'}
                    </>
                  )}
                </Button>
              </div>
            </div>

            {/* Results */}
            <div>
              <RecognitionResults 
                result={result}
                isAnalyzing={isAnalyzing}
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-16 text-purple-100">
          <p className="text-lg mb-4">
            Powered by Google Gemini 2.0 Flash & Advanced Neural Networks
          </p>
          <div className="flex items-center justify-center gap-2 text-sm opacity-75">
            <Brain className="w-4 h-4" />
            <span>Real-world applications: Digital forms, postal automation, educational tools</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;
