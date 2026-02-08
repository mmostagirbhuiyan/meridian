/**
 * University Rankings Data
 * Curated list of top universities with global and country rankings
 * Used for College Fund goal planning reference
 */

export interface University {
  name: string;
  country: string;
  countryCode: string;
  globalRank: number;
  countryRank: number;
  estimatedAnnualCost: number; // USD, tuition + fees
}

export const universities: University[] = [
  // United States
  { name: 'MIT', country: 'United States', countryCode: 'US', globalRank: 1, countryRank: 1, estimatedAnnualCost: 61990 },
  { name: 'Stanford University', country: 'United States', countryCode: 'US', globalRank: 2, countryRank: 2, estimatedAnnualCost: 62484 },
  { name: 'Harvard University', country: 'United States', countryCode: 'US', globalRank: 3, countryRank: 3, estimatedAnnualCost: 59076 },
  { name: 'Caltech', country: 'United States', countryCode: 'US', globalRank: 6, countryRank: 4, estimatedAnnualCost: 63402 },
  { name: 'University of Chicago', country: 'United States', countryCode: 'US', globalRank: 11, countryRank: 5, estimatedAnnualCost: 65619 },
  { name: 'University of Pennsylvania', country: 'United States', countryCode: 'US', globalRank: 12, countryRank: 6, estimatedAnnualCost: 63452 },
  { name: 'Princeton University', country: 'United States', countryCode: 'US', globalRank: 13, countryRank: 7, estimatedAnnualCost: 59710 },
  { name: 'Yale University', country: 'United States', countryCode: 'US', globalRank: 16, countryRank: 8, estimatedAnnualCost: 64700 },
  { name: 'Columbia University', country: 'United States', countryCode: 'US', globalRank: 19, countryRank: 9, estimatedAnnualCost: 66139 },
  { name: 'Johns Hopkins University', country: 'United States', countryCode: 'US', globalRank: 20, countryRank: 10, estimatedAnnualCost: 62840 },

  // United Kingdom
  { name: 'University of Cambridge', country: 'United Kingdom', countryCode: 'GB', globalRank: 4, countryRank: 1, estimatedAnnualCost: 42000 },
  { name: 'University of Oxford', country: 'United Kingdom', countryCode: 'GB', globalRank: 5, countryRank: 2, estimatedAnnualCost: 41000 },
  { name: 'Imperial College London', country: 'United Kingdom', countryCode: 'GB', globalRank: 8, countryRank: 3, estimatedAnnualCost: 40000 },
  { name: 'UCL', country: 'United Kingdom', countryCode: 'GB', globalRank: 10, countryRank: 4, estimatedAnnualCost: 35000 },
  { name: 'University of Edinburgh', country: 'United Kingdom', countryCode: 'GB', globalRank: 22, countryRank: 5, estimatedAnnualCost: 32000 },

  // Switzerland
  { name: 'ETH Zurich', country: 'Switzerland', countryCode: 'CH', globalRank: 7, countryRank: 1, estimatedAnnualCost: 1460 },
  { name: 'EPFL', country: 'Switzerland', countryCode: 'CH', globalRank: 14, countryRank: 2, estimatedAnnualCost: 1420 },

  // Singapore
  { name: 'NUS', country: 'Singapore', countryCode: 'SG', globalRank: 9, countryRank: 1, estimatedAnnualCost: 17550 },
  { name: 'NTU', country: 'Singapore', countryCode: 'SG', globalRank: 15, countryRank: 2, estimatedAnnualCost: 17550 },

  // China
  { name: 'Tsinghua University', country: 'China', countryCode: 'CN', globalRank: 17, countryRank: 1, estimatedAnnualCost: 5200 },
  { name: 'Peking University', country: 'China', countryCode: 'CN', globalRank: 18, countryRank: 2, estimatedAnnualCost: 5000 },

  // Australia
  { name: 'University of Melbourne', country: 'Australia', countryCode: 'AU', globalRank: 21, countryRank: 1, estimatedAnnualCost: 35000 },
  { name: 'University of Sydney', country: 'Australia', countryCode: 'AU', globalRank: 24, countryRank: 2, estimatedAnnualCost: 36000 },

  // Canada
  { name: 'University of Toronto', country: 'Canada', countryCode: 'CA', globalRank: 23, countryRank: 1, estimatedAnnualCost: 42000 },
  { name: 'McGill University', country: 'Canada', countryCode: 'CA', globalRank: 29, countryRank: 2, estimatedAnnualCost: 28000 },

  // Other
  { name: 'University of Tokyo', country: 'Japan', countryCode: 'JP', globalRank: 25, countryRank: 1, estimatedAnnualCost: 5800 },
  { name: 'Seoul National University', country: 'South Korea', countryCode: 'KR', globalRank: 26, countryRank: 1, estimatedAnnualCost: 7200 },
  { name: 'Technical University of Munich', country: 'Germany', countryCode: 'DE', globalRank: 27, countryRank: 1, estimatedAnnualCost: 350 },
  { name: 'University of Hong Kong', country: 'Hong Kong', countryCode: 'HK', globalRank: 28, countryRank: 1, estimatedAnnualCost: 22000 },
  { name: 'KU Leuven', country: 'Belgium', countryCode: 'BE', globalRank: 30, countryRank: 1, estimatedAnnualCost: 4200 },
];

export const countries = [...new Set(universities.map(u => u.country))].sort();
