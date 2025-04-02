import { GoogleGenerativeAI } from '@google/generative-ai';

interface FormattingResponse {
  formatted_text: string;
  video_type: string;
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
        video_type: 'Empty Transcript'
      };
    }
    
    console.log("Sending transcript to Google Gemini for formatting");
    
    // Initialize the Gemini API
    const genAI = new GoogleGenerativeAI(apiKey);
    
    // Create a model instance with the correct API version
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-pro" });
    
    // Construct the system prompt with strict output formatting instructions
    const prompt = `You are an AI assistant specializing in analyzing, summarizing, and formatting TikTok video transcripts.

Your task is to:
1. Determine the type of video content (e.g., "Top 10 List", "How-To Tutorial", "Product Review", "Story/Narrative", "Educational", etc.)
2. Extract and organize the KEY POINTS only into a concise, structured format appropriate for that content type.
3. IMPORTANT: Do NOT simply reformat the entire transcript. Instead, identify and present ONLY the essential information.

Formatting guidelines by content type:
- For "Top Lists": Create a numbered list with only the essential items and a clear title
- For "How-To Videos": Create numbered step-by-step instructions (each step should be 1-2 sentences maximum)
- For "Reviews": Extract only the key pros, cons, and conclusion (bullet points preferred)
- For "Recipes": Concise ingredients list and abbreviated preparation steps
- For "Educational": Extract 3-5 main teaching points or facts with a title
- For "Stories/Personal Experiences": Create a 2-3 sentence summary followed by 2-4 key moments
- For "Advice/Tips": Extract only the specific actionable advice as bullet points

For ALL types:
- Reduce length by at least 50% compared to the original transcript
- Remove filler words, repetitions, and tangential content
- Focus on actionable information or key insights
- Include a brief, descriptive title at the top (e.g., "5 Tips for Better Sleep" or "Quick Chocolate Chip Cookie Recipe")
- Use clear, concise language

Analyze and format the following TikTok video transcript: 
${transcriptionText}

IMPORTANT: Your response MUST be a valid JSON object with exactly these two fields:
{
  "formatted_text": "The concise, formatted key points from the transcript",
  "video_type": "The detected video type (e.g., 'How-To Tutorial', 'Top 10 List', etc.)"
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
          video_type: parsedContent.video_type || 'Unknown'
        };
      } catch (directParseError) {
        // Second try: find JSON pattern in the text
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const jsonString = jsonMatch[0];
          const parsedContent = JSON.parse(jsonString);
          
          return {
            formatted_text: parsedContent.formatted_text || '',
            video_type: parsedContent.video_type || 'Unknown'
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
          video_type: videoType
        };
      }
    } catch (parseError) {
      console.error("Failed to parse Gemini response:", parseError);
      console.log("Raw response:", text);
      
      // If all parsing fails, return a safe fallback
      return {
        formatted_text: transcriptionText,
        video_type: "Formatting Error"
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
      video_type: errorMessage
    };
  }
}