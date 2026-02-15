export async function askAI(prompt: string, systemPrompt?: string): Promise<string> {
  const res = await fetch('/api/ai', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt, systemPrompt }),
  });
  if (!res.ok) throw new Error('AI request failed');
  const data = await res.json();
  return data.result;
}

export async function transcribeAudio(audioData: string): Promise<{ transcript: string; actionItems: string[] }> {
  const systemPrompt = `You are an AI assistant that transcribes voice messages and extracts action items. 
Return a JSON object with:
- transcript: the full transcription with speaker labels like "Sarah: Hello everyone..."
- actionItems: array of strings representing tasks mentioned (e.g., "Follow up with design team", "Schedule meeting for Friday")

Respond ONLY with valid JSON.`;

  const result = await askAI(`Transcribe this voice message and extract action items: ${audioData}`, systemPrompt);
  try {
    const parsed = JSON.parse(result);
    return {
      transcript: parsed.transcript || result,
      actionItems: parsed.actionItems || []
    };
  } catch {
    return {
      transcript: result,
      actionItems: []
    };
  }
}