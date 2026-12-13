import type { AppLanguage } from '../context/LanguageContext';

/**
 * SciLab 12 - AI Codebase & API Documentation Generator
 * Generates print-ready HTML in gu, en, or hi without cross-language leakage.
 */
export function generateAICodePrintableHTML(lang: AppLanguage = 'gu'): string {
  const tr = (gu: string, en: string, hi: string) =>
    lang === 'en' ? en : lang === 'hi' ? hi : gu;

  const badge = tr(
    'ધોરણ-૧૨ સાયન્સ • AI પ્રેક્ટિકલ લેબ આસિસ્ટન્ટ',
    'CLASS 12 SCIENCE • AI PRACTICAL LAB ASSISTANT',
    'कक्षा 12 विज्ञान • AI प्रैक्टिकल लैब असिस्टेंट'
  );
  const creatorBadge = tr(
    '✨ એપ્લિકેશન નિર્માતા: પટેલ હરેશ (Patel Haresh)',
    '✨ Application Creator: Patel Haresh',
    '✨ एप्लिकेशन निर्माता: पटेल हरेश (Patel Haresh)'
  );
  const docTitle = tr(
    'SciLab 12: સંપૂર્ણ AI કોડબેઝ & API બ્લુપ્રિન્ટ (Full Code PDF)',
    'SciLab 12: Complete AI Codebase & API Blueprint',
    'SciLab 12: संपूर्ण AI कोडबेस एवं API ब्लूप्रिंट'
  );
  const subtitle = tr(
    'આ દસ્તાવેજમાં SciLab 12 માં વપરાયેલ સંપૂર્ણ AI બેકએન્ડ કોડ, Gemini SDK ઇન્ટિગ્રેશન, રીયલ-ટાઇમ SSE સ્ટ્રીમિંગ અને કસ્ટમ API માર્ગદર્શિકા સમાવિષ્ટ છે.',
    'This document details the complete Node.js/Express AI backend, Gemini SDK integration, real-time SSE streaming endpoints, quiz JSON schema generation, and deployment steps.',
    'इस दस्तावेज़ में SciLab 12 का पूरा AI बैकएंड कोड, Gemini SDK एकीकरण, रीयल-टाइम SSE स्ट्रीमिंग, क्विज़ जनरेशन और क्लाउड डिप्लॉयमेंट गाइड शामिल है।'
  );

  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>SciLab 12 - ${tr('AI API દસ્તાવેજ', 'AI API Documentation', 'AI API प्रलेखन')}</title>
  <style>
    @page { size: A4; margin: 15mm; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: system-ui, -apple-system, sans-serif; background: #ffffff; color: #0f172a; line-height: 1.6; font-size: 13px; padding: 24px; }
    .doc-header { border-bottom: 2px solid #0284c7; padding-bottom: 16px; margin-bottom: 24px; }
    .badge { display: inline-block; background: #e0f2fe; color: #0369a1; padding: 3px 10px; border-radius: 9999px; font-size: 11px; font-weight: 700; margin-bottom: 8px; }
    h1 { font-size: 23px; font-weight: 800; color: #0f172a; margin-bottom: 6px; }
    .subtitle { font-size: 13px; color: #64748b; }
    h2 { font-size: 17px; font-weight: 700; color: #0369a1; margin-top: 24px; margin-bottom: 10px; padding-bottom: 5px; border-bottom: 1px solid #e2e8f0; }
    .card { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 14px; margin-bottom: 16px; }
    pre { background: #0f172a; color: #e2e8f0; padding: 14px; border-radius: 8px; font-family: monospace; font-size: 11.5px; line-height: 1.5; white-space: pre-wrap; margin: 10px 0; }
    table { width: 100%; border-collapse: collapse; margin: 10px 0; font-size: 12px; }
    th, td { border: 1px solid #cbd5e1; padding: 8px; text-align: left; }
    th { background: #f1f5f9; font-weight: 700; }
    .tag { padding: 2px 6px; border-radius: 4px; font-size: 11px; font-weight: 700; font-family: monospace; }
    .get { background: #dcfce7; color: #166534; }
    .post { background: #dbeafe; color: #1e40af; }
    @media print { body { padding: 0; } pre { background: #f8fafc !important; color: #0f172a !important; border: 1px solid #cbd5e1; } }
  </style>
</head>
<body>
  <div class="doc-header">
    <span class="badge">${badge}</span>
    <div style="margin:6px 0;"><span style="display:inline-block;padding:4px 12px;background:#fef3c7;border:1px solid #f59e0b;border-radius:9999px;color:#92400e;font-weight:700;font-size:12px;">${creatorBadge}</span></div>
    <h1>${docTitle}</h1>
    <p class="subtitle">${subtitle}</p>
  </div>

  <div class="card">
    <h3 style="color:#0369a1; margin-bottom:8px;">${tr('API એન્ડપોઇન્ટ્સ (Routes)', 'API Endpoints Overview', 'API एंडपॉइंट्स विवरण')}</h3>
    <table>
      <thead>
        <tr>
          <th>${tr('એન્ડપોઇન્ટ', 'Endpoint', 'एंडपॉइंट')}</th>
          <th>${tr('મેથડ', 'Method', 'मेथड')}</th>
          <th>${tr('કાર્ય', 'Purpose', 'कार्य')}</th>
        </tr>
      </thead>
      <tbody>
        <tr><td><code>/api/assistant/chat-stream</code></td><td><span class="tag post">POST</span></td><td>${tr('રીયલ-ટાઇમ SSE ટોકન સ્ટ્રીમિંગ', 'Real-time SSE token streaming', 'रीयल-टाइम SSE टोकन स्ट्रीमिंग')}</td></tr>
        <tr><td><code>/api/assistant/chat</code></td><td><span class="tag post">POST</span></td><td>${tr('સ્ટાન્ડર્ડ JSON આસિસ્ટન્ટ જવાબ', 'Standard JSON tutor response', 'मानक JSON असिस्टेंट उत्तर')}</td></tr>
        <tr><td><code>/api/quiz/generate</code></td><td><span class="tag post">POST</span></td><td>${tr('પ્રયોગ આધારિત બહુવિકલ્પ પ્રશ્નો', 'Structured JSON practical quiz MCQs', 'प्रयोग आधारित बहुविकल्पीय क्विज़')}</td></tr>
        <tr><td><code>/api/health</code></td><td><span class="tag get">GET</span></td><td>${tr('સર્વર હેલ્થ ચેક', 'Service health & status check', 'सर्वर हेल्थ जांच')}</td></tr>
      </tbody>
    </table>
  </div>

  <h2>${tr('૧. બેકએન્ડ સર્વર કોડ (server.ts)', '1. Express + Gemini Backend (server.ts)', '1. बैकएंड सर्वर कोड (server.ts)')}</h2>
  <pre><code>import express from "express";
import { GoogleGenAI, ThinkingLevel } from "@google/genai";

const app = express();
app.use(express.json());

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

app.post("/api/assistant/chat-stream", async (req, res) => {
  res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
  const { message, language = "en" } = req.body;
  const stream = await ai.models.generateContentStream({
    model: "gemini-2.5-flash",
    contents: message,
    config: { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
  });
  for await (const chunk of stream) {
    if (chunk.text) res.write(\`data: \${JSON.stringify({ text: chunk.text })}\\n\\n\`);
  }
  res.write("data: [DONE]\\n\\n");
  res.end();
});</code></pre>

  <h2>${tr('૨. ક્લાયન્ટ SSE સ્ટ્રીમિંગ કોડ', '2. Client SSE Stream Reader', '2. क्लाइंट SSE स्ट्रीम रीडर')}</h2>
  <pre><code>const res = await fetch("/api/assistant/chat-stream", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ message: "Explain Ohm's Law", language: "${lang}" })
});
const reader = res.body.getReader();</code></pre>

  <div style="margin-top:32px;padding-top:12px;border-top:1px solid #cbd5e1;text-align:center;color:#64748b;font-size:11px;">
    <strong>SciLab 12</strong> • ${tr('નિર્માતા: પટેલ હરેશ (Patel Haresh)', 'Created by Patel Haresh', 'निर्माता: पटेल हरेश (Patel Haresh)')} • Complete AI API Documentation
  </div>
</body>
</html>`;
}
