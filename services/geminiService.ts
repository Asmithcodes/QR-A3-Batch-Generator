import { GoogleGenAI, Type } from "@google/genai";

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key not found in environment");
  }
  return new GoogleGenAI({ apiKey });
};

export const generateSampleData = async (
  topic: string,
  count: number = 20
): Promise<string[]> => {
  try {
    const ai = getClient();
    
    // Check for specific formats
    const topicLower = topic.toLowerCase();
    const isGuidRequest = topicLower.includes('guid') || 
                          topicLower.includes('32-bit') || 
                          topicLower.includes('32-char');
    const isTimestampRequest = topicLower.includes('time') && topicLower.includes('stamp');
    
    // Check if it's the standard "Batch Codes" request (6-6-6-6 format)
    // We treat "Batch Codes" or generic requests as this new standard format.
    const isStandardBatch = topicLower.includes('batch') || (!isGuidRequest && !isTimestampRequest);

    let prompt = `Generate a JSON array of ${count} unique alphanumeric strings for QR codes based on the topic: "${topic}".`;

    if (isGuidRequest) {
      prompt += ` IMPORTANT: The strings MUST be exactly 32 characters long and follow the format "XXXXXX-XXXXXX-XXXXXX-XXXXXX-XXXX" (hyphens after every 6 characters, ending with 4 characters). Use uppercase alphanumeric characters.`;
    } else if (isTimestampRequest) {
      // 27 chars: 14 char timestamp + 12 char random (with hyphen) is old logic, 
      // but let's just stick to the generic generator for now unless specifically asked.
      // If user specifically asks for timestamped:
      const timestamp = new Date().toISOString().replace(/[-:T.]/g, '').slice(0, 14); // YYYYMMDDHHMMSS
      prompt += ` IMPORTANT: Each string must start with the timestamp "${timestamp}" followed by a hyphen and 12 random uppercase alphanumeric characters. Total length 27.`;
    } else if (isStandardBatch) {
      prompt += ` IMPORTANT: The strings MUST be exactly 27 characters long.
      Format: 4 groups of 6 uppercase alphanumeric characters (A-Z, 0-9) separated by hyphens.
      Example: XXXXXX-XXXXXX-XXXXXX-XXXXXX.
      Use ONLY Uppercase English letters (A-Z) and Digits (0-9).
      Ensure there are NO duplicates.`;
    } else {
      prompt += ` Keep them concise (under 20 chars) unless specified otherwise.`;
    }

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.STRING
          }
        }
      }
    });

    const text = response.text;
    if (!text) return [];
    
    return JSON.parse(text) as string[];
  } catch (error) {
    console.error("Gemini generation error:", error);
    throw error;
  }
};