/**
 * Gemini 3 Flash Service Wrapper
 * Handles interaction with the AI model for Nudge Generation and SMS Parsing
 */

export class GeminiService {
  private apiKey: string;

  constructor() {
    this.apiKey = process.env.GEMINI_API_KEY || "mock_key";
  }

  /**
   * Generates a behavioral nudge based on context using Few-Shot prompting
   */
  async generateNudge(context: {
    userName: string;
    category: string;
    amount: number;
    goalName: string;
    ddsb: number;
    location?: string;
    time?: string;
  }): Promise<string> {
    const prompt = this.constructPrompt(context);
    
    // Simulate Gemini 3 Flash Call
    console.log("Calling Gemini 3 Flash with Prompt:", prompt);
    
    // Mock Response for Prototype
    return `Dost, ek minute! 🛑 Yeh ₹${context.amount} ka kharcha chota lag raha hai, par isse aapki '${context.goalName}' goal 2 din door ho jayegi. Kya hum yeh paise bacha sakte hain?`;
  }

  /**
   * Parses messy SMS text into structured transaction data
   */
  async parseSMS(smsText: string): Promise<any> {
    // Simulate Parsing
    return {
      amount: 150.00,
      merchant: "Unknown UPI",
      category: "Uncategorized", // AI needs to classify this
      timestamp: new Date()
    };
  }

  private constructPrompt(ctx: any): string {
    return `
      Role: You are Kuber-Saathi, a vernacular financial guide for India.
      Goal: Generate a nudge to stop an impulse purchase.
      Tone: Empathetic, Hinglish, Non-judgmental.
      
      User Data:
      - Name: ${ctx.userName}
      - Spend: ₹${ctx.amount} on ${ctx.category}
      - Risk: DDSB is ${ctx.ddsb} (Low Safety)
      - Goal: ${ctx.goalName}
      
      Few-Shot Examples [DO NOT COPY, use as style guide]:
      1. "Dost, ek minute rukiye! 🛑 Yeh ₹200 ka kharcha aaj chota lag raha hai..."
      2. "Shabash! 🌟 Aapne lagatar 3 din apni bachat ko bachaya hai..."
      
      Generate Response:
    `;
  }
  /**
   * Processes a Voice Journal: Transcribes audio (Whisper) and extracts spend data (Gemini)
   */
  async processVoiceJournal(audioUrl: string): Promise<{ text: string; data: any }> {
    console.log("Processing Voice Journal from:", audioUrl);
    
    // 1. Simulate Whisper Transcription
    const transcription = "Maine abhi 50 rupaye ki chai aur samosa khaya market mein.";
    
    // 2. Extract Data via Gemini
    const data = {
      amount: 50,
      category: "Food & Dining",
      merchant: "Street Vendor",
      timestamp: new Date()
    };
    
    return { text: transcription, data };
  }
}

export const geminiService = new GeminiService();
