// Extraordinary Brand Framework™ - 12 Pillars across 4 Dimensions
// © 2025 Bonfire Creative Intelligence Limited

import { Dimension, Pillar } from '../types';

export const DIMENSIONS: Dimension[] = [
  {
    id: 'dim1',
    name: 'Brand Strategy & Foundation',
    color: '#FF6B6B', // Red
  },
  {
    id: 'dim2',
    name: 'Brand Success',
    color: '#FFB347', // Orange
  },
  {
    id: 'dim3',
    name: 'Brand Execution',
    color: '#4ECDC4', // Teal
  },
  {
    id: 'dim4',
    name: 'Brand Exospection®',
    color: '#9B59B6', // Purple
  },
];

export const PILLARS: Pillar[] = [
  // DIMENSION 1: Brand Strategy & Foundation (4 pillars)
  {
    id: 'p1',
    name: 'Brand Proposition',
    dimensionId: 'dim1',
    description: 'A clear brand proposition encompasses the fundamental elements that define what a brand stands for: its core purpose, values, vision, and strategic positioning within the market.',
  },
  {
    id: 'p2',
    name: 'Audience Clarity',
    dimensionId: 'dim1',
    description: 'Understanding your target audience goes far beyond basic demographics – it requires deep insight into audience profiles, behaviours, motivations, and decision-making processes.',
  },
  {
    id: 'p3',
    name: 'Brand Identity',
    dimensionId: 'dim1',
    description: 'A comprehensive brand identity system encompasses both visual and verbal elements that serve as the tangible manifestation of brand strategy.',
  },
  {
    id: 'p4',
    name: 'Internal Alignment',
    dimensionId: 'dim1',
    description: 'Internal brand alignment ensures that all internal stakeholders – from leadership to front-line employees – are fully aligned with the brand proposition.',
  },

  // DIMENSION 2: Brand Success (1 pillar)
  {
    id: 'p5',
    name: 'Brand Measurement',
    dimensionId: 'dim2',
    description: 'Brand measurement goes beyond traditional awareness metrics to establish what success looks like for your brand and what specific metrics you should be tracking.',
  },

  // DIMENSION 3: Brand Execution (6 pillars)
  {
    id: 'p6',
    name: 'Brand Activation',
    dimensionId: 'dim3',
    description: 'Brand activation focuses on using the right channels for your specific audience and achieving the optimal channel mix.',
  },
  {
    id: 'p7',
    name: 'Brand Consistency',
    dimensionId: 'dim3',
    description: 'Brand consistency ensures that all activation is consistent across all channels, building the foundations of trust that modern customers demand.',
  },
  {
    id: 'p8',
    name: 'Brand Creativity',
    dimensionId: 'dim3',
    description: 'Brand creativity focuses on being genuinely creative in your brand activations, moving beyond safe or dull approaches to create breakthrough communications.',
  },
  {
    id: 'p9',
    name: 'Customer Experience',
    dimensionId: 'dim3',
    description: 'The complete emotional and functional journey customers have with a brand across every touchpoint.',
  },
  {
    id: 'p10',
    name: 'Employee Advocacy',
    dimensionId: 'dim3',
    description: 'The degree to which employees actively and authentically champion the brand externally, becoming genuine advocates.',
  },
  {
    id: 'p11',
    name: 'Agility / Innovation',
    dimensionId: 'dim3',
    description: 'How agile the business is and whether it can pivot and innovate quickly based on changing market conditions and customer needs.',
  },

  // DIMENSION 4: Brand Exospection® (1 pillar)
  {
    id: 'p12',
    name: 'Brand Exospection®',
    dimensionId: 'dim4',
    description: 'The conscious design of brand communications that reduce cognitive overload, simplify decision-making, and enhance emotional value.',
  },
];

// Industry baseline scores for reference
export const INDUSTRY_BASELINES: Record<string, number> = {
  'p1': 2.8,  // Brand Proposition
  'p2': 2.3,  // Audience Clarity
  'p3': 3.1,  // Brand Identity
  'p4': 2.1,  // Internal Alignment
  'p5': 2.3,  // Brand Measurement
  'p6': 2.7,  // Brand Activation
  'p7': 2.4,  // Brand Consistency
  'p8': 2.6,  // Brand Creativity
  'p9': 2.5,  // Customer Experience
  'p10': 1.9, // Employee Advocacy
  'p11': 2.4, // Agility / Innovation
  'p12': 1.8, // Brand Exospection®
};

export const SCORE_DESCRIPTIONS: Record<number, { label: string; description: string }> = {
  5: { label: 'Extraordinary', description: 'Industry-leading, distinctive, and consistently exceptional' },
  4: { label: 'Strong', description: 'Above average with clear competitive advantages' },
  3: { label: 'Functional', description: 'Meets basic expectations but lacks distinction' },
  2: { label: 'Inconsistent', description: 'Some strengths but significant gaps or contradictions' },
  1: { label: 'Underdeveloped', description: 'Below expectations with fundamental weaknesses' },
  0: { label: 'Not started', description: 'Not visible or considered yet' },
};

export const getPillarsByDimension = (dimensionId: string): Pillar[] => {
  return PILLARS.filter(p => p.dimensionId === dimensionId);
};

export const getDimensionById = (dimensionId: string): Dimension | undefined => {
  return DIMENSIONS.find(d => d.id === dimensionId);
};

export const getPillarById = (pillarId: string): Pillar | undefined => {
  return PILLARS.find(p => p.id === pillarId);
};

export const getDimensionColor = (pillarId: string): string => {
  const pillar = getPillarById(pillarId);
  if (!pillar) return '#666';
  const dimension = getDimensionById(pillar.dimensionId);
  return dimension?.color || '#666';
};
