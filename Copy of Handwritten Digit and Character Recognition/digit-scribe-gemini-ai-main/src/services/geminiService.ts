
import { toast } from "sonner";

const GEMINI_API_KEY = "AIzaSyA6WgAloo63WAXxCEGdo-HlENlcca76S08";

export interface RecognitionResult {
  prediction: string;
  confidence: string;
  explanation: string;
  suggestions?: string[];
}

export class GeminiService {
  private apiKey: string;

  constructor(apiKey: string = GEMINI_API_KEY) {
    this.apiKey = apiKey;
  }

  async recognizeHandwriting(imageDataUrl: string): Promise<RecognitionResult> {
    try {
      console.log("Starting handwriting recognition with Gemini API...");
      
      // Convert data URL to base64
      const base64Data = imageDataUrl.split(',')[1];
      
      const requestBody = {
        contents: [
          {
            parts: [
              {
                text: `Analyze this handwritten image and identify what digit (0-9) or character (A-Z, a-z) it represents. 

Please provide your response in the following JSON format:
{
  "prediction": "the most likely character/digit",
  "confidence": "high/medium/low confidence level",
  "explanation": "detailed explanation of what you see and why you made this prediction",
  "suggestions": ["alternative possibilities if confidence is not high"]
}

Focus on:
1. The shape and stroke patterns
2. Overall structure and proportions
3. Any distinguishing features
4. Confidence level in your prediction
5. Alternative interpretations if the writing is ambiguous`
              },
              {
                inline_data: {
                  mime_type: "image/png",
                  data: base64Data
                }
              }
            ]
          }
        ],
        generationConfig: {
          temperature: 0.1,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 1024,
        }
      };

      console.log("Sending request to Gemini API...");
      
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key=${this.apiKey}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody)
      });

      if (!response.ok) {
        const errorData = await response.text();
        console.error("API Error Response:", errorData);
        throw new Error(`API request failed: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      console.log("Gemini API Response:", data);

      if (!data.candidates?.[0]?.content?.parts?.[0]?.text) {
        throw new Error("Invalid response format from Gemini API");
      }

      const responseText = data.candidates[0].content.parts[0].text;
      console.log("Raw response text:", responseText);

      // Try to parse JSON from the response
      try {
        // Look for JSON within the response text
        const jsonMatch = responseText.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const result = JSON.parse(jsonMatch[0]);
          return {
            prediction: result.prediction || "Unknown",
            confidence: result.confidence || "low",
            explanation: result.explanation || "Unable to analyze the handwriting clearly.",
            suggestions: result.suggestions || []
          };
        }
      } catch (parseError) {
        console.log("Failed to parse JSON, using fallback parsing...");
      }

      // Fallback: extract information from text response
      return {
        prediction: this.extractPrediction(responseText),
        confidence: this.extractConfidence(responseText),
        explanation: responseText.length > 200 ? responseText.substring(0, 200) + "..." : responseText,
        suggestions: []
      };

    } catch (error) {
      console.error("Error in handwriting recognition:", error);
      toast.error("Failed to analyze handwriting. Please try again.");
      
      return {
        prediction: "Error",
        confidence: "low",
        explanation: "Sorry, I couldn't analyze the handwriting. Please ensure you've drawn clearly and try again.",
        suggestions: []
      };
    }
  }

  private extractPrediction(text: string): string {
    // Look for common patterns to extract the prediction
    const patterns = [
      /(?:prediction|character|digit|letter).*?(?:is|:|=)\s*["']?([A-Za-z0-9])["']?/i,
      /(?:looks like|appears to be|seems like)\s*["']?([A-Za-z0-9])["']?/i,
      /["']([A-Za-z0-9])["']/,
    ];

    for (const pattern of patterns) {
      const match = text.match(pattern);
      if (match && match[1]) {
        return match[1];
      }
    }

    return "Unknown";
  }

  private extractConfidence(text: string): string {
    const lowConfidence = /(?:low|uncertain|unclear|difficult|ambiguous)/i;
    const highConfidence = /(?:high|confident|clear|certain|obvious)/i;

    if (highConfidence.test(text)) return "high";
    if (lowConfidence.test(text)) return "low";
    return "medium";
  }
}

export const geminiService = new GeminiService();
