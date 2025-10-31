import competitorAnalysis from './competitor-analysis.json';
import marketAnalysis from './market-analysis.json';
import swotAnalysis from './swot-analysis.json';
import businessIntelligence from './business-intelligence.json';

export const systemTemplates = [
  competitorAnalysis,
  marketAnalysis,
  swotAnalysis,
  businessIntelligence
] as const;

export type SystemTemplate = typeof systemTemplates[number];