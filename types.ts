export interface CategoryResult {
  category: string;
  relevance: string; // Explanation of why this category was chosen
  estimatedVolume: 'Major' | 'Moderate' | 'Specific' | 'Niche';
}

export interface ExtractionResponse {
  summary: string;
  categories: CategoryResult[];
}

export interface HistoryItem {
  id: string;
  input: string;
  timestamp: number;
  result: ExtractionResponse;
}
