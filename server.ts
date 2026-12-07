import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY is not configured in environment secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'bhritak-bandhu-api' });
  });

  // Agnes AI: Attendance Verification against uploaded site photo or evidence
  app.post('/api/agnes/verify-photo', async (req, res) => {
    try {
      const { siteName, registeredCount, checkedInNames, imageBase64, mimeType, notes } = req.body as {
        siteName: string;
        registeredCount: number;
        checkedInNames: string[];
        imageBase64?: string;
        mimeType?: string;
        notes?: string;
      };

      const ai = getGeminiClient();

      const promptText = `You are Agnes AI, the workforce verification and compliance audit assistant inside Bhritak Bandhu.
Remember: Agnes AI highlights inconsistencies and surfaces evidence for human review; humans make all final dispute decisions.

Analyze this site attendance submission:
- Site Name: ${siteName}
- Registered / Expected Workforce Today: ${registeredCount}
- Checked-In Workers (${checkedInNames.length}): ${checkedInNames.join(', ') || 'None'}
- Supervisor / Site Notes: ${notes || 'Routine morning muster photo'}

${imageBase64 ? 'Inspect the attached construction site photograph. Estimate visible workers, PPE compliance (helmets/vests), and compare visible headcount against the checked-in count.' : 'Audit the checked-in count vs expected muster count and notes to detect potential discrepancy or risk.'}

Return a concise, objective audit assessment for the contractor and builder.`;

      const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];
      if (imageBase64 && mimeType) {
        parts.push({
          inlineData: {
            mimeType,
            data: imageBase64,
          },
        });
      }
      parts.push({ text: promptText });

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: { parts },
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              detectedHeadcount: {
                type: Type.INTEGER,
                description: 'Estimated worker headcount observed or reconciled.',
              },
              status: {
                type: Type.STRING,
                description: 'Must be one of: MATCH, CHECK, DISCREPANCY',
              },
              ppeComplianceNote: {
                type: Type.STRING,
                description: 'Brief observation on helmet/vest visibility or safety compliance.',
              },
              findingSummary: {
                type: Type.STRING,
                description: 'Clear 1-2 sentence audit finding comparing check-ins and site evidence.',
              },
              humanReviewAction: {
                type: Type.STRING,
                description: 'Recommended next step for human contractor/builder review.',
              },
            },
            required: [
              'detectedHeadcount',
              'status',
              'ppeComplianceNote',
              'findingSummary',
              'humanReviewAction',
            ],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json({ ok: true, audit: parsed });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to run Agnes AI photo verification.';
      res.status(500).json({ ok: false, error: message });
    }
  });

  // Agnes AI: Dispute Summary & Risk Pattern Detection
  app.post('/api/agnes/dispute-summary', async (req, res) => {
    try {
      const { disputes, alerts, sites } = req.body as {
        disputes: Array<{ workerName: string; siteName: string; type: string; detail: string; status: string }>;
        alerts: Array<{ title: string; siteName: string; severity: string; detail: string }>;
        sites: Array<{ name: string; activeWorkers: number; registeredWorkers: number; complianceScore: number }>;
      };

      const ai = getGeminiClient();

      const promptText = `You are Agnes AI inside Bhritak Bandhu, a construction workforce trust and accountability platform.
Review these active grievances, OTP wage disputes, attendance risk flags, and site compliance metrics, and produce an executive summary for the Builder and Contractor.
Remember: AI surfaces patterns and summarizes disputes for human review; people make final resolutions.

Sites:
${JSON.stringify(sites, null, 2)}

Active Worker Grievances & Wage Disputes:
${JSON.stringify(disputes, null, 2)}

Risk & Anomaly Flags:
${JSON.stringify(alerts, null, 2)}`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: promptText,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              executiveBrief: {
                type: Type.STRING,
                description: 'Concise 2-sentence overview of current workforce trust and dispute posture.',
              },
              topDisputeThemes: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Up to 3 succinct bullet points summarizing open disputes.',
              },
              riskPatterns: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Up to 3 detected attendance or wage-settlement anomaly patterns.',
              },
              recommendedHumanActions: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Up to 3 concrete steps for builder/contractor review.',
              },
            },
            required: [
              'executiveBrief',
              'topDisputeThemes',
              'riskPatterns',
              'recommendedHumanActions',
            ],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json({ ok: true, summary: parsed });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to generate Agnes AI dispute summary.';
      res.status(500).json({ ok: false, error: message });
    }
  });

  // Return JSON 404 for unknown API routes instead of SPA HTML
  app.all('/api/*', (_req, res) => {
    res.status(404).json({ ok: false, error: 'API route not found.' });
  });

  const distPath = path.resolve(__dirname, 'dist');
  const distIndex = path.join(distPath, 'index.html');
  const isDevLifecycle =
    process.env.npm_lifecycle_event === 'dev' || process.env.DISABLE_HMR === 'true';
  const useViteDev =
    process.env.NODE_ENV !== 'production' && (isDevLifecycle || !fs.existsSync(distIndex));

  if (useViteDev) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      if (!fs.existsSync(distIndex)) {
        res.status(503).send('Application build not found. Run npm run build first.');
        return;
      }
      res.sendFile(distIndex);
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Bhritak Bandhu server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
