import axios from 'axios';

interface FormattingResponse {
  formatted_text: string;
  video_type: string;
}

/**
 * Uses OpenAI to analyze and format a transcript based on the content type
 * @param transcriptionText The raw transcription text to format
 * @param apiKey OpenAI API key
 * @returns A formatted version of the transcript with detected video type
 */
export async function formatTranscription(
  transcriptionText: string,
  apiKey: string
): Promise<FormattingResponse> {
  try {
    if (!apiKey) {
      throw new Error('OpenAI API key is required');
    }
    
    console.log("Sending transcript to OpenAI for formatting");
    
    // Set up OpenAI API request headers
    const headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    };
    
    // Construct the system prompt
    const systemPrompt = `You are an AI assistant specializing in analyzing and formatting TikTok video transcripts.
Your task is to:
1. Determine the type of video content (e.g., "Top 10 List", "How-To Tutorial", "Product Review", "Story/Narrative", etc.)
2. Format the raw transcript into a more readable, structured format appropriate for that content type.

For example:
- For "Top Lists": Create a numbered list with a title
- For "How-To Videos": Create step-by-step instructions with a title
- For "Reviews": Organize into sections (pros, cons, conclusion)
- For "Recipes": Format as ingredients list and preparation steps
- For "Stories/Personal Experiences": Format as a narrative with paragraph breaks

Provide your response as a cleanly formatted text that matches the content. Always include appropriate line breaks, numbering, bullet points, or section headers as needed.`;
    
    // Construct the request body
    const requestBody = {
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: systemPrompt
        },
        {
          role: "user", 
          content: `Format this TikTok video transcript: ${transcriptionText}`
        }
      ],
      temperature: 0.7,
      response_format: { type: "json_object" },
      max_tokens: 1000
    };
    
    // Make the API request to OpenAI
    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      requestBody,
      { headers }
    );
    
    // Extract the assistant's response
    if (response.data && 
        response.data.choices && 
        response.data.choices.length > 0 && 
        response.data.choices[0].message) {
      
      // Parse the response
      try {
        const content = response.data.choices[0].message.content;
        const parsedContent = JSON.parse(content);
        
        // Extract formatted text and video type
        const formatted_text = parsedContent.formatted_text || parsedContent.formattedText || parsedContent.text;
        const video_type = parsedContent.video_type || parsedContent.videoType || parsedContent.type || "Unknown";
        
        console.log(`OpenAI detected video type: ${video_type}`);
        
        return {
          formatted_text,
          video_type
        };
      } catch (parseError) {
        console.error("Failed to parse OpenAI response:", parseError);
        // If parsing fails, use the raw content
        const rawContent = response.data.choices[0].message.content;
        return {
          formatted_text: rawContent,
          video_type: "Unknown"
        };
      }
    } else {
      throw new Error("Invalid response structure from OpenAI");
    }
  } catch (error) {
    console.error("Error formatting transcription with OpenAI:", error);
    
    // Return the original text if formatting fails
    return {
      formatted_text: transcriptionText,
      video_type: "Error - Formatting Failed"
    };
  }
}