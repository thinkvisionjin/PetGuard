export interface AIProvider {
  id: string;
  name: string;
  displayName: string;
  description: string;
  icon: string;
  models: string[];
  configured: boolean;
  apiKey?: string;
  baseUrl?: string;
}

export interface AIModel {
  id: string;
  name: string;
  provider: string;
  description: string;
  maxTokens: number;
  costPer1K: number;
  available: boolean;
}

export interface AIUsageStats {
  date: string;
  totalCalls: number;
  totalTokens: number;
  cost: number;
  providerBreakdown: {
    provider: string;
    calls: number;
    tokens: number;
    cost: number;
  }[];
}

export interface PromptTemplate {
  id: string;
  name: string;
  description: string;
  content: string;
  variables: string[];
  category: 'pre_diagnosis' | 'soap' | 'summary' | 'other';
  isDefault: boolean;
}

export interface AISettings {
  currentProvider: string;
  currentModel: string;
  providers: AIProvider[];
  templates: PromptTemplate[];
  usageStats: AIUsageStats[];
}
