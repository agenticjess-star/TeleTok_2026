import { GoogleGenerativeAI } from '@google/generative-ai';

interface FormattingResponse {
  formatted_text: string;
  video_type: string;
  key_takeaway?: string;
}

/**
 * Uses Google's Gemini to analyze and format a transcript based on the content type
 * @param transcriptionText The raw transcription text to format
 * @param apiKey Google Gemini API key
 * @returns A formatted version of the transcript with detected video type
 */
export async function formatTranscription(
  transcriptionText: string,
  apiKey: string
): Promise<FormattingResponse> {
  try {
    if (!apiKey) {
      throw new Error('Google Gemini API key is required');
    }
    
    if (!transcriptionText || transcriptionText.trim() === '') {
      return {
        formatted_text: '',
        video_type: 'Empty Transcript',
        key_takeaway: 'No transcript content to analyze'
      };
    }
    
    console.log("Sending transcript to Google Gemini for formatting");
    
    // Initialize the Gemini API
    const genAI = new GoogleGenerativeAI(apiKey);
    
    // Create a model instance with the correct API version
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-pro" });
    
    // Construct the system prompt with strict output formatting instructions
    const prompt = `You are an expert content analyzer specializing in TikTok video transcripts. Your goal is to transform raw transcripts into highly valuable, structured summaries that users can quickly digest, search, and reference - similar to SparkNotes for TikTok content.

PROCESS:
1. ANALYZE: First, carefully analyze the transcript to identify:
   - The primary content category (e.g., Tutorial, List, Review, Story, Educational, Advice, Recipe, etc.)
   - The specific subcategory (e.g., "Skincare Tutorial" not just "Tutorial")
   - The creator's main objective or value proposition

2. STRUCTURE: Then, create a logical structure based on the content type:
   - Tutorials → Clear, numbered steps with required materials at top
   - Lists → Ranked or categorized items with clear headers
   - Reviews → Product details, key pros/cons, verdict, alternatives
   - Educational → Core concepts, key facts, and practical applications
   - Advice → Problem definition, solution framework, and actionable takeaways
   - Stories → Setting, key events, conclusion, and lesson/takeaway
   - Recipes → Ingredients, prep time, clear steps, and pro tips

3. EXTRACT & REFINE: Extract only the essential information, removing:
   - Filler phrases and repetition
   - Self-promotion and tangential comments
   - Vague statements without specific value

4. FORMAT: Present the information in the most useful format:
   - Use clear hierarchical organization with headers and subheaders
   - Include bullet points for scanning when appropriate
   - Preserve any critical numbers, measurements, or specific instructions
   - Include a descriptive title that captures the core value proposition

Analyze and format the following TikTok video transcript: 
${transcriptionText}

EXAMPLES OF GOOD FORMATTING BY TYPE:
- Tutorial: Clear step-by-step process with prerequisites and expected outcomes
- Review: Product specs, standout features, limitations, and specific recommendations
- List: Ranked items with clear descriptions of why each matters
- Educational: Core concept explanation, supporting evidence, and practical applications
- Story: Condensed narrative highlighting only pivotal moments and the lesson
- Advice: Problem framing, solution framework, and specific action steps

Remember: Your goal is to create a reference-quality summary that delivers maximum value in minimum time. Focus on making the content actionable, searchable, and easily digestible.

IMPORTANT: Your response MUST be a valid JSON object with exactly these fields:
{
  "formatted_text": "The structured, valuable summary formatted for quick reference and action",
  "video_type": "Specific content type (e.g., 'Skincare Tutorial', 'Investment Advice', 'Recipe: Quick Dinner')",
  "key_takeaway": "One-sentence summary of the most valuable insight"
}

DO NOT include any explanations, markdown formatting, or additional text outside of the JSON object.`;
    
    // Call the Gemini API with response format specified
    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.2, // Lower temperature for more consistent output
        maxOutputTokens: 2048,
      }
    });
    
    const response = await result.response;
    const text = response.text().trim();
    
    // Parse the response
    try {
      // First try: direct JSON parse
      try {
        const parsedContent = JSON.parse(text);
        return {
          formatted_text: parsedContent.formatted_text || '',
          video_type: parsedContent.video_type || 'Unknown',
          key_takeaway: parsedContent.key_takeaway || ''
        };
      } catch (directParseError) {
        // Second try: find JSON pattern in the text
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const jsonString = jsonMatch[0];
          const parsedContent = JSON.parse(jsonString);
          
          return {
            formatted_text: parsedContent.formatted_text || '',
            video_type: parsedContent.video_type || 'Unknown',
            key_takeaway: parsedContent.key_takeaway || ''
          };
        }
        
        // Last resort: if no JSON found, manually construct a response
        // Split the text into paragraphs and use the first line as the video type
        const paragraphs = text.split('\n\n');
        const videoType = paragraphs[0] || 'Unknown Format';
        const formattedText = paragraphs.slice(1).join('\n\n') || text;
        
        console.warn("Could not parse JSON response, using fallback formatting");
        
        return {
          formatted_text: formattedText,
          video_type: videoType,
          key_takeaway: "Unable to generate key takeaway from response format"
        };
      }
    } catch (parseError) {
      console.error("Failed to parse Gemini response:", parseError);
      console.log("Raw response:", text);
      
      // If all parsing fails, return a safe fallback
      return {
        formatted_text: transcriptionText,
        video_type: "Formatting Error",
        key_takeaway: "Unable to extract key takeaway due to formatting error"
      };
    }
  } catch (error) {
    console.error("Error formatting transcription with Gemini:", error);
    
    // Provide more detailed error message and logging
    let errorMessage = "Formatting Error";
    if (error instanceof Error) {
      errorMessage = `Error: ${error.message.substring(0, 50)}...`;
      console.log("Detailed error:", error.message);
      
      if (error.message.includes("404") || error.message.includes("Not Found")) {
        console.log("This appears to be a model version issue. Check Gemini API version compatibility.");
      } else if (error.message.includes("403") || error.message.includes("Forbidden")) {
        console.log("This appears to be an authentication issue. Check API key permissions.");
      } else if (error.message.includes("429") || error.message.includes("Too Many Requests")) {
        console.log("Rate limit exceeded. Consider implementing retry logic with exponential backoff.");
      }
    }
    
    // Return the original text if formatting fails
    return {
      formatted_text: transcriptionText,
      video_type: errorMessage,
      key_takeaway: "Unable to process transcript due to API error"
    };
  }
}