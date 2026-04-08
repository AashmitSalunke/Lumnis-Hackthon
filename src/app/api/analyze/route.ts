import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

// Initialize with an API key if available, otherwise it will be undefined and catch in block
const genAI = process.env.GEMINI_API_KEY
  ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
  : null;

export async function POST(request: Request) {
  try {
    const { reviewText, appId } = await request.json();

    if (!reviewText) {
      return NextResponse.json({ error: 'Missing reviewText in body' }, { status: 400 });
    }

    if (!genAI) {
      // Dummy mock response if API Key is not set up, allowing the app to still "work"
      // and show the user what it would look like.
      return NextResponse.json({
        analysis: "### ⚠️ Gemini API Key Missing\n\nNo `GEMINI_API_KEY` provided in `.env.local`. Here is a **mock response**:\n\n### Potential Root Cause\n\nBased on your report regarding **" + appId + "**, it seems this is related to a background thread timeout or a race condition during the login flow. Review text: *" + reviewText + "*\n\n### Debugging Steps:\n1. Check `Logcat` for ANR (Application Not Responding) traces.\n2. Ensure network calls are made on `Dispatchers.IO`.\n\n### Suggested Fix (Kotlin):\n```kotlin\nviewModelScope.launch(Dispatchers.IO) {\n    try {\n        val response = authRepository.login()\n        withContext(Dispatchers.Main) {\n            _uiState.value = LoginSuccess(response)\n        }\n    } catch (e: Exception) {\n        // Handle error gracefully\n    }\n}\n```"
      });
    }

    const model = genAI.getGenerativeModel({ model: "gemini-3-flash-preview" });

    const prompt = `
You are a Staff Android Application Developer. A user has left a negative review for the app with bundle ID: ${appId}.

Here is the review text:
"${reviewText}"

Please analyze this review and infer what the likely technical bug or issue is. 
Provide your response in Markdownformat grouped into these sections:
### 🚨 Issue Classification
(e.g., Login Failure, UI Glitch, Performance ANR, Network Error)

### 🔍 Potential Root Causes
(Explain what technical issues in the codebase could lead to the user's experience)

### 🛠️ Debugging Steps
(Where should a developer look? What logs to check?)

### 💻 Pseudocode / Fix Suggestion
(Provide a potential code snippet or structural fix in Kotlin or Java to mitigate this bug)
`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();

    return NextResponse.json({ analysis: text });

  } catch (error: any) {
    console.error('AI Analysis Error:', error);
    return NextResponse.json(
      { error: 'Failed to generate analysis.' },
      { status: 500 }
    );
  }
}
