/**
 * AI Logic and Formulas for Kuber-Saathi
 */

// Weights for Impulse Probability
const W1 = 0.4; // Category Risk
const W2 = 0.3; // Time Factor
const W3 = 0.3; // Historical Scarcity

/**
 * Calculates Impulse Probability Score (Pi)
 * Pi = (ω1 * Category Risk) + (ω2 * Time Factor) + (ω3 * Historical Scarcity)
 * 
 * @param {number} categoryRisk - 0.0 to 1.0 (e.g. Electronics = 0.9, Groceries = 0.1)
 * @param {number} timeFactor - 0.0 to 1.0 (Late night = 0.8, Morning = 0.2)
 * @param {number} scarcityScore - 0.0 to 1.0 (Low bank balance = 0.9)
 * @returns {number} Probability score 0.0 to 1.0
 */
export function calculateImpulseScore(categoryRisk, timeFactor, scarcityScore) {
  const pi = (W1 * categoryRisk) + (W2 * timeFactor) + (W3 * scarcityScore);
  return Math.min(1.0, Math.max(0.0, pi));
}

/**
 * Calculates Opportunity Cost in terms of a Goal
 * @param {number} spendAmount - Amount trying to spend
 * @param {string} goalName - Name of goal (e.g. "School Fees")
 * @param {number} goalUnitPrice - Unit price relevant to goal? Or total goal target?
 * Actually formula was: OC = Spend Amount / Goal Unit Price. 
 * E.g. Snack (50) vs School Fee (5000) -> 1% of school fee. 
 * Or "This is 10% of your daughter's school fees" (if fee is 500)
 */
export function calculateOpportunityCostMessage(spendAmount, goal) {
  const percentage = (spendAmount / goal.target) * 100;
  
  if (percentage < 1) return null;
  
  return `This spend is equivalent to ${percentage.toFixed(1)}% of your ${goal.name}.`;
}

/**
 * Location Risk Score
 * Lr = (Mean Spending at Location - Global Mean) / Global Std Dev
 */
export function calculateLocationRisk(locationSpendMean, globalMean, globalStdDev) {
    if (globalStdDev === 0) return 0;
    return (locationSpendMean - globalMean) / globalStdDev;
}

/**
 * Parses voice transcript to extract transaction details
 * Supports Hinglish keywords for categorization
 * @param {string} text - The raw voice transcript
 * @returns {object} { amount, category, type, merchant }
 */
export function parseVoiceInput(text) {
  // 1. Extract amount (finding the first number)
  // Matches "500", "500.50", "1,000"
  const amountMatch = text.match(/(\d+(?:,\d+)*(?:\.\d+)?)/);
  let amount = 0;
  if (amountMatch) {
    amount = parseFloat(amountMatch[0].replace(/,/g, ''));
  }

  // 2. Extract Category (keyword matching including Hinglish)
  const lower = text.toLowerCase();
  let category = "Uncategorized";
  let type = "Wants";

  // Category Keywords
  const foodKeywords = ['food', 'khana', 'chai', 'coffee', 'snack', 'dinner', 'lunch', 'breakfast', 'pizza', 'burger', 'restaurant', 'hotel', 'swiggy', 'zomato'];
  const groceryKeywords = ['grocery', 'kirana', 'rashan', 'vegetable', 'sabzi', 'milk', 'doodh', 'rice', 'dal', 'atta', 'fruit'];
  const transportKeywords = ['transport', 'taxi', 'cab', 'uber', 'ola', 'auto', 'rickshaw', 'bus', 'train', 'metro', 'fuel', 'petrol', 'diesel', 'parking'];
  const entertainmentKeywords = ['movie', 'film', 'cinema', 'game', 'netflix', 'prime', 'party', 'fun'];
  const billKeywords = ['bill', 'bijli', 'electricity', 'water', 'pani', 'rent', 'recharge', 'wifi', 'broadband', 'phone'];

  if (foodKeywords.some(k => lower.includes(k))) {
    category = "Food & Dining";
    type = "Wants";
  } else if (groceryKeywords.some(k => lower.includes(k))) {
    category = "Groceries";
    type = "Needs";
  } else if (transportKeywords.some(k => lower.includes(k))) {
    category = "Transport";
    type = "Needs";
  } else if (entertainmentKeywords.some(k => lower.includes(k))) {
    category = "Entertainment";
    type = "Wants";
  } else if (billKeywords.some(k => lower.includes(k))) {
    category = "Bills & Utilities";
    type = "Needs";
  }

  // 3. Extract Merchant (Simple heuristic)
  let merchant = "Voice Entry";
  
  // Look for "at [Merchant]" or "paid to [Merchant]"
  const merchantMatch = lower.match(/(?:at|to|paid)\s+([a-z\s]+?)(?:for|rupees|rs|\d|$)/);
  if (merchantMatch && merchantMatch[1]) {
     const rawMerchant = merchantMatch[1].trim();
     if (rawMerchant && rawMerchant.length > 2) {
        merchant = rawMerchant.split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' '); 
     }
  } else if (category === "Food & Dining") {
      // Default merchants for food if not found
      if (lower.includes('swiggy')) merchant = "Swiggy";
      else if (lower.includes('zomato')) merchant = "Zomato";
  }

  return {
    amount,
    category,
    type,
    merchant,
    originalText: text
  };
}
