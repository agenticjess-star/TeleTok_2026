/**
 * An enhanced fallback formatter that creates concise summaries when the AI formatter fails
 * This extracts key information and formats it based on detected content patterns
 */
export function fallbackFormatTranscription(transcriptionText: string): { 
  formatted_text: string; 
  video_type: string;
  key_takeaway?: string;
  content_tags?: string[];
  content_title?: string;
} {
  if (!transcriptionText || transcriptionText.trim() === '') {
    return {
      formatted_text: '',
      video_type: 'Empty Transcript',
      key_takeaway: '',
      content_tags: ['Empty'],
      content_title: 'Empty Transcript'
    };
  }

  // Clean up the text
  let cleanText = transcriptionText.trim()
    .replace(/\n{3,}/g, '\n\n') // Normalize excess line breaks
    .replace(/\s{2,}/g, ' '); // Normalize excess spaces
  
  // Detect video type based on common patterns
  let videoType = 'General Content';
  let formattedText = '';
  
  // Try to create a concise version by removing filler words and repetitive content
  const sentences = cleanText.split(/(?<=[.!?])\s+/);
  
  // Filter out very short sentences (likely speech artifacts) and duplicate content
  const uniqueSentences = new Set();
  const significantSentences = sentences.filter(sentence => {
    const normalized = sentence.toLowerCase().trim();
    // Skip very short sentences, filler words, or duplicates
    if (normalized.length < 10 || /^(um|uh|like|so|yeah|you know|i mean)/i.test(normalized)) {
      return false;
    }
    // Check for near-duplicates by comparing first few words
    const fingerprint = normalized.split(' ').slice(0, 5).join(' ');
    if (uniqueSentences.has(fingerprint)) {
      return false;
    }
    uniqueSentences.add(fingerprint);
    return true;
  });
  
  // Get a shorter version, at most half the original length
  const maxLength = Math.max(3, Math.ceil(significantSentences.length * 0.5));
  const summarySentences = significantSentences.slice(0, maxLength);
  
  // Check for list patterns (numbers or bullets)
  const listPattern = /(?:^|\n)(?:\d+[\.\)]\s|[\*\-•]\s).+(?:\n(?:\d+[\.\)]\s|[\*\-•]\s).+)+/;
  const numberListPattern = /(?:^|\n)(?:\d+[\.\)]\s).+(?:\n(?:\d+[\.\)]\s).+)+/;
  const topPattern = /(?:top|best|worst|favorite|coolest|essential|must-have|tips?|tricks?|hacks?)/i;
  
  // Check for tutorial/how-to patterns
  const tutorialPattern = /(?:how\sto|steps?|guide|tutorial|learn|instructions?|process|method)/i;
  
  // Check for review patterns
  const reviewPattern = /(?:review|rating|stars?|recommend|opinion|thoughts on|pros|cons|verdict|buy|purchase)/i;
  
  // Check for storytelling patterns
  const storyPattern = /(?:once|one day|when I|yesterday|last|my story|happened|experience)/i;
  
  // Check for educational content
  const educationalPattern = /(?:learn|fact|know|understand|explain|reason|why|because|study|research|discover)/i;
  
  // Check for advice patterns
  const advicePattern = /(?:advice|tip|should|recommend|suggest|better|improve|help|consider|try)/i;
  
  // Apply formatting based on detected patterns
  if ((numberListPattern.test(cleanText) || topPattern.test(cleanText)) && significantSentences.length > 2) {
    videoType = 'Top List';
    
    // Extract potential list items using various patterns
    const listItems = [];
    const listItemPattern = /(?:^|\n)(?:(\d+)[\.)]|[-•*])\s+(.+?)(?=(?:\n(?:\d+[\.)]|[-•*])\s+|$))/g;
    let match;
    
    while ((match = listItemPattern.exec(cleanText)) !== null) {
      if (match[2] && match[2].trim().length > 5) {
        listItems.push(match[2].trim());
      }
    }
    
    // If no list items found through regex, create them from significant sentences
    if (listItems.length < 2) {
      const potentialItems = summarySentences.slice(1); // Skip first sentence as it might be an intro
      for (let i = 0; i < Math.min(potentialItems.length, 7); i++) {
        listItems.push(potentialItems[i].trim());
      }
    }
    
    // Limit to top 7 items
    const finalItems = listItems.slice(0, 7);
    
    // Determine a title
    let title = "Top List";
    if (summarySentences.length > 0) {
      const firstSentence = summarySentences[0];
      if (/top|best|tips|how|why|what/i.test(firstSentence)) {
        title = firstSentence.trim().replace(/[.!?]$/, '');
      }
    }
    
    // Format the output
    formattedText = `# ${title}\n\n`;
    finalItems.forEach((item, index) => {
      formattedText += `${index + 1}. ${item}\n`;
    });
  } 
  else if (tutorialPattern.test(cleanText)) {
    videoType = 'How-To Tutorial';
    
    // Extract potential title
    let title = "How-To Guide";
    const howToMatch = cleanText.match(/how\s+to\s+([^.!?]+)[.!?]/i);
    if (howToMatch && howToMatch[1]) {
      title = `How to ${howToMatch[1].trim()}`;
    } else if (summarySentences.length > 0) {
      title = summarySentences[0].trim().replace(/[.!?]$/, '');
    }
    
    // Create steps from the significant sentences, skipping the first if it's a title
    const stepStart = title === summarySentences[0].trim().replace(/[.!?]$/, '') ? 1 : 0;
    const steps = summarySentences.slice(stepStart).map(sentence => sentence.trim());
    
    // Format the output
    formattedText = `# ${title}\n\n`;
    steps.forEach((step, index) => {
      formattedText += `${index + 1}. ${step}\n`;
    });
  }
  else if (reviewPattern.test(cleanText)) {
    videoType = 'Product Review';
    
    // Try to extract product name
    let productName = "Product";
    const reviewOfPattern = /(?:review of|reviewing|looking at|talking about)(.*?)(?=[.!?])/i;
    const match = cleanText.match(reviewOfPattern);
    if (match && match[1]) {
      productName = match[1].trim();
    }
    
    // Split text into pros and cons if possible
    let pros: string[] = [];
    let cons: string[] = [];
    let general: string[] = [];
    
    summarySentences.forEach(sentence => {
      const lower = sentence.toLowerCase();
      if (/love|great|good|excellent|best|perfect|recommend|like|pros?|positives?|benefits?|advantages?/i.test(lower)) {
        pros.push(sentence.trim());
      } else if (/hate|bad|terrible|worst|avoid|negative|cons?|downsides?|problems?|issues?|drawbacks?/i.test(lower)) {
        cons.push(sentence.trim());
      } else {
        general.push(sentence.trim());
      }
    });
    
    // Format the output
    formattedText = `# Review: ${productName}\n\n`;
    
    if (pros.length > 0) {
      formattedText += "## Pros:\n";
      pros.slice(0, 3).forEach(pro => {
        formattedText += `• ${pro}\n`;
      });
      formattedText += "\n";
    }
    
    if (cons.length > 0) {
      formattedText += "## Cons:\n";
      cons.slice(0, 3).forEach(con => {
        formattedText += `• ${con}\n`;
      });
      formattedText += "\n";
    }
    
    if (general.length > 0) {
      formattedText += "## Summary:\n";
      formattedText += general.slice(0, 2).join(" ") + "\n";
    }
  }
  else if (storyPattern.test(cleanText)) {
    videoType = 'Story/Narrative';
    
    // Create a brief summary of the story
    const summary = summarySentences.slice(0, Math.min(4, summarySentences.length)).join(" ");
    
    // Format the output
    formattedText = `# Personal Story\n\n${summary}`;
  }
  else if (educationalPattern.test(cleanText)) {
    videoType = 'Educational Content';
    
    // Try to create a title from the first sentence
    let title = "Educational Content";
    if (summarySentences.length > 0) {
      title = summarySentences[0].trim().replace(/[.!?]$/, '');
    }
    
    // Use the remaining sentences as key points
    const points = summarySentences.slice(1);
    
    // Format the output
    formattedText = `# ${title}\n\n`;
    points.forEach((point, index) => {
      formattedText += `${index + 1}. ${point}\n`;
    });
  }
  else if (advicePattern.test(cleanText)) {
    videoType = 'Advice/Tips';
    
    // Try to create a title
    let title = "Helpful Tips";
    if (summarySentences.length > 0) {
      title = summarySentences[0].trim().replace(/[.!?]$/, '');
    }
    
    // Extract advice from remaining sentences
    const advice = summarySentences.slice(1);
    
    // Format the output
    formattedText = `# ${title}\n\n`;
    advice.forEach(tip => {
      formattedText += `• ${tip}\n`;
    });
  }
  else {
    // General content - just provide a concise summary
    videoType = 'General Content';
    formattedText = `# Summary\n\n${summarySentences.join(" ")}`;
  }
  
  // Add "generated by fallback formatter" signature
  formattedText += "\n\n(Concise summary generated by local formatter)";
  
  // Extract a key takeaway from the first significant sentence
  let keyTakeaway = "";
  if (summarySentences.length > 0) {
    keyTakeaway = summarySentences[0].trim();
  }

  // Extract content title from the first heading
  let contentTitle = "";
  const headingMatch = formattedText.match(/# (.*?)(?:\n|$)/);
  if (headingMatch && headingMatch[1]) {
    contentTitle = headingMatch[1].trim();
  } else {
    contentTitle = videoType;
  }
  
  // Generate content tags based on video type
  let contentTags: string[] = [];
  
  // Primary tag is based on content type
  if (videoType.includes('List')) {
    contentTags.push('List');
  } else if (videoType.includes('Tutorial') || videoType.includes('How-To')) {
    contentTags.push('Tutorial');
  } else if (videoType.includes('Review')) {
    contentTags.push('Review');
  } else if (videoType.includes('Story')) {
    contentTags.push('Story');
  } else if (videoType.includes('Educational')) {
    contentTags.push('Educational');
  } else if (videoType.includes('Advice') || videoType.includes('Tips')) {
    contentTags.push('Advice');
  } else {
    contentTags.push('General');
  }
  
  // Add a secondary tag based on content
  const lowerText = cleanText.toLowerCase();
  if (lowerText.includes('beauty') || lowerText.includes('skincare') || lowerText.includes('makeup')) {
    contentTags.push('Beauty');
  } else if (lowerText.includes('food') || lowerText.includes('recipe') || lowerText.includes('cook')) {
    contentTags.push('Food');
  } else if (lowerText.includes('tech') || lowerText.includes('phone') || lowerText.includes('computer')) {
    contentTags.push('Tech');
  } else if (lowerText.includes('finance') || lowerText.includes('money') || lowerText.includes('budget')) {
    contentTags.push('Finance');
  } else if (lowerText.includes('fitness') || lowerText.includes('workout') || lowerText.includes('exercise')) {
    contentTags.push('Fitness');
  }
  
  // Only add a third tag if we detect a specific characteristic
  if (lowerText.includes('quick') || lowerText.includes('fast') || lowerText.includes('easy')) {
    contentTags.push('Quick');
  } else if (lowerText.includes('detailed') || lowerText.includes('complete') || lowerText.includes('comprehensive')) {
    contentTags.push('Detailed');
  } else if (lowerText.includes('beginner') || lowerText.includes('start')) {
    contentTags.push('Beginner');
  } else if (lowerText.includes('advanced') || lowerText.includes('expert') || lowerText.includes('pro')) {
    contentTags.push('Advanced');
  }
  
  // Limit to 3 tags maximum
  contentTags = contentTags.slice(0, 3);

  return {
    formatted_text: formattedText,
    video_type: videoType,
    key_takeaway: keyTakeaway,
    content_tags: contentTags,
    content_title: contentTitle
  };
}