/**
 * A simple fallback formatter that can be used when the AI formatter fails
 * This provides basic formatting based on text patterns
 */
export function fallbackFormatTranscription(transcriptionText: string): { 
  formatted_text: string; 
  video_type: string; 
} {
  if (!transcriptionText || transcriptionText.trim() === '') {
    return {
      formatted_text: '',
      video_type: 'Empty Transcript'
    };
  }

  // Clean up the text
  let cleanText = transcriptionText.trim()
    .replace(/\n{3,}/g, '\n\n') // Normalize excess line breaks
    .replace(/\s{2,}/g, ' '); // Normalize excess spaces
  
  // Detect video type based on common patterns
  let videoType = 'General Content';
  let formattedText = cleanText;

  // Check for list patterns (numbers or bullets)
  const listPattern = /(?:^|\n)(?:\d+[\.\)]\s|[\*\-•]\s).+(?:\n(?:\d+[\.\)]\s|[\*\-•]\s).+)+/;
  const numberListPattern = /(?:^|\n)(?:\d+[\.\)]\s).+(?:\n(?:\d+[\.\)]\s).+)+/;
  
  // Check for tutorial/how-to patterns
  const tutorialPattern = /(?:how\sto|steps?|guide|tutorial|learn|instructions?)/i;
  
  // Check for review patterns
  const reviewPattern = /(?:review|rating|stars?|recommend|opinion|thoughts on)/i;
  
  // Check for storytelling patterns
  const storyPattern = /(?:once|one day|when I|yesterday|last|my story|happened|experience)/i;
  
  // Apply formatting based on detected patterns
  if (numberListPattern.test(cleanText)) {
    videoType = 'Top List';
    
    // Try to extract a title from the first line
    const lines = cleanText.split('\n');
    const firstLine = lines[0];
    
    // If first line doesn't look like a list item, use it as title
    if (!/^\d+[\.\)]/.test(firstLine)) {
      const title = firstLine;
      const rest = lines.slice(1).join('\n');
      formattedText = `# ${title}\n\n${rest}`;
    } else {
      formattedText = `# Top List\n\n${cleanText}`;
    }
  } 
  else if (listPattern.test(cleanText)) {
    videoType = 'List Content';
    formattedText = cleanText;
  }
  else if (tutorialPattern.test(cleanText)) {
    videoType = 'How-To Tutorial';
    
    // Try to format as steps
    const lines = cleanText.split('\n').filter(line => line.trim() !== '');
    let formatted = '';
    
    // Use first line as title if it doesn't start with "step" or a number
    if (lines.length > 0 && !/^(step|[0-9])|\bhow to\b/i.test(lines[0])) {
      formatted = `# ${lines[0]}\n\n`;
      lines.shift();
    } else {
      formatted = `# How-To Tutorial\n\n`;
    }
    
    // Format the rest as steps
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      // If the line already starts with a number or "Step", keep it as is
      if (/^(Step|[0-9])/.test(line)) {
        formatted += `${line}\n\n`;
      } else {
        formatted += `Step ${i + 1}: ${line}\n\n`;
      }
    }
    
    formattedText = formatted.trim();
  }
  else if (reviewPattern.test(cleanText)) {
    videoType = 'Product Review';
    
    // Simple review formatting
    const lines = cleanText.split('\n').filter(line => line.trim() !== '');
    let title = lines[0];
    let rest = lines.slice(1).join('\n\n');
    
    formattedText = `# Review: ${title}\n\n${rest}`;
  }
  else if (storyPattern.test(cleanText)) {
    videoType = 'Story/Narrative';
    
    // Format as paragraphs for better readability
    const paragraphs = cleanText.split('\n\n');
    formattedText = paragraphs.join('\n\n');
  }
  
  return {
    formatted_text: formattedText,
    video_type: videoType
  };
}