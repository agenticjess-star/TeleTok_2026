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
    
    console.log("Sending transcript to Google Gemini for formatting");
    
    // Initialize the Gemini API
    const genAI = new GoogleGenerativeAI(apiKey);
    
    // Create a model instance with the correct API version
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-pro" });
    
    // Construct the system prompt
    const prompt = `You are an AI assistant specializing in analyzing and formatting TikTok video transcripts.
Your task is to:
1. Determine the type of video content (e.g., "Top 10 List", "How-To Tutorial", "Product Review", "Story/Narrative", etc.)
2. Format the raw transcript into a more readable, structured format appropriate for that content type.

For example:
- For "Top Lists": Create a numbered list with a title
- For "How-To Videos": Create step-by-step instructions with a title
- For "Reviews": Organize into sections (pros, cons, conclusion)
- For "Recipes": Format as ingredients list and preparation steps
- For "Stories/Personal Experiences": Format as a narrative with paragraph breaks

Format the following TikTok video transcript: 
${transcriptionText}

Respond in JSON format with the following structure:
{
  "formatted_text": "The formatted transcript text",
  "video_type": "The detected video type (e.g., 'How-To Tutorial', 'Top 10 List', etc.)"
}`;
    
    // Call the Gemini API
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    // Parse the response
    try {
      // Try to find JSON in the response
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      const jsonString = jsonMatch ? jsonMatch[0] : text;
      const parsedContent = JSON.parse(jsonString);
      
      // Extract formatted text and video type
      const formatted_text = parsedContent.formatted_text || parsedContent.formattedText || parsedContent.text;
      const video_type = parsedContent.video_type || parsedContent.videoType || parsedContent.type || "Unknown";
      
      console.log(`Gemini detected video type: ${video_type}`);
      
      return {
        formatted_text,
        video_type
      };
    } catch (parseError) {
      console.error("Failed to parse Gemini response:", parseError);
      console.log("Raw response:", text);
      
      // If parsing fails, use the raw response text
      return {
        formatted_text: text,
        video_type: "Unknown Format"
      };
    }
  } catch (error) {
    console.error("Error formatting transcription with Gemini:", error);
    
    // Provide more detailed error message
    let errorMessage = "Error - Formatting Failed";
    if (error instanceof Error) {
      // Include part of the error message for debugging
      errorMessage = `Error - ${error.message.substring(0, 50)}...`;
      console.log("Detailed error:", error.message);
      
      // Check for specific error types
      if (error.message.includes("404") || error.message.includes("Not Found")) {
        console.log("This appears to be a model version issue. Check Gemini API version compatibility.");
      } else if (error.message.includes("403") || error.message.includes("Forbidden")) {
        console.log("This appears to be an authentication issue. Check API key permissions.");
      }
    }
    
    // Return the original text if formatting fails
    return {
      formatted_text: transcriptionText,
      video_type: errorMessage
    };
  }
}