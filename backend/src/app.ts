import express, { Request, Response } from 'express';
import cors from 'cors';
import { agentService } from './services/agentService';

const app = express();
app.use(cors());
app.use(express.json());

const PORT = 3001;

// API Routes

/**
 * Trigger Nudge Evaluation
 * Input: { userId, amount, category, location }
 * Output: { action, message, stats }
 */
app.post('/api/evaluate-spend', async (req: Request, res: Response) => {
  try {
    const { userId, amount, category, location } = req.body;
    const result = await agentService.evaluateAndNudge(userId, { amount, category, location });
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: "Agent Error" });
  }
});

/**
 * Health Check
 */
app.get('/health', (req: Request, res: Response) => {
  res.json({ status: "Agent Active", version: "1.0.0" });
});

app.listen(PORT, () => {
  console.log(`Backend Application Identity Provider Service running on port ${PORT}`);
  console.log(`Kuber-Saathi Agentic Core is Online.`);
});
