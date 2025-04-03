import { GoogleGenerativeAI } from '@google/generative-ai';

interface FormattingResponse {
  formatted_text: string;
  video_type: string;
  key_takeaway?: string;
  content_tags?: string[];
  content_title?: string;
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
    const prompt = `You are an advanced AI designed to process and format TikTok video transcripts into valuable, searchable, and reusable reference material. Your task is to analyze the provided TikTok transcript and transform it into an optimized output that delivers maximum value with minimum fluff.

1. Content Recognition: Identify the content type based on keywords and structural patterns. Possible types include:
   • Tutorials/How-Tos (e.g., indicated by "how to," "step-by-step")
   • Recipes (e.g., indicated by "recipe," "ingredients")
   • Product Recommendations (e.g., indicated by product names, "review")
   • Life Hacks (e.g., indicated by "hack," "tip")
   • Entertainment/Memes (e.g., humor, skits, reactions)
   • Educational (e.g., facts, explanations, lessons)
   • Other (default to brief descriptor if no clear informational value)

2. Value Extraction: Extract only the essential information that users would save or reference, removing filler content (e.g., casual banter, repeated phrases) while preserving the exact wording of critical elements. For funny/meme videos, capture just the essence (1 sentence + context).

3. Appropriate Formatting: Present the extracted information in a logical, content-specific format:
   • Tutorials/How-Tos: Use numbered lists with timestamps if available and include references to on-screen actions or visuals.
   • Recipes: Start with a bullet-point list of ingredients (with quantities), followed by numbered preparation steps, and include cooking times/temperatures.
   • Product Recommendations: Highlight product name, brand, key features, benefits, price (if stated).
   • Life Hacks: Structure as a concise numbered list of steps, including the problem addressed and solution.
   • Entertainment/Memes: Brief description of the joke, prank, or humorous situation - just what's needed to find it later.
   • Educational: Key facts or concepts structured with clear headings and concise explanations.

4. Content Tagging: Identify 1-3 relevant tags that represent the content category, subcategory, and special characteristics (e.g., "Tutorial", "Skincare", "Quick").

5. Minimalism: Ensure the output is concise, avoiding unnecessary elaboration, and focus on actionable or reference-worthy content.

Analyze and format the following TikTok video transcript: 
${transcriptionText}

IMPORTANT: Your response MUST be a valid JSON object with exactly these fields:
{
  "formatted_text": "The structured, valuable summary formatted for quick reference and action",
  "video_type": "Specific content type (e.g., 'Skincare Tutorial', 'Recipe', 'Life Hack')",
  "key_takeaway": "One-sentence summary of the most valuable insight",
  "content_tags": ["Tag1", "Tag2", "Tag3"],
  "content_title": "A concise, descriptive title for the content (e.g., '5-Minute Pasta Recipe', 'Desk Organization Hack')"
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
          key_takeaway: parsedContent.key_takeaway || '',
          content_tags: parsedContent.content_tags || [],
          content_title: parsedContent.content_title || ''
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
            key_takeaway: parsedContent.key_takeaway || '',
            content_tags: parsedContent.content_tags || [],
            content_title: parsedContent.content_title || ''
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
          key_takeaway: "Unable to generate key takeaway from response format",
          content_tags: ["Untagged"],
          content_title: videoType
        };
      }
    } catch (parseError) {
      console.error("Failed to parse Gemini response:", parseError);
      console.log("Raw response:", text);
      
      // If all parsing fails, return a safe fallback
      return {
        formatted_text: transcriptionText,
        video_type: "Formatting Error",
        key_takeaway: "Unable to extract key takeaway due to formatting error",
        content_tags: ["Error"],
        content_title: "Parsing Error"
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
      key_takeaway: "Unable to process transcript due to API error",
      content_tags: ["API Error"],
      content_title: "API Error"
    };
  }
}