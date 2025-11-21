import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL || 'https://api.openai.com/v1',
});

export interface ErrorAnalysis {
  severity: 'low' | 'medium' | 'high' | 'critical';
  analysis: string;
  suggestion: string;
  possibleCauses: string[];
}

export interface TranslationReview {
  qualityScore: number; // 0-10
  suggestion: string | null;
  reason: string | null;
  confidence: number; // 0-1
}

export interface MultiLanguageTranslation {
  [language: string]: string;
}

export async function analyzeError(
  errorType: string,
  message: string,
  stackTrace?: string,
  context?: any
): Promise<ErrorAnalysis> {
  try {
    const prompt = `You are an expert software engineer analyzing errors in a pharmaceutical dispensing system.

Error Type: ${errorType}
Message: ${message}
${stackTrace ? `Stack Trace:\n${stackTrace}` : ''}
${context ? `Context:\n${JSON.stringify(context, null, 2)}` : ''}

Please analyze this error and provide:
1. Severity level (low/medium/high/critical)
2. A clear analysis of what caused the error
3. A specific suggestion for fixing it
4. Possible root causes

Respond in JSON format:
{
  "severity": "low|medium|high|critical",
  "analysis": "detailed analysis",
  "suggestion": "specific fix suggestion",
  "possibleCauses": ["cause1", "cause2", ...]
}`;

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.3,
      response_format: { type: 'json_object' },
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');
    return result as ErrorAnalysis;
  } catch (error) {
    console.error('Error analyzing error with AI:', error);
    return {
      severity: 'low',
      analysis: 'Unable to analyze error automatically',
      suggestion: 'Manual investigation required',
      possibleCauses: ['AI analysis failed'],
    };
  }
}

export async function reviewTranslation(
  key: string,
  sourceLanguage: string,
  targetLanguage: string,
  sourceText: string,
  targetText: string,
  context?: string
): Promise<TranslationReview> {
  try {
    const languageNames: { [key: string]: string } = {
      en: 'English',
      es: 'Spanish',
      fr: 'French',
      pt: 'Portuguese',
      zh: 'Chinese',
      ar: 'Arabic',
    };

    const prompt = `You are an expert translator specializing in medical and pharmaceutical terminology.

Translation Key: ${key}
Source Language: ${languageNames[sourceLanguage] || sourceLanguage}
Target Language: ${languageNames[targetLanguage] || targetLanguage}
${context ? `Context: ${context}` : ''}

Source Text (${sourceLanguage}): "${sourceText}"
Current Translation (${targetLanguage}): "${targetText}"

Please review this translation and provide:
1. Quality score (0-10)
2. Suggested improvement (or null if translation is good)
3. Reason for the score/suggestion
4. Confidence in your assessment (0-1)

Respond in JSON format:
{
  "qualityScore": 8.5,
  "suggestion": "improved translation or null",
  "reason": "explanation",
  "confidence": 0.95
}`;

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.3,
      response_format: { type: 'json_object' },
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');
    return result as TranslationReview;
  } catch (error) {
    console.error('Error reviewing translation with AI:', error);
    return {
      qualityScore: 5,
      suggestion: null,
      reason: 'AI review failed',
      confidence: 0,
    };
  }
}

export async function translateToMultipleLanguages(
  sourceText: string,
  sourceLanguage: string,
  targetLanguages: string[],
  context?: string
): Promise<MultiLanguageTranslation> {
  try {
    const languageNames: { [key: string]: string } = {
      en: 'English',
      es: 'Spanish',
      fr: 'French',
      pt: 'Portuguese',
      zh: 'Chinese (Simplified)',
      ar: 'Arabic',
    };

    const targetLangList = targetLanguages
      .map(lang => languageNames[lang] || lang)
      .join(', ');

    const prompt = `You are an expert translator specializing in medical and pharmaceutical terminology.

Source Language: ${languageNames[sourceLanguage] || sourceLanguage}
Source Text: "${sourceText}"
${context ? `Context: ${context}` : ''}

Translate this text to the following languages: ${targetLangList}

Provide accurate, professional translations appropriate for a pharmaceutical dispensing system.

Respond in JSON format with language codes as keys:
{
  "fr": "French translation",
  "pt": "Portuguese translation",
  "zh": "Chinese translation",
  "ar": "Arabic translation"
}`;

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.3,
      response_format: { type: 'json_object' },
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');
    return result as MultiLanguageTranslation;
  } catch (error) {
    console.error('Error translating with AI:', error);
    return {};
  }
}

export async function detectLanguageIssues(
  translations: { key: string; en: string; es: string; context?: string }[]
): Promise<{ key: string; issues: string[] }[]> {
  try {
    const prompt = `You are an expert translator reviewing translations for a pharmaceutical dispensing system.

Review the following English-Spanish translation pairs and identify any issues:

${translations.map((t, i) => `
${i + 1}. Key: ${t.key}
   English: "${t.en}"
   Spanish: "${t.es}"
   ${t.context ? `Context: ${t.context}` : ''}
`).join('\n')}

Identify issues such as:
- Mistranslations or incorrect terminology
- Inconsistent medical/pharmaceutical terms
- Missing context or ambiguity
- Grammatical errors
- Cultural inappropriateness

Respond in JSON format:
{
  "results": [
    { "key": "translation.key", "issues": ["issue1", "issue2"] }
  ]
}`;

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.3,
      response_format: { type: 'json_object' },
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');
    return result.results || [];
  } catch (error) {
    console.error('Error detecting language issues with AI:', error);
    return [];
  }
}
