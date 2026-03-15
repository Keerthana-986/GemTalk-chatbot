// IMPORTANT: Replace with your actual Gemini API key
const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';

/**
 * Send message with conversation history to Gemini API
 * @param {string} message - Current user message
 * @param {Array} conversationHistory - Previous messages in the conversation
 * @returns {Promise<string>} - AI response text
 */
export const sendMessageToGemini = async (message, conversationHistory = []) => {
  try {
    if (!API_KEY) {
      throw new Error('Gemini API key not found. Check your .env file.');
    }

    // Format the conversation history for Gemini
    const contents = [];
    
    // Add all previous messages to maintain context
    if (conversationHistory && conversationHistory.length > 0) {
      conversationHistory.forEach(msg => {
        contents.push({
          role: msg.sender === 'user' ? 'user' : 'model',
          parts: [{ text: msg.text }]
        });
      });
    }
    
    // Add the current message
    contents.push({
      role: 'user',
      parts: [{ text: message }]
    });

    const requestBody = {
      contents: contents,
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 2048,
        topP: 0.95,
        topK: 40
      }
    };

    console.log('Sending conversation history:', contents); // For debugging

    const response = await fetch(`${API_URL}?key=${API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody)
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('API Error:', data);
      throw new Error(data.error?.message || 'Failed to get response from Gemini API');
    }

    const aiResponse = data.candidates?.[0]?.content?.parts?.[0]?.text;
    
    if (!aiResponse) {
      if (data.candidates?.[0]?.finishReason === 'SAFETY') {
        throw new Error('Response was blocked due to safety concerns');
      }
      throw new Error('No response content from AI');
    }

    return aiResponse;
  } catch (error) {
    console.error('Error calling Gemini API:', error);
    throw error;
  }
};

/**
 * Alternative: Send message with system prompt for better context
 */
export const sendMessageWithSystemPrompt = async (message, conversationHistory = []) => {
  try {
    if (API_KEY === 'YOUR_GEMINI_API_KEY_HERE') {
      throw new Error('Please set your Gemini API key in geminiService.js');
    }

    // System prompt to set AI behavior
    const systemPrompt = {
      role: 'user',
      parts: [{ text: 'You are a helpful AI assistant named GemTalk. You maintain context throughout conversations and provide detailed, accurate responses.' }]
    };

    const contents = [systemPrompt];
    
    // Add conversation history
    if (conversationHistory && conversationHistory.length > 0) {
      conversationHistory.forEach(msg => {
        contents.push({
          role: msg.sender === 'user' ? 'user' : 'model',
          parts: [{ text: msg.text }]
        });
      });
    }
    
    // Add current message
    contents.push({
      role: 'user',
      parts: [{ text: message }]
    });

    const requestBody = {
      contents: contents,
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 2048,
        topP: 0.95,
        topK: 40
      }
    };

    const response = await fetch(`${API_URL}?key=${API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody)
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error?.message || 'Failed to get response');
    }

    return data.candidates?.[0]?.content?.parts?.[0]?.text || '';
  } catch (error) {
    console.error('Error:', error);
    throw error;
  }
};