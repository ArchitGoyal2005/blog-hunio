import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_AI_API_KEY!);

export async function generateSummary(postBody: string): Promise<string> {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

    const prompt = `Summarize the following blog post in approximately 200 words. 
Write a clear, engaging summary that captures the key points. 
Do not use markdown formatting. Return only the summary text.

Blog post:
${postBody}`;

    const result = await model.generateContent(prompt);
    const response = result.response;
    return response.text().trim();
  } catch (error) {
    console.error("AI summarization failed:", error);
    return postBody.slice(0, 500) + (postBody.length > 500 ? "..." : "");
  }
}
