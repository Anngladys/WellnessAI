import OpenAI from "openai";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "default_key"
});

interface JournalAnalysis {
  friendlySummary: string;
  professionalSummary: string;
  moodAnalysis: string;
  suggestions: string[];
  riskLevel: 'low' | 'medium' | 'high';
  keywords: string[];
}

export async function analyzeJournalEntry(
  content: string, 
  language: string = 'en',
  culturalContext: string = 'african'
): Promise<JournalAnalysis> {
  try {
    const languageMap = {
      'en': 'English',
      'sw': 'Swahili',
      'fr': 'French'
    };

    const lang = languageMap[language as keyof typeof languageMap] || 'English';
    
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: `You are a culturally-sensitive wellness AI assistant designed for African users. You understand diverse cultural contexts, languages, and mental health approaches across Africa. Your responses should be:
          
          1. Respectful of traditional values and family-oriented cultures
          2. Aware of socioeconomic realities and resilience practices
          3. Supportive without being diagnostic or clinical
          4. Encouraging community and spiritual wellness approaches
          5. Sensitive to language nuances in ${lang}
          
          Analyze the journal entry and provide insights in JSON format with these fields:
          - friendlySummary: Warm, encouraging summary for the user
          - professionalSummary: Clinical-style summary for HR/wellness professionals
          - moodAnalysis: Brief mood assessment
          - suggestions: Array of 3-4 culturally appropriate wellness suggestions
          - riskLevel: Assessment of mental health risk (low/medium/high)
          - keywords: Key emotional and thematic words from the entry
          
          If risk level is medium or high, include suggestions for professional support or community resources.`
        },
        {
          role: "user",
          content: `Please analyze this journal entry written in ${lang}: "${content}"`
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.7,
    });

    const analysis = JSON.parse(response.choices[0].message.content || '{}');
    
    return {
      friendlySummary: analysis.friendlySummary || "Your reflection shows thoughtfulness and self-awareness.",
      professionalSummary: analysis.professionalSummary || "Individual demonstrates reflective capacity and emotional awareness.",
      moodAnalysis: analysis.moodAnalysis || "Neutral emotional state observed.",
      suggestions: analysis.suggestions || [
        "Continue regular reflection practices",
        "Consider sharing thoughts with trusted friends or family",
        "Engage in community activities that bring joy"
      ],
      riskLevel: analysis.riskLevel || 'low',
      keywords: analysis.keywords || []
    };
  } catch (error) {
    console.error("OpenAI analysis error:", error);
    // Fallback response
    return {
      friendlySummary: "Thank you for sharing your thoughts. Your willingness to reflect is a positive step.",
      professionalSummary: "Individual engaged in self-reflection activity. Further assessment may be beneficial.",
      moodAnalysis: "Unable to complete automated analysis",
      suggestions: [
        "Continue journaling regularly",
        "Reach out to support networks when needed",
        "Practice mindfulness and gratitude"
      ],
      riskLevel: 'low',
      keywords: []
    };
  }
}

export async function generateJournalPrompt(
  language: string = 'en',
  category: string = 'reflection',
  culturalContext: string = 'african'
): Promise<string> {
  try {
    const languageMap = {
      'en': 'English',
      'sw': 'Swahili', 
      'fr': 'French'
    };

    const lang = languageMap[language as keyof typeof languageMap] || 'English';
    
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: `Generate a thoughtful, culturally-appropriate journaling prompt in ${lang} for African users. The prompt should:
          
          1. Be respectful of African cultural values and traditions
          2. Encourage introspection and emotional well-being
          3. Be relevant to modern African life experiences
          4. Use accessible language appropriate for the culture
          5. Focus on ${category} themes
          
          Respond with just the prompt text, no additional formatting.`
        },
        {
          role: "user",
          content: `Create a ${category} journaling prompt in ${lang}`
        }
      ],
      temperature: 0.8,
    });

    return response.choices[0].message.content?.trim() || "What thoughts are on your mind today?";
  } catch (error) {
    console.error("Prompt generation error:", error);
    
    // Fallback prompts by language
    const fallbackPrompts = {
      'en': "What small victory or moment of gratitude can you reflect on today?",
      'sw': "Ni ushindi gani mdogo au wakati wa shukrani unaweza kufikiri leo?",
      'fr': "Quelle petite victoire ou moment de gratitude pouvez-vous réfléchir aujourd'hui?"
    };
    
    return fallbackPrompts[language as keyof typeof fallbackPrompts] || fallbackPrompts.en;
  }
}
