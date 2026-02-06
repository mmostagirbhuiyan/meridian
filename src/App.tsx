import React, { useState, useRef, useEffect, Suspense, lazy } from 'react';
import PrintReport from './components/PrintReport';
import ThemeToggle from './components/ThemeToggle';
import { Building2, TrendingUp, Share2, Activity, Layers, Download, Bookmark, BarChart3, Shield, Target, Zap, Flame, GitBranch, ChevronRight, Bot, Loader2, Check } from 'lucide-react';

// Lazy load AIAdvisor to prevent WebLLM from being loaded on unsupported browsers
const AIAdvisor = lazy(() => import('./components/AIAdvisor'));

// Lazy load 3D components to prevent Three.js from blocking initial load on iOS
// Three.js bundle is ~600KB and causes memory pressure on iOS WebKit
const PortfolioScene = lazy(() => import('./components/3d/PortfolioScene'));
const GrowthMountain = lazy(() => import('./components/3d/GrowthMountain'));

import PrivacyModal from './components/PrivacyModal';
import PlanSidebar from './components/PlanSidebar';
import {
  Plan,
  PlanResult,
  REITFormData,
  RothIRAFormData,
  K401FormData,
  BrokerageFormData,
  HSAFormData,
  CalculationResults,
  FormDataUnion,
} from './types';
import ComparisonChart from './components/ComparisonChart';
import AnnualGrowthChart from './components/AnnualGrowthChart';
import KeyInsights from './components/KeyInsights';
import Toast from './components/Toast';
import PlanNameModal from './components/PlanNameModal';
import CalculatorForm from './components/CalculatorForm';
import RothIRAForm from './components/RothIRAForm';
import K401Form from './components/K401Form';
import BrokerageForm from './components/BrokerageForm';
import HSAForm from './components/HSAForm';
import PortfolioChart from './components/PortfolioChart';
import SummaryCards from './components/SummaryCards';
import MonteCarloCard from './components/MonteCarloCard';
import ResultsTable from './components/ResultsTable';
import AggregateSummary from './components/AggregateSummary';
import Toggle3DView from './components/3d/Toggle3DView';

// Lazy load heavy dashboard components - only loaded when their tab is selected
// This reduces initial bundle size and memory pressure on iOS devices
const FIREDashboard = lazy(() => import('./components/FIREDashboard'));
const RiskDashboard = lazy(() => import('./components/RiskDashboard'));
const ScenarioAnalysis = lazy(() => import('./components/ScenarioAnalysis'));
const GoalTracker = lazy(() => import('./components/GoalTracker'));
import { calculateREIT } from './logic/reitCalculator';
import { calculateRothIRA } from './logic/rothCalculator';
import { calculate401k } from './logic/k401Calculator';
import { calculateBrokerage } from './logic/brokerageCalculator';
import { calculateHSA } from './logic/hsaCalculator';
import { buildShareLink, buildAggregateShareLink, parseQuery } from './utils/shareLink';
import { runMonteCarlo } from './utils/monteCarlo';
import { riskVolatility, RiskLevel } from './utils/riskProfiles';
import { aggregatePlanResults, AggregateResult } from './utils/aggregatePlans';

const calculatorMeta = {
  reit: {
    title: 'Real Estate',
    subtitle: 'Investment Trust',
    description: 'Model property appreciation, rental yields, and cash-out refinancing strategies for your REIT portfolio.',
    icon: Building2,
  },
  roth: {
    title: 'Roth IRA',
    subtitle: 'Tax-Free Growth',
    description: 'Project tax-free retirement growth with contribution limits and compound interest analysis.',
    icon: TrendingUp,
  },
  k401: {
    title: '401(k)',
    subtitle: 'Employer Plan',
    description: 'Optimize employer matching, salary deferrals, and long-term retirement outcomes.',
    icon: Shield,
  },
  brokerage: {
    title: 'Brokerage',
    subtitle: 'Taxable Account',
    description: 'Analyze flexible investment strategies with capital gains tax modeling.',
    icon: BarChart3,
  },
  hsa: {
    title: 'HSA',
    subtitle: 'Health Savings',
    description: 'Triple tax advantage modeling for medical expenses and retirement healthcare.',
    icon: Target,
  },
} as const;

const methodology = {
  reit: {
    core: [
      'Property appreciation and rental yield projections',
      'Amortization schedules with cash-out refinancing',
      'Net rental income after taxes and expenses',
      'Reinvested cash flow for portfolio expansion',
    ],
    advanced: [
      'Itemized expense modeling for accurate yield',
      'Closing and refinance cost adjustments',
      'Tax considerations on rental earnings',
      'Detailed tracking of equity versus debt',
    ],
  },
  roth: {
    core: [
      'Tax-free compounding of annual contributions',
      'Growth modeled at selected return rates',
      'Running totals of contributions and balance',
      'ROI and equity multiple calculations',
    ],
    advanced: [
      'Monte Carlo simulation based on risk profile',
      'Probability of reaching custom targets',
      'Range estimates for best and worst cases',
      'Annualized return metrics',
    ],
  },
  k401: {
    core: [
      'Salary-based employee contributions',
      'Employer match computed each year',
      'Increasing salary using growth assumptions',
      'Taxed final balance at withdrawal',
    ],
    advanced: [
      'Pre and post tax ROI assessment',
      'Effect of employer match on compounding',
      'Goal tracking toward retirement target',
      'Annualized return from after-tax value',
    ],
  },
  brokerage: {
    core: [
      'Flexible annual or monthly contributions',
      'After-tax growth at chosen return rate',
      'Optional stop year for contributions',
      'Capital gains taxes applied to portfolio',
    ],
    advanced: [
      'Monthly compounding for regular deposits',
      'Tax drag modeled on investment growth',
      'Scenario analysis with changing contributions',
      'Equity multiple and ROI after taxes',
    ],
  },
  hsa: {
    core: [
      'Tax-deductible annual contributions',
      'Medical expense withdrawals each year',
      'Tax-free investment growth on balance',
      'Cumulative savings tracked over time',
    ],
    advanced: [
      'Impact of medical expenses on compounding',
      'Future value of unused funds',
      'ROI including withdrawn expenses',
      'Annualized return of tax-free account',
    ],
  },
} as const;

function App() {
  const [results, setResults] = useState<CalculationResults | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showMonteCarlo, setShowMonteCarlo] = useState(true);
  const [shareCopied, setShareCopied] = useState(false);
  const [analysisTab, setAnalysisTab] = useState<'chart' | 'table' | 'fire' | 'risk' | 'scenarios' | 'goals' | 'ai'>('chart');
  const [chartViewMode, setChartViewMode] = useState<'2d' | '3d'>('2d');
  const [calculatorType, setCalculatorType] = useState<'reit' | 'roth' | 'k401' | 'brokerage' | 'hsa'>(() => {
    const stored = localStorage.getItem('calculatorType');
    if (stored === 'reit' || stored === 'roth' || stored === 'k401' || stored === 'brokerage' || stored === 'hsa') {
      return stored as 'reit' | 'roth' | 'k401' | 'brokerage' | 'hsa';
    }
    return 'reit';
  });
  const [reitFormData, setReitFormData] = useState<REITFormData>({
    downPayment: 20,
    mortgageRate: 5.5,
    appreciationRate: 4,
    initialCash: 100000,
    refiLTV: 80,
    closingCosts: 4,
    refiCosts: 2,
    incomeTaxRate: 22,
    yieldMode: 'itemized',
    grossRentalYield: 8,
    propertyTaxRate: 1.2,
    maintenanceRate: 1,
    insuranceRate: 0.5,
    managementFeeRate: 8,
    vacancyRate: 5,
    netRentalYield: 5.5,
    years: 30,
  });
  const [rothFormData, setRothFormData] = useState<RothIRAFormData>({
    initialBalance: 10000,
    annualContribution: 6500,
    annualGrowthRate: 7,
    fundTicker: 'custom',
    years: 30,
    riskProfile: 'medium',
    target: 1000000,
  });
  const [k401FormData, setK401FormData] = useState<K401FormData>({
    initialBalance: 10000,
    annualSalary: 60000,
    employeeContributionPct: 6,
    employerMatchPct: 50,
    annualSalaryGrowthRate: 3,
    annualReturnRate: 7,
    fundTicker: 'custom',
    taxRate: 20,
    years: 30,
    riskProfile: 'medium',
    target: 1000000,
  });
  const [brokerageFormData, setBrokerageFormData] = useState<BrokerageFormData>({
    initialBalance: 10000,
    contributionAmount: 1000,
    contributionFrequency: 'annual',
    annualReturnRate: 7,
    fundTicker: 'custom',
    taxRate: 15,
    years: 30,
    stopContributions: false,
    stopContributionsYear: 30,
    riskProfile: 'medium',
    target: 1000000,
  });
  const [hsaFormData, setHsaFormData] = useState<HSAFormData>({
    initialBalance: 10000,
    annualContribution: 3600,
    annualMedicalExpenses: 0,
    annualGrowthRate: 7,
    fundTicker: 'custom',
    years: 30,
    riskProfile: 'medium',
    target: 1000000,
  });

  const [savedPlans, setSavedPlans] = useState<Plan[]>([]);
  const [showPlans, setShowPlans] = useState(false);
  const [comparePlans, setComparePlans] = useState<PlanResult[] | null>(null);
  const [aggregateResult, setAggregateResult] = useState<AggregateResult | null>(null);
  const [aggregatedPlans, setAggregatedPlans] = useState<Plan[] | null>(null);
  const comparisonRef = useRef<HTMLDivElement | null>(null);
  const resultsRef = useRef<HTMLDivElement | null>(null);
  const reportRef = useRef<HTMLDivElement | null>(null);
  const [showReport, setShowReport] = useState(false);
  const aggregateReportRef = useRef<HTMLDivElement | null>(null);
  const [showAggregateReport, setShowAggregateReport] = useState(false);
  const [showSaveNudge, setShowSaveNudge] = useState(false);
  const [showComparePrompt, setShowComparePrompt] = useState(false);
  const [showNameModal, setShowNameModal] = useState(false);
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  const [lastSavedPlan, setLastSavedPlan] = useState<Plan | null>(null);
  const [lastCalculatedData, setLastCalculatedData] = useState<FormDataUnion | null>(null);
  const initialLoad = useRef(true);

  React.useEffect(() => {
    const stored = localStorage.getItem('savedPlans');
    if (stored) {
      setSavedPlans(JSON.parse(stored));
    }
  }, []);

  React.useEffect(() => {
    localStorage.setItem('savedPlans', JSON.stringify(savedPlans));
    if (savedPlans.length > 0) {
      setLastSavedPlan(savedPlans[savedPlans.length - 1]);
    }
  }, [savedPlans]);

  React.useEffect(() => {
    localStorage.setItem('calculatorType', calculatorType);
  }, [calculatorType]);

  React.useEffect(() => {
    if (initialLoad.current) {
      initialLoad.current = false;
      return;
    }
    setResults(null);
  }, [calculatorType]);

  useEffect(() => {
    if (comparePlans && comparisonRef.current) {
      comparisonRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [comparePlans]);

  useEffect(() => {
    if (aggregateResult && comparisonRef.current) {
      comparisonRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [aggregateResult]);

  useEffect(() => {
    if (results) {
      setShowMonteCarlo(true);
    }
  }, [results]);

  const currentYears =
    calculatorType === 'reit'
      ? reitFormData.years
      : calculatorType === 'roth'
        ? rothFormData.years
        : calculatorType === 'k401'
          ? k401FormData.years
          : calculatorType === 'brokerage'
            ? brokerageFormData.years
            : hsaFormData.years;

  const handleCalculate = async (newFormData: FormDataUnion, calcType: 'reit' | 'roth' | 'k401' | 'brokerage' | 'hsa' = calculatorType) => {
    setIsLoading(true);
    setShowComparePrompt(false);
    setShowSaveNudge(false);
    setComparePlans(null);
    setAggregateResult(null);
    setAggregatedPlans(null);
    try {
      if (calcType === 'reit') {
        const reitData = newFormData as REITFormData;
        setReitFormData(reitData);
        const calculatedResults = await calculateREIT(reitData);
        setResults({
          ...calculatedResults.summary,
          initialInvestment: reitData.initialCash,
          portfolioMetrics: {
            portfolioComposition: {
              labels: ['Equity', 'Debt'],
              values: [calculatedResults.summary.netEquity, calculatedResults.summary.totalDebt],
            },
            annualCashFlow: {
              labels: calculatedResults.results.map(r => `Year ${r.year}`),
              values: calculatedResults.results.map(r => r.annualCashFlow),
            },
            equityGrowth: {
              labels: calculatedResults.results.map(r => `Year ${r.year}`),
              values: calculatedResults.results.map(r => r.netEquity),
            },
          },
          detailedAnalysis: calculatedResults.results,
        });
      } else if (calcType === 'roth') {
        const rothData = newFormData as RothIRAFormData;
        setRothFormData(rothData);
        const calculatedResults = calculateRothIRA(rothData);
        const contributions = calculatedResults.results.map(r => r.annualCashFlow);
        const mc = runMonteCarlo({
          initialBalance: rothData.initialBalance || 0,
          contributions,
          expectedReturn: rothData.annualGrowthRate || 7,
          volatility: riskVolatility[rothData.riskProfile as RiskLevel] || 15,
        });
        const finalMedian = mc.p50.length > 0 ? mc.p50[mc.p50.length - 1] : (rothData.initialBalance || 0);
        const totalInvested = (rothData.initialBalance || 0) + contributions.reduce((a, b) => a + b, 0);
        const yearsCount = mc.p50.length || 1;
        const summary = {
          ...calculatedResults.summary,
          portfolioValue: finalMedian,
          netEquity: finalMedian,
          roi: totalInvested > 0 ? ((finalMedian - totalInvested) / totalInvested) * 100 : 0,
          annualizedReturn:
            totalInvested > 0 && yearsCount > 0
              ? (Math.pow(finalMedian / totalInvested, 1 / yearsCount) - 1) * 100
              : 0,
          equityMultiple: totalInvested > 0 ? finalMedian / totalInvested : 0,
        };
        const probability =
          rothData.target && mc.finalValues.length > 0
            ? (mc.finalValues.filter(v => v >= rothData.target).length / mc.finalValues.length) * 100
            : undefined;
        setResults({
          ...summary,
          initialInvestment: rothData.initialBalance || 0,
          totalInvested,
          rangeLow: mc.p10.length > 0 ? mc.p10[mc.p10.length - 1] : 0,
          rangeHigh: mc.p90.length > 0 ? mc.p90[mc.p90.length - 1] : 0,
          goalProbability: probability,
          portfolioMetrics: {
            portfolioComposition: {
              labels: ['Final Balance', 'Total Contributions'],
              values: [finalMedian, calculatedResults.summary.cashExtracted],
            },
            annualCashFlow: {
              labels: mc.labels,
              values: contributions,
            },
            equityGrowth: {
              labels: mc.labels,
              values: mc.p50,
            },
            monteCarlo: mc,
          },
          detailedAnalysis: calculatedResults.results,
        });
      } else if (calcType === 'brokerage') {
        const brokerageData = newFormData as BrokerageFormData;
        setBrokerageFormData(brokerageData);
        const calculatedResults = calculateBrokerage(brokerageData);
        const contributions = calculatedResults.results.map(r => r.annualCashFlow);
        const mc = runMonteCarlo({
          initialBalance: brokerageData.initialBalance || 0,
          contributions,
          expectedReturn: brokerageData.annualReturnRate || 7,
          volatility: riskVolatility[brokerageData.riskProfile as RiskLevel] || 15,
        });
        const finalMedian = mc.p50.length > 0 ? mc.p50[mc.p50.length - 1] : (brokerageData.initialBalance || 0);
        const totalInvested = (brokerageData.initialBalance || 0) + contributions.reduce((a, b) => a + b, 0);
        const yearsCount = mc.p50.length || 1;
        const summary = {
          ...calculatedResults.summary,
          portfolioValue: finalMedian,
          netEquity: finalMedian,
          roi: totalInvested > 0 ? ((finalMedian - totalInvested) / totalInvested) * 100 : 0,
          annualizedReturn:
            totalInvested > 0 && yearsCount > 0
              ? (Math.pow(finalMedian / totalInvested, 1 / yearsCount) - 1) * 100
              : 0,
          equityMultiple: totalInvested > 0 ? finalMedian / totalInvested : 0,
        };
        const probability =
          brokerageData.target
            ? (mc.finalValues.filter(v => v >= brokerageData.target).length / mc.finalValues.length) * 100
            : undefined;
        setResults({
          ...summary,
          initialInvestment: brokerageData.initialBalance || 0,
          totalInvested,
          rangeLow: mc.p10.length > 0 ? mc.p10[mc.p10.length - 1] : 0,
          rangeHigh: mc.p90.length > 0 ? mc.p90[mc.p90.length - 1] : 0,
          goalProbability: probability,
          portfolioMetrics: {
            portfolioComposition: {
              labels: ['Final Balance', 'Total Contributions'],
              values: [finalMedian, calculatedResults.summary.cashExtracted],
            },
            annualCashFlow: {
              labels: mc.labels,
              values: contributions,
            },
            equityGrowth: {
              labels: mc.labels,
              values: mc.p50,
            },
            monteCarlo: mc,
          },
          detailedAnalysis: calculatedResults.results,
        });
      } else if (calcType === 'hsa') {
        const hsaData = newFormData as HSAFormData;
        setHsaFormData(hsaData);
        const calculatedResults = calculateHSA(hsaData);
        const contributions = calculatedResults.results.map(r => r.annualCashFlow);
        const mc = runMonteCarlo({
          initialBalance: hsaData.initialBalance || 0,
          contributions,
          expectedReturn: hsaData.annualGrowthRate || 7,
          volatility: riskVolatility[hsaData.riskProfile as RiskLevel] || 15,
        });
        const finalMedian = mc.p50.length > 0 ? mc.p50[mc.p50.length - 1] : (hsaData.initialBalance || 0);
        const totalInvested = (hsaData.initialBalance || 0) + contributions.reduce((a, b) => a + b, 0);
        const yearsCount = mc.p50.length || 1;
        const summary = {
          ...calculatedResults.summary,
          portfolioValue: finalMedian,
          netEquity: finalMedian,
          roi: totalInvested > 0 ? ((finalMedian - totalInvested) / totalInvested) * 100 : 0,
          annualizedReturn:
            totalInvested > 0 && yearsCount > 0
              ? (Math.pow(finalMedian / totalInvested, 1 / yearsCount) - 1) * 100
              : 0,
          equityMultiple: totalInvested > 0 ? finalMedian / totalInvested : 0,
        };
        const probability =
          hsaData.target
            ? (mc.finalValues.filter(v => v >= hsaData.target).length / mc.finalValues.length) * 100
            : undefined;
        setResults({
          ...summary,
          initialInvestment: hsaData.initialBalance || 0,
          totalInvested,
          rangeLow: mc.p10.length > 0 ? mc.p10[mc.p10.length - 1] : 0,
          rangeHigh: mc.p90.length > 0 ? mc.p90[mc.p90.length - 1] : 0,
          goalProbability: probability,
          portfolioMetrics: {
            portfolioComposition: {
              labels: ['Final Balance', 'Total Contributions'],
              values: [finalMedian, calculatedResults.summary.cashExtracted],
            },
            annualCashFlow: {
              labels: mc.labels,
              values: contributions,
            },
            equityGrowth: {
              labels: mc.labels,
              values: mc.p50,
            },
            monteCarlo: mc,
          },
          detailedAnalysis: calculatedResults.results,
        });
      } else {
        const k401Data = newFormData as K401FormData;
        setK401FormData(k401Data);
        const calculatedResults = calculate401k(k401Data);
        const contributions = calculatedResults.results.map(r => r.annualCashFlow);
        const mc = runMonteCarlo({
          initialBalance: k401Data.initialBalance || 0,
          contributions,
          expectedReturn: k401Data.annualReturnRate || 7,
          volatility: riskVolatility[k401Data.riskProfile as RiskLevel] || 15,
        });
        const finalMedian = mc.p50.length > 0 ? mc.p50[mc.p50.length - 1] : (k401Data.initialBalance || 0);
        const totalInvested = (k401Data.initialBalance || 0) + contributions.reduce((a, b) => a + b, 0);
        const yearsCount = mc.p50.length || 1;
        const summary = {
          ...calculatedResults.summary,
          portfolioValue: finalMedian,
          netEquity: finalMedian,
          roi: totalInvested > 0 ? ((finalMedian - totalInvested) / totalInvested) * 100 : 0,
          annualizedReturn:
            totalInvested > 0 && yearsCount > 0
              ? (Math.pow(finalMedian / totalInvested, 1 / yearsCount) - 1) * 100
              : 0,
          equityMultiple: totalInvested > 0 ? finalMedian / totalInvested : 0,
        };
        const probability =
          k401Data.target
            ? (mc.finalValues.filter(v => v >= k401Data.target).length / mc.finalValues.length) * 100
            : undefined;
        setResults({
          ...summary,
          initialInvestment: k401Data.initialBalance || 0,
          totalInvested,
          rangeLow: mc.p10.length > 0 ? mc.p10[mc.p10.length - 1] : 0,
          rangeHigh: mc.p90.length > 0 ? mc.p90[mc.p90.length - 1] : 0,
          goalProbability: probability,
          portfolioMetrics: {
            portfolioComposition: {
              labels: ['Final Balance', 'Total Contributions'],
              values: [finalMedian, calculatedResults.summary.cashExtracted],
            },
            annualCashFlow: {
              labels: mc.labels,
              values: contributions,
            },
            equityGrowth: {
              labels: mc.labels,
              values: mc.p50,
            },
            monteCarlo: mc,
          },
          detailedAnalysis: calculatedResults.results,
        });
      }
    } catch (error) {
      console.error('Failed to calculate projection:', error);
      // Calculation error - state unchanged
    } finally {
      setIsLoading(false);
      setLastCalculatedData(newFormData);
      if (!sessionStorage.getItem('firstCalcDone')) {
        setShowSaveNudge(true);
        sessionStorage.setItem('firstCalcDone', 'true');
      } else if (
        lastSavedPlan &&
        JSON.stringify(newFormData) !== JSON.stringify(lastSavedPlan.formData)
      ) {
        setShowComparePrompt(true);
      }
    }
  };

  const handleSavePlan = () => {
    setShowNameModal(true);
  };

  const handleDownloadPDF = async () => {
    if (!results) return;
    setShowReport(true);
    try {
      await new Promise(res => setTimeout(res, 500));
      if (!reportRef.current) return;
      const [{ default: html2canvas }, jsPDFModule] = await Promise.all([
        import('html2canvas'),
        import('jspdf')
      ]);
      const jsPDF = jsPDFModule.jsPDF ?? jsPDFModule.default;
      if (!jsPDF) {
        throw new Error('jsPDF export not found');
      }
      const canvas = await html2canvas(reportRef.current, { scale: 2 } as Parameters<typeof html2canvas>[1]);
      const imgData = canvas.toDataURL('image/jpeg', 0.95);
      const pdf = new jsPDF('p', 'pt', 'a4', true);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = pdfWidth;
      const imgHeight = (canvas.height * pdfWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft > 0) {
        position -= pageHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }
      pdf.save('Financial_Report.pdf');
    } catch (error) {
      console.error('Failed to generate PDF report:', error);
      // PDF generation failed
    } finally {
      setShowReport(false);
    }
  };

  const handleDownloadAggregatePDF = async () => {
    if (!aggregateResult) return;
    setShowAggregateReport(true);
    try {
      await new Promise(res => setTimeout(res, 500));
      if (!aggregateReportRef.current) return;
      const [{ default: html2canvas }, jsPDFModule] = await Promise.all([
        import('html2canvas'),
        import('jspdf')
      ]);
      const jsPDF = jsPDFModule.jsPDF ?? jsPDFModule.default;
      if (!jsPDF) {
        throw new Error('jsPDF export not found');
      }
      const canvas = await html2canvas(aggregateReportRef.current, { scale: 2 } as Parameters<typeof html2canvas>[1]);
      const imgData = canvas.toDataURL('image/jpeg', 0.95);
      const pdf = new jsPDF('p', 'pt', 'a4', true);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = pdfWidth;
      const imgHeight = (canvas.height * pdfWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;
      while (heightLeft > 0) {
        position -= pageHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }
      pdf.save('Combined_Report.pdf');
    } catch (error) {
      console.error('Failed to generate aggregate PDF report:', error);
      // PDF generation failed
    } finally {
      setShowAggregateReport(false);
    }
  };

  const savePlanWithName = (name: string) => {
    let newPlan: Plan;
    if (calculatorType === 'reit') {
      newPlan = { name, calculatorType: 'reit', formData: reitFormData };
    } else if (calculatorType === 'roth') {
      newPlan = { name, calculatorType: 'roth', formData: rothFormData };
    } else if (calculatorType === 'k401') {
      newPlan = { name, calculatorType: 'k401', formData: k401FormData };
    } else if (calculatorType === 'brokerage') {
      newPlan = { name, calculatorType: 'brokerage', formData: brokerageFormData };
    } else {
      newPlan = { name, calculatorType: 'hsa', formData: hsaFormData };
    }
    setSavedPlans(prev => [...prev.filter(p => p.name !== name), newPlan]);
    setLastSavedPlan(newPlan);
    setShowSaveNudge(false);
    setShowComparePrompt(false);
    setShowNameModal(false);
  };

  const loadPlan = (plan: Plan) => {
    setComparePlans(null);
    setAggregateResult(null);
    setAggregatedPlans(null);
    setCalculatorType(plan.calculatorType);
    if (plan.calculatorType === 'reit') {
      setReitFormData(plan.formData);
      handleCalculate(plan.formData, plan.calculatorType);
    } else if (plan.calculatorType === 'roth') {
      setRothFormData(plan.formData);
      handleCalculate(plan.formData, plan.calculatorType);
    } else if (plan.calculatorType === 'k401') {
      setK401FormData(plan.formData);
      handleCalculate(plan.formData, plan.calculatorType);
    } else if (plan.calculatorType === 'brokerage') {
      setBrokerageFormData(plan.formData);
      handleCalculate(plan.formData, plan.calculatorType);
    } else {
      setHsaFormData(plan.formData);
      handleCalculate(plan.formData, plan.calculatorType);
    }
  };

  const deletePlan = (name: string) => {
    setSavedPlans(prev => prev.filter(p => p.name !== name));
  };

  const comparePlanResults = (a: Plan, b: Plan) => {
    const calcFor = async (plan: Plan) => {
      if (plan.calculatorType === 'reit') return calculateREIT(plan.formData);
      if (plan.calculatorType === 'roth') return calculateRothIRA(plan.formData);
      if (plan.calculatorType === 'k401') return calculate401k(plan.formData);
      if (plan.calculatorType === 'brokerage') return calculateBrokerage(plan.formData);
      return calculateHSA(plan.formData);
    };
    Promise.all([calcFor(a), calcFor(b)]).then(([resA, resB]) => {
      setComparePlans([
        { plan: a, result: resA },
        { plan: b, result: resB }
      ]);
      setAggregateResult(null);
      setAggregatedPlans(null);
    });
  };

  const aggregatePlansResults = (plans: Plan[]) => {
    const calcFor = async (plan: Plan) => {
      if (plan.calculatorType === 'reit') return calculateREIT(plan.formData);
      if (plan.calculatorType === 'roth') return calculateRothIRA(plan.formData);
      if (plan.calculatorType === 'k401') return calculate401k(plan.formData);
      if (plan.calculatorType === 'brokerage') return calculateBrokerage(plan.formData);
      return calculateHSA(plan.formData);
    };
    Promise.all(plans.map(p => calcFor(p))).then(resArr => {
      const planResults = plans.map((p, idx) => ({ plan: p, result: resArr[idx] }));
      const aggregated = aggregatePlanResults(planResults);
      setAggregateResult(aggregated);
      setAggregatedPlans(plans);
      setComparePlans(null);
    });
  };

  React.useEffect(() => {
    const { calculatorType: calc, formData, aggregatePlans } = parseQuery();
    if (calc === 'aggregate' && aggregatePlans && aggregatePlans.length) {
      setAggregatedPlans(aggregatePlans);
      aggregatePlansResults(aggregatePlans);
    } else if (calc) {
      setCalculatorType(calc as 'reit' | 'roth' | 'k401' | 'brokerage' | 'hsa');
      if (calc === 'reit') {
        const data = { ...reitFormData, ...formData };
        setReitFormData(data);
        handleCalculate(data, 'reit');
      } else if (calc === 'roth') {
        const data = { ...rothFormData, ...formData };
        setRothFormData(data);
        handleCalculate(data, 'roth');
      } else if (calc === 'k401') {
        const data = { ...k401FormData, ...formData };
        setK401FormData(data);
        handleCalculate(data, 'k401');
      } else if (calc === 'brokerage') {
        const data = { ...brokerageFormData, ...formData };
        setBrokerageFormData(data);
        handleCalculate(data, 'brokerage');
      } else if (calc === 'hsa') {
        const data = { ...hsaFormData, ...formData };
        setHsaFormData(data);
        handleCalculate(data, 'hsa');
      }
    }
  }, []);

  const CurrentIcon = calculatorMeta[calculatorType].icon;

  // Loading State
  if (isLoading) {
    return (
      <div className="min-h-screen bg-[var(--bg-base)] flex items-center justify-center relative overflow-hidden">
        {/* Animated aurora background */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-[800px] h-[800px] rounded-full blur-[200px] opacity-[0.06]"
            style={{ background: 'radial-gradient(circle, var(--accent-primary), transparent 70%)', animation: 'orb-drift-1 12s ease-in-out infinite' }} />
          <div className="absolute bottom-1/4 right-1/4 w-[600px] h-[600px] rounded-full blur-[180px] opacity-[0.04]"
            style={{ background: 'radial-gradient(circle, var(--accent-secondary), transparent 70%)', animation: 'orb-drift-2 15s ease-in-out infinite' }} />
        </div>

        <div className="relative glass-panel-elevated rounded-[32px] p-16 text-center max-w-lg w-full mx-6">
          {/* Morphing shape spinner */}
          <div className="relative w-24 h-24 mx-auto mb-10">
            <div className="absolute inset-0 bg-gradient-to-br from-[var(--accent-primary)] to-[var(--accent-secondary)] opacity-20"
              style={{ animation: 'loading-morph 6s ease-in-out infinite, spin-slow 12s linear infinite' }} />
            <div className="absolute inset-2 bg-gradient-to-br from-[var(--accent-primary)] to-[var(--accent-secondary)] opacity-30"
              style={{ animation: 'loading-morph 6s ease-in-out infinite reverse, spin-slow 8s linear infinite reverse' }} />
            <div className="absolute inset-0 flex items-center justify-center">
              <Activity className="w-7 h-7 text-[var(--accent-primary)]" />
            </div>
          </div>

          <h2 className="text-2xl font-bold text-[var(--ink-primary)] mb-3 tracking-tight">
            Computing Projection
          </h2>
          <p className="text-[var(--ink-tertiary)] text-sm mb-8">
            Running {currentYears}-year financial model...
          </p>

          <div className="flex items-center justify-center gap-3">
            <div className="flex gap-1">
              {[0, 1, 2].map(i => (
                <div key={i} className="w-1.5 h-1.5 rounded-full bg-[var(--accent-primary)]"
                  style={{ animation: 'pulse-subtle 1.5s ease-in-out infinite', animationDelay: `${i * 0.2}s` }} />
              ))}
            </div>
            <span className="text-micro text-[var(--ink-faint)]">Monte Carlo Simulation</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg-base)] text-[var(--ink-primary)] overflow-x-hidden">
      {/* Fixed Header */}
      <header className="fixed top-0 left-0 right-0 z-50 h-16 sm:h-[72px]">
        <div className="absolute inset-0 bg-[var(--bg-base)]/80 backdrop-blur-3xl border-b border-[var(--border-subtle)]">
          <div className="absolute inset-0 bg-gradient-to-r from-[var(--accent-primary)]/[0.03] via-transparent to-[var(--accent-secondary)]/[0.02]" />
        </div>
        <div className="relative h-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-3 group cursor-pointer">
            <div className="relative w-10 h-10 sm:w-11 sm:h-11 rounded-[14px] flex items-center justify-center transition-all duration-400 group-hover:scale-105"
              style={{
                background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
                boxShadow: '0 4px 24px rgba(91, 141, 239, 0.25), inset 0 1px 0 rgba(255,255,255,0.2)',
              }}>
              <Layers className="w-5 h-5 sm:w-[22px] sm:h-[22px] text-white transition-transform duration-400 group-hover:rotate-12" />
            </div>
            <div className="hidden sm:block">
              <div className="text-[15px] font-bold text-[var(--ink-primary)] tracking-tight transition-colors group-hover:text-[var(--accent-primary)]">
                Meridian
              </div>
              <div className="text-[10px] text-[var(--ink-faint)] uppercase tracking-[0.15em] font-medium">
                Wealth Planning
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <button
              onClick={() => setShowPlans(true)}
              className="group relative flex items-center gap-2 h-10 px-4 sm:px-5 rounded-xl bg-[var(--bg-elevated)]/60 backdrop-blur-xl border border-[var(--border-default)] text-sm font-medium text-[var(--ink-secondary)] transition-all duration-300 hover:border-[var(--accent-primary)]/30 hover:text-[var(--ink-primary)] hover:shadow-lg"
            >
              <Bookmark className="w-4 h-4 transition-transform duration-300 group-hover:scale-110" />
              <span className="hidden sm:inline">Saved Plans</span>
              {savedPlans.length > 0 && (
                <span className="flex items-center justify-center min-w-[22px] h-[22px] px-1.5 rounded-full text-white text-[11px] font-bold"
                  style={{
                    background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
                    boxShadow: '0 2px 12px rgba(91, 141, 239, 0.4)',
                  }}>
                  {savedPlans.length}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Plans Sidebar */}
      {showPlans && (
        <PlanSidebar
          plans={savedPlans}
          open={showPlans}
          onClose={() => setShowPlans(false)}
          onLoad={loadPlan}
          onDelete={deletePlan}
          onCompare={comparePlanResults}
          onAggregate={aggregatePlansResults}
        />
      )}

      {/* Background Effects - Layered Aurora + Grid */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        {/* Primary aurora orb - blue */}
        <div className="absolute -top-[20%] -right-[10%] w-[900px] h-[900px] rounded-full blur-[180px]"
          style={{
            background: 'radial-gradient(circle, rgba(91, 141, 239, 0.14) 0%, rgba(139, 92, 246, 0.06) 50%, transparent 70%)',
            animation: 'orb-drift-1 25s ease-in-out infinite',
          }}
        />
        {/* Secondary orb - violet */}
        <div className="absolute -bottom-[15%] -left-[10%] w-[800px] h-[800px] rounded-full blur-[160px]"
          style={{
            background: 'radial-gradient(circle, rgba(139, 92, 246, 0.10) 0%, rgba(91, 141, 239, 0.05) 50%, transparent 70%)',
            animation: 'orb-drift-2 30s ease-in-out infinite',
          }}
        />
        {/* Accent orb - warm teal */}
        <div className="absolute top-[40%] left-[30%] w-[600px] h-[600px] rounded-full blur-[200px]"
          style={{
            background: 'radial-gradient(circle, rgba(52, 211, 153, 0.06) 0%, transparent 60%)',
            animation: 'orb-drift-3 35s ease-in-out infinite',
          }}
        />
        {/* Subtle grid pattern with breathing animation */}
        <div className="absolute inset-0"
          style={{
            backgroundImage: `linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)`,
            backgroundSize: '80px 80px',
            animation: 'grid-breathe 8s ease-in-out infinite',
          }}
        />
        {/* Noise texture overlay */}
        <div className="absolute inset-0 noise-overlay" />
      </div>

      {/* Main Content */}
      <main className="relative pt-20 sm:pt-24">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
          {/* Two-Column Layout: Sidebar + Content Stream */}
          <div className="grid grid-cols-1 xl:grid-cols-[420px_1fr] gap-6 xl:gap-8 items-start">

            {/* LEFT SIDEBAR - Desktop Only (Sticky) */}
            <div className="hidden xl:block sticky top-24 z-30">
              <div className="max-h-[calc(100vh-7rem)] overflow-y-auto no-scrollbar rounded-2xl">
                {/* Calculator Type Selector - Compact */}
                <div className="mb-4">
                  <div className="relative">
                    {/* Left fade indicator */}
                    <div className="absolute left-0 top-0 bottom-0 w-6 bg-gradient-to-r from-[var(--bg-soft)] to-transparent z-10 pointer-events-none rounded-l-lg opacity-0" />
                    {/* Right fade indicator */}
                    <div className="absolute right-0 top-0 bottom-0 w-6 bg-gradient-to-l from-[var(--bg-soft)] to-transparent z-10 pointer-events-none rounded-r-lg" />
                    <div className="relative tab-container overflow-x-auto scrollbar-hide backdrop-blur-xl bg-[var(--bg-soft)]/80 border-[var(--border-default)] p-1">
                      {(['reit', 'roth', 'k401', 'brokerage', 'hsa'] as const).map((type) => {
                        const Icon = calculatorMeta[type].icon;
                        const isActive = calculatorType === type;
                        return (
                          <button
                            key={type}
                            onClick={() => setCalculatorType(type)}
                            className={`
                              tab-item whitespace-nowrap flex items-center gap-1.5
                              transition-all duration-300 relative text-xs py-2 px-3
                              ${isActive ? 'tab-active shadow-lg' : 'hover:bg-[var(--bg-elevated)]/50'}
                            `}
                          >
                            <Icon className={`w-3.5 h-3.5 transition-transform duration-300 ${isActive ? 'scale-110' : ''}`} />
                            <span className="font-medium">{type === 'reit' ? 'REIT' : type === 'roth' ? 'Roth' : type === 'k401' ? '401k' : type === 'brokerage' ? 'Brokerage' : 'HSA'}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Calculator Card - Sidebar Version */}
                <div className="relative group">
                  <div className="relative glass-panel-elevated rounded-2xl overflow-hidden border-[var(--border-default)]">
                    {/* Animated gradient top border */}
                    <div className="absolute top-0 left-0 right-0 h-px"
                      style={{ background: 'linear-gradient(90deg, transparent, var(--accent-primary), var(--accent-secondary), transparent)' }} />

                    {/* Card Header - Ultra Compact */}
                    <div className="px-3 py-2.5 border-b border-[var(--border-subtle)] flex items-center gap-2 relative overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-r from-[var(--accent-primary)]/5 to-transparent" />
                      <div className="relative w-7 h-7 rounded-lg bg-gradient-to-br from-[var(--accent-primary)]/20 to-[var(--accent-primary)]/5 border border-[var(--accent-primary)]/30 flex items-center justify-center shrink-0">
                        <CurrentIcon className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                      </div>
                      <div className="min-w-0 relative">
                        <h2 className="text-xs font-semibold text-[var(--ink-primary)] truncate">{calculatorMeta[calculatorType].title}</h2>
                        <p className="text-[10px] text-[var(--ink-tertiary)] truncate">{calculatorMeta[calculatorType].subtitle}</p>
                      </div>
                    </div>

                    {/* Form Area - Compact */}
                    <div className="p-3 relative">
                      <div className="relative">
                        {calculatorType === 'reit' ? <CalculatorForm onSubmit={handleCalculate} initialData={reitFormData} /> :
                          calculatorType === 'roth' ? <RothIRAForm onSubmit={handleCalculate} initialData={rothFormData} /> :
                            calculatorType === 'k401' ? <K401Form onSubmit={handleCalculate} initialData={k401FormData} /> :
                              calculatorType === 'brokerage' ? <BrokerageForm onSubmit={handleCalculate} initialData={brokerageFormData} /> :
                                <HSAForm onSubmit={handleCalculate} initialData={hsaFormData} />}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT CONTENT STREAM */}
            <div className="space-y-6 min-w-0">
              {/* Mobile/Tablet: Hero + Form (Visible only below XL) */}
              <div className="xl:hidden">
                {/* Badge with glow */}
                <div className="flex justify-center mb-6">
                  <div className="relative group">
                    <div className="absolute inset-0 rounded-full blur-xl transition-all duration-500 opacity-50"
                      style={{ background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))' }} />
                    <div className="relative badge-accent text-[10px] sm:text-xs px-4 py-2 backdrop-blur-sm">
                      <Zap className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                      <span className="font-semibold tracking-wide">Institutional-Grade Modeling</span>
                    </div>
                  </div>
                </div>

                {/* Title */}
                <div className="text-center mb-6">
                  <h1 className="text-3xl sm:text-4xl font-bold mb-3 tracking-tight">
                    <span className="text-gradient-blue">
                      {calculatorMeta[calculatorType].title}
                    </span>
                  </h1>
                  <p className="text-sm text-[var(--ink-secondary)] max-w-md mx-auto leading-relaxed">{calculatorMeta[calculatorType].description}</p>
                </div>

                {/* Calculator Type Selector - Mobile */}
                <div className="flex justify-center mb-6">
                  <div className="relative max-w-full">
                    {/* Left fade indicator */}
                    <div className="absolute left-0 top-0 bottom-0 w-8 bg-gradient-to-r from-[var(--bg-base)] to-transparent z-10 pointer-events-none rounded-l-lg" />
                    {/* Right fade indicator with arrow hint */}
                    <div className="absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-[var(--bg-base)] to-transparent z-10 pointer-events-none rounded-r-lg flex items-center justify-end pr-1">
                      <ChevronRight className="w-4 h-4 text-[var(--ink-faint)] animate-pulse" />
                    </div>
                    <div className="relative tab-container overflow-x-auto scrollbar-hide max-w-full backdrop-blur-xl bg-[var(--bg-soft)]/80 border-[var(--border-default)] px-6">
                      {(['reit', 'roth', 'k401', 'brokerage', 'hsa'] as const).map((type) => {
                        const Icon = calculatorMeta[type].icon;
                        const isActive = calculatorType === type;
                        return (
                          <button
                            key={type}
                            onClick={() => setCalculatorType(type)}
                            className={`
                              tab-item whitespace-nowrap flex items-center gap-1.5 sm:gap-2
                              transition-all duration-300 relative
                              ${isActive ? 'tab-active shadow-lg' : 'hover:bg-[var(--bg-elevated)]/50'}
                            `}
                          >
                            <Icon className={`w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform duration-300 ${isActive ? 'scale-110' : ''}`} />
                            <span className="text-xs sm:text-sm font-medium">{type === 'reit' ? 'REIT' : type === 'roth' ? 'Roth IRA' : type === 'k401' ? '401(k)' : type === 'brokerage' ? 'Brokerage' : 'HSA'}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Calculator Card - Mobile */}
                <div className="relative group mb-8">
                  <div className="relative glass-panel-elevated rounded-2xl overflow-hidden border-[var(--border-default)]">
                    <div className="absolute top-0 left-0 right-0 h-px"
                      style={{ background: 'linear-gradient(90deg, transparent, var(--accent-primary), var(--accent-secondary), transparent)' }} />

                    <div className="px-5 py-4 border-b border-[var(--border-subtle)] flex items-center gap-3 relative overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-r from-[var(--accent-primary)]/5 to-transparent" />
                      <div className="relative w-10 h-10 rounded-xl bg-gradient-to-br from-[var(--accent-primary)]/20 to-[var(--accent-primary)]/5 border border-[var(--accent-primary)]/30 flex items-center justify-center shrink-0">
                        <CurrentIcon className="w-5 h-5 text-[var(--accent-primary)]" />
                      </div>
                      <div className="min-w-0 relative">
                        <h2 className="text-base font-semibold text-[var(--ink-primary)] truncate">Model Parameters</h2>
                        <p className="text-xs text-[var(--ink-tertiary)] truncate">Configure your assumptions</p>
                      </div>
                    </div>

                    <div className="p-5 relative">
                      {calculatorType === 'reit' ? <CalculatorForm onSubmit={handleCalculate} initialData={reitFormData} /> :
                        calculatorType === 'roth' ? <RothIRAForm onSubmit={handleCalculate} initialData={rothFormData} /> :
                          calculatorType === 'k401' ? <K401Form onSubmit={handleCalculate} initialData={k401FormData} /> :
                            calculatorType === 'brokerage' ? <BrokerageForm onSubmit={handleCalculate} initialData={brokerageFormData} /> :
                              <HSAForm onSubmit={handleCalculate} initialData={hsaFormData} />}
                    </div>
                  </div>
                </div>
              </div>

              {/* Desktop Hero */}
              <div className="hidden xl:block mb-6">
                <div className="relative">
                  {/* Decorative glow behind hero text */}
                  <div className="absolute -top-8 -left-8 w-[300px] h-[120px] rounded-full blur-[80px] opacity-[0.08]"
                    style={{ background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))', animation: 'hero-glow 6s ease-in-out infinite' }} />
                  <div className="relative">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="relative">
                        <div className="absolute inset-0 rounded-full blur-lg opacity-40"
                          style={{ background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))' }} />
                        <div className="relative badge-accent text-[10px] px-3 py-1.5">
                          <Zap className="w-3 h-3" />
                          <span className="font-semibold">Institutional-Grade</span>
                        </div>
                      </div>
                    </div>
                    <h1 className="text-3xl font-bold tracking-tight mb-1">
                      <span className="text-gradient-blue">{calculatorMeta[calculatorType].title}</span>
                      <span className="text-[var(--ink-tertiary)] font-normal text-xl ml-3">/ {calculatorMeta[calculatorType].subtitle}</span>
                    </h1>
                    <p className="text-sm text-[var(--ink-tertiary)] max-w-xl">{calculatorMeta[calculatorType].description}</p>
                  </div>
                </div>
              </div>

              {/* Results Section - Now part of the content stream */}
              {results && (
                <div ref={resultsRef} className="space-y-4">
              {/* Results Header */}
              <div className="flex items-center justify-between gap-3 mb-2">
                <div className="flex items-center gap-3">
                  <div className="w-1 h-10 rounded-full" style={{ background: 'linear-gradient(to bottom, var(--accent-primary), var(--accent-secondary), transparent)' }}></div>
                  <div>
                    <h2 className="text-lg font-bold text-[var(--ink-primary)] tracking-tight">Projection Results</h2>
                    <p className="text-[11px] text-[var(--ink-tertiary)]">{currentYears}-year financial outlook</p>
                  </div>
                </div>
                {/* Action Buttons - Compact */}
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      const data = calculatorType === 'reit' ? reitFormData : calculatorType === 'roth' ? rothFormData : calculatorType === 'k401' ? k401FormData : calculatorType === 'brokerage' ? brokerageFormData : hsaFormData;
                      const link = buildShareLink(calculatorType, data);
                      navigator.clipboard.writeText(link);
                      setShareCopied(true);
                      setTimeout(() => setShareCopied(false), 2000);
                    }}
                    className={`btn-ghost h-8 px-2 relative overflow-hidden transition-all duration-300 ${
                      shareCopied
                        ? 'bg-[var(--success-soft)] border border-[var(--success)]/30 text-[var(--success)] scale-95'
                        : ''
                    }`}
                    title={shareCopied ? "Link copied!" : "Copy share link"}
                  >
                    {shareCopied ? (
                      <Check className="w-3.5 h-3.5 animate-[scale-interactive_0.3s_ease-out]" />
                    ) : (
                      <Share2 className="w-3.5 h-3.5" />
                    )}
                    {shareCopied && (
                      <span className="absolute inset-0 rounded-md border-2 border-[var(--success)] opacity-0 animate-[pulse-ring_0.6s_ease-out]"></span>
                    )}
                  </button>
                  <button onClick={handleSavePlan} className="btn-secondary h-8 px-3 text-xs">
                    <Bookmark className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Save</span>
                  </button>
                  <button onClick={handleDownloadPDF} className="btn-primary h-8 px-3 text-xs">
                    <Download className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">PDF</span>
                  </button>
                </div>
              </div>

              {/* CLEAN BENTO LAYOUT: Metrics + Integrated Analysis */}

              {/* Row 1: Summary Cards with methodology integrated */}
              <div className="mb-4">
                <SummaryCards results={results} calculatorType={calculatorType} />
              </div>

              {/* Row 2: Full-width Analysis Hub */}
              <div className="glass-panel rounded-2xl overflow-hidden">
                <div className="px-4 py-3 border-b border-[var(--border-subtle)] flex items-center justify-between">
                  <span className="text-sm font-semibold text-[var(--ink-primary)] tracking-tight">Analysis Hub</span>
                  <div className="flex gap-1 overflow-x-auto scrollbar-hide">
                    {[
                      { key: 'chart', label: 'Growth', icon: TrendingUp },
                      { key: 'table', label: 'Data', icon: BarChart3 },
                      { key: 'fire', label: 'FIRE', icon: Flame },
                      { key: 'risk', label: 'Risk', icon: Shield },
                      { key: 'scenarios', label: 'Scenarios', icon: GitBranch },
                      { key: 'goals', label: 'Goals', icon: Target },
                      { key: 'ai', label: 'AI Advisor', icon: Bot },
                    ].map(({ key, label, icon: Icon }) => (
                      <button
                        key={key}
                        onClick={() => setAnalysisTab(key as typeof analysisTab)}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all duration-300 whitespace-nowrap ${
                          analysisTab === key
                            ? 'text-white shadow-lg'
                            : 'text-[var(--ink-tertiary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--ink-secondary)]'
                        }`}
                        style={analysisTab === key ? {
                          background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
                          boxShadow: '0 4px 16px rgba(91, 141, 239, 0.3)',
                        } : {}}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">{label}</span>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="p-4">
                  {/* Chart Tab */}
                  {analysisTab === 'chart' && (
                    <div>
                      <div className="flex justify-end mb-3">
                        <Toggle3DView mode={chartViewMode} onChange={setChartViewMode} />
                      </div>
                      {chartViewMode === '2d' ? (
                        <div className="h-[320px]">
                          <PortfolioChart data={results.portfolioMetrics} calculatorType={calculatorType} />
                        </div>
                      ) : (
                        <Suspense fallback={
                          <div className="h-[400px] rounded-lg overflow-hidden bg-[var(--bg-elevated)] flex items-center justify-center">
                            <div className="text-center">
                              <Loader2 className="w-8 h-8 text-[var(--accent-primary)] animate-spin mx-auto mb-3" />
                              <p className="text-sm text-[var(--ink-tertiary)]">Loading 3D visualization...</p>
                            </div>
                          </div>
                        }>
                          <div className="h-[400px] rounded-lg overflow-hidden">
                            <PortfolioScene>
                              <GrowthMountain
                                data={{
                                  labels: results.portfolioMetrics?.monteCarlo?.labels || results.portfolioMetrics?.equityGrowth?.labels || [],
                                  values: results.portfolioMetrics?.monteCarlo?.p50 || results.portfolioMetrics?.equityGrowth?.values || [],
                                }}
                              />
                            </PortfolioScene>
                          </div>
                        </Suspense>
                      )}
                    </div>
                  )}

                  {/* Data Table Tab */}
                  {analysisTab === 'table' && (
                    <div className="max-h-[400px] overflow-auto">
                      <ResultsTable results={results.detailedAnalysis} calculatorType={calculatorType} />
                    </div>
                  )}

                  {/* FIRE Tab */}
                  {analysisTab === 'fire' && (
                    <Suspense fallback={
                      <div className="max-h-[450px] flex items-center justify-center py-12">
                        <Loader2 className="w-6 h-6 text-[var(--accent-primary)] animate-spin" />
                      </div>
                    }>
                      <div className="max-h-[450px] overflow-auto">
                        <FIREDashboard
                          yearlyProjections={results.detailedAnalysis.map(r => ({
                            year: r.year,
                            netEquity: r.netEquity
                          }))}
                        />
                      </div>
                    </Suspense>
                  )}

                  {/* Risk Tab */}
                  {analysisTab === 'risk' && (
                    <Suspense fallback={
                      <div className="max-h-[450px] flex items-center justify-center py-12">
                        <Loader2 className="w-6 h-6 text-[var(--accent-primary)] animate-spin" />
                      </div>
                    }>
                      <div className="max-h-[450px] overflow-auto">
                        <RiskDashboard
                          portfolioValue={results.portfolioValue || results.netEquity}
                          expectedReturn={
                            calculatorType === 'reit' ? reitFormData.appreciationRate :
                            calculatorType === 'roth' ? rothFormData.annualGrowthRate :
                            calculatorType === 'k401' ? k401FormData.annualReturnRate :
                            calculatorType === 'brokerage' ? brokerageFormData.annualReturnRate :
                            hsaFormData.annualGrowthRate
                          }
                          volatility={
                            riskVolatility[
                              (calculatorType === 'roth' ? rothFormData.riskProfile :
                              calculatorType === 'k401' ? k401FormData.riskProfile :
                              calculatorType === 'brokerage' ? brokerageFormData.riskProfile :
                              calculatorType === 'hsa' ? hsaFormData.riskProfile : 'medium') as RiskLevel
                            ]
                          }
                          years={currentYears}
                        />
                      </div>
                    </Suspense>
                  )}

                  {/* Scenarios Tab */}
                  {analysisTab === 'scenarios' && (
                    <Suspense fallback={
                      <div className="max-h-[450px] flex items-center justify-center py-12">
                        <Loader2 className="w-6 h-6 text-[var(--accent-primary)] animate-spin" />
                      </div>
                    }>
                      <div className="max-h-[450px] overflow-auto">
                        <ScenarioAnalysis
                          initialBalance={results.initialInvestment}
                          annualContribution={
                            calculatorType === 'reit' ? 0 :
                            calculatorType === 'roth' ? rothFormData.annualContribution :
                            calculatorType === 'k401' ? (k401FormData.annualSalary * k401FormData.employeeContributionPct / 100) :
                            calculatorType === 'brokerage' ? brokerageFormData.contributionAmount :
                            hsaFormData.annualContribution
                          }
                          expectedReturn={
                            calculatorType === 'reit' ? reitFormData.appreciationRate :
                            calculatorType === 'roth' ? rothFormData.annualGrowthRate :
                            calculatorType === 'k401' ? k401FormData.annualReturnRate :
                            calculatorType === 'brokerage' ? brokerageFormData.annualReturnRate :
                            hsaFormData.annualGrowthRate
                          }
                          years={currentYears}
                        />
                      </div>
                    </Suspense>
                  )}

                  {/* Goals Tab */}
                  {analysisTab === 'goals' && (
                    <Suspense fallback={
                      <div className="max-h-[450px] flex items-center justify-center py-12">
                        <Loader2 className="w-6 h-6 text-[var(--accent-primary)] animate-spin" />
                      </div>
                    }>
                      <div className="max-h-[450px] overflow-auto">
                        <GoalTracker
                        portfolioValue={results.portfolioValue || results.netEquity}
                        annualContribution={
                          calculatorType === 'reit' ? 0 :
                          calculatorType === 'roth' ? rothFormData.annualContribution :
                          calculatorType === 'k401' ? (k401FormData.annualSalary * k401FormData.employeeContributionPct / 100) :
                          calculatorType === 'brokerage' ? brokerageFormData.contributionAmount :
                          hsaFormData.annualContribution
                        }
                        expectedReturn={
                          calculatorType === 'reit' ? reitFormData.appreciationRate :
                          calculatorType === 'roth' ? rothFormData.annualGrowthRate :
                          calculatorType === 'k401' ? k401FormData.annualReturnRate :
                          calculatorType === 'brokerage' ? brokerageFormData.annualReturnRate :
                          hsaFormData.annualGrowthRate
                        }
                        />
                      </div>
                    </Suspense>
                  )}

                  {/* AI Advisor Tab */}
                  {analysisTab === 'ai' && (
                    <Suspense fallback={
                      <div className="glass-panel rounded-xl overflow-hidden">
                        <div className="px-6 py-5 border-b border-[var(--border-subtle)] flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-default)] flex items-center justify-center">
                            <Bot className="w-5 h-5 text-[var(--ink-tertiary)]" />
                          </div>
                          <div>
                            <h3 className="text-section text-[var(--ink-primary)]">AI Financial Advisor</h3>
                            <p className="text-caption text-[var(--ink-tertiary)]">Loading...</p>
                          </div>
                        </div>
                        <div className="p-8 flex justify-center">
                          <Loader2 className="w-8 h-8 text-[var(--accent-primary)] animate-spin" />
                        </div>
                      </div>
                    }>
                      <AIAdvisor
                        calculatorType={calculatorType}
                        portfolioData={{
                          plans: savedPlans,
                          results: [results],
                          currentCalculator: {
                            type: calculatorType,
                            formData: calculatorType === 'reit' ? reitFormData
                              : calculatorType === 'roth' ? rothFormData
                              : calculatorType === 'k401' ? k401FormData
                              : calculatorType === 'brokerage' ? brokerageFormData
                              : hsaFormData,
                            results: results,
                          },
                          fireData: results.fireNumbers ? {
                            portfolioValue: results.portfolioValue || results.netEquity,
                            withdrawalRate: 4,
                            annualIncome: (results.portfolioValue || results.netEquity) * 0.04,
                            yearsToFire: results.fireNumbers.yearsToFire || 0,
                          } : undefined,
                        }}
                      />
                    </Suspense>
                  )}
                </div>
              </div>
            </div>
          )}

              {/* Empty state when no results */}
              {!results && (
                <div className="relative glass-panel rounded-2xl p-14 text-center overflow-hidden">
                  {/* Decorative gradient behind icon */}
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] rounded-full blur-[100px] opacity-[0.06]"
                    style={{ background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))' }} />
                  <div className="relative">
                    <div className="w-20 h-20 mx-auto mb-8 rounded-2xl flex items-center justify-center"
                      style={{
                        background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
                        boxShadow: '0 8px 32px rgba(91, 141, 239, 0.25)',
                      }}>
                      <Activity className="w-9 h-9 text-white" />
                    </div>
                    <h3 className="text-xl font-bold text-[var(--ink-primary)] mb-3 tracking-tight">Ready to Calculate</h3>
                    <p className="text-sm text-[var(--ink-tertiary)] max-w-md mx-auto leading-relaxed">
                      Configure your investment parameters and click "Calculate Projection" to see your personalized financial forecast.
                    </p>
                    <div className="flex items-center justify-center gap-2 mt-6">
                      {[0, 1, 2].map(i => (
                        <div key={i} className="w-1.5 h-1.5 rounded-full bg-[var(--ink-faint)]"
                          style={{ animation: 'pulse-subtle 2s ease-in-out infinite', animationDelay: `${i * 0.3}s` }} />
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Comparison Section - Full Width */}
        {comparePlans && (
          <section ref={comparisonRef} className="relative py-8 md:py-12 border-t border-[var(--border-subtle)]">
            <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
              <div className="glass-panel rounded-xl overflow-hidden">
                <div className="px-4 py-3 border-b border-[var(--border-subtle)] flex items-center justify-between">
                  <span className="text-sm font-medium text-[var(--ink-primary)]">Scenario Comparison</span>
                </div>
                <div className="p-4">
                  {(() => {
                    const labels = comparePlans[0].result.results.map(r => `Year ${r.year}`);
                    const interestA = comparePlans[0].result.results.map((r, idx, arr) =>
                      idx === 0 ? r.netEquity : r.netEquity - arr[idx - 1].netEquity
                    );
                    const interestB = comparePlans[1].result.results.map((r, idx, arr) =>
                      idx === 0 ? r.netEquity : r.netEquity - arr[idx - 1].netEquity
                    );
                    return (
                      <div className="space-y-4">
                        {/* Summary Cards Row */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {[0, 1].map(i => (
                            <div key={i} className="glass-panel-subtle rounded-xl p-4">
                              <div className="flex items-center gap-2 mb-3 pb-2 border-b border-[var(--border-subtle)]">
                                <div className={`w-2 h-2 rounded-full ${i === 0 ? 'bg-[#4F8FEA]' : 'bg-[#34C77B]'}`}></div>
                                <span className="text-sm font-medium text-[var(--ink-primary)]">{comparePlans[i].plan.name}</span>
                              </div>
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <div className="text-[10px] uppercase tracking-wider text-[var(--ink-tertiary)] mb-1">Final Value</div>
                                  <div className="text-lg font-semibold text-[var(--ink-primary)] font-tabular">${Math.round(comparePlans[i].result.summary.netEquity).toLocaleString()}</div>
                                </div>
                                <div>
                                  <div className="text-[10px] uppercase tracking-wider text-[var(--ink-tertiary)] mb-1">Total Growth</div>
                                  <div className="text-lg font-medium text-[var(--ink-secondary)] font-tabular">
                                    ${Math.round(comparePlans[i].result.summary.netEquity - comparePlans[i].result.summary.cashExtracted).toLocaleString()}
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Charts Row */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                          <div className="glass-panel-subtle rounded-xl p-4">
                            <div className="h-[280px]">
                              <ComparisonChart
                                labels={labels}
                                datasets={[
                                  {
                                    label: comparePlans[0].plan.name,
                                    data: comparePlans[0].result.results.map(r => r.netEquity),
                                    borderColor: 'rgba(79,143,234,1)'
                                  },
                                  {
                                    label: comparePlans[1].plan.name,
                                    data: comparePlans[1].result.results.map(r => r.netEquity),
                                    borderColor: 'rgba(52,199,123,1)'
                                  }
                                ]}
                              />
                            </div>
                          </div>
                          <div className="glass-panel-subtle rounded-xl p-4">
                            <div className="h-[280px]">
                              <AnnualGrowthChart
                                labels={labels}
                                datasets={[
                                  {
                                    label: comparePlans[0].plan.name,
                                    data: interestA,
                                    backgroundColor: 'rgba(79,143,234,0.6)'
                                  },
                                  {
                                    label: comparePlans[1].plan.name,
                                    data: interestB,
                                    backgroundColor: 'rgba(52,199,123,0.6)'
                                  }
                                ]}
                              />
                            </div>
                          </div>
                        </div>

                        {/* Key Insights */}
                        <div className="glass-panel-subtle rounded-xl p-4">
                          <KeyInsights plans={comparePlans} />
                        </div>
                      </div>
                    );
                  })()}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Aggregate Section */}
        {aggregateResult && (
          <section ref={comparisonRef} className="relative py-8 md:py-12 border-t border-[var(--border-subtle)]">
            <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
              <div className="glass-panel rounded-xl overflow-hidden">
                <div className="px-4 py-3 border-b border-[var(--border-subtle)] flex items-center justify-between">
                  <span className="text-sm font-medium text-[var(--ink-primary)]">Unified Portfolio Strategy</span>
                  <button
                    onClick={() => { setAggregateResult(null); setAggregatedPlans(null); }}
                    className="text-xs text-[var(--ink-tertiary)] hover:text-[var(--ink-primary)] transition-colors"
                  >
                    Close
                  </button>
                </div>
                <div className="p-4 space-y-4">
                  <SummaryCards results={aggregateResult.summary} calculatorType="brokerage" />
                  <div className="glass-panel-subtle rounded-xl p-4">
                    <AggregateSummary results={aggregateResult.results} />
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Professional Disclaimer */}
        <div className="relative mt-20">
          {/* Gradient separator */}
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[var(--accent-primary)]/20 to-transparent" />
          <div className="bg-[var(--bg-soft)]">
            <div className="max-w-5xl mx-auto px-6 py-12">
              <div className="flex flex-col md:flex-row md:items-start md:justify-between mb-6 gap-2">
                <h4 className="text-xs font-bold text-[var(--ink-primary)] uppercase tracking-[0.15em] opacity-80">Important Disclosures</h4>
                <span className="text-[9px] text-[var(--ink-faint)] uppercase tracking-[0.2em] font-medium hidden md:block">For Educational Purposes Only</span>
              </div>
              <div className="text-[11px] leading-relaxed space-y-4 text-[var(--ink-tertiary)]">
                <p>
                  This model is provided for informational and educational purposes only. It is not intended as investment, tax, or financial advice, nor does it constitute a recommendation to buy or sell any security or make any investment decision. Past performance is not indicative of future results.
                </p>
                <p>
                  The projections presented are hypothetical in nature and based on simplified assumptions that may not reflect actual market conditions. Investment returns, property values, and account balances are subject to market volatility and economic factors beyond the scope of this model. Real estate investments involve risks including potential loss of principal, illiquidity, and market fluctuations.
                </p>
                <p>
                  Actual results will vary based on market conditions, inflation, tax law changes, contribution limits, withdrawal rules, transaction costs, and numerous other factors not fully captured in this model. Retirement account rules (401k, Roth IRA, HSA) are subject to IRS regulations that may change.
                </p>
                <p className="pt-4 border-t border-[var(--border-subtle)] text-[var(--ink-faint)] italic">
                  Before making any investment decisions, consult with qualified financial, tax, and legal advisors. This tool does not constitute an offer or solicitation in any jurisdiction where such activities would be unlawful.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="relative border-t border-[var(--border-subtle)] overflow-hidden">
          {/* Subtle aurora in footer */}
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[200px] rounded-full blur-[120px] opacity-[0.04]"
            style={{ background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))' }} />
          <div className="relative max-w-6xl mx-auto px-6 py-14">
            <div className="flex flex-col items-center text-center">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-[14px] flex items-center justify-center"
                  style={{
                    background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
                    boxShadow: '0 4px 20px rgba(91, 141, 239, 0.2)',
                  }}>
                  <Layers className="w-5 h-5 text-white" />
                </div>
                <span className="text-lg font-bold text-[var(--ink-primary)] tracking-tight">Meridian</span>
              </div>

              <div className="flex gap-8 text-caption text-[var(--ink-tertiary)] mb-6">
                <button onClick={() => setShowPrivacyModal(true)} className="hover:text-[var(--accent-primary)] transition-colors duration-300">Privacy</button>
                <span className="text-[var(--border-emphasis)]">|</span>
                <a href="mailto:mo@mmostagirbhuiyan.com" className="hover:text-[var(--accent-primary)] transition-colors duration-300">Contact</a>
              </div>

              <p className="text-micro text-[var(--ink-faint)]">
                &copy; {new Date().getFullYear()} Meridian. All projections are estimates and not guarantees.
              </p>
            </div>
          </div>
        </footer>
      </main>

      {/* Hidden Print Reports */}
      {showReport && results && (
        <div style={{ position: 'absolute', left: '-10000px', top: 0 }} aria-hidden="true">
          <PrintReport ref={reportRef} results={results} tableData={results.detailedAnalysis} />
        </div>
      )}

      {showAggregateReport && aggregateResult && (
        <div style={{ position: 'absolute', left: '-10000px', top: 0 }} aria-hidden="true">
          <PrintReport
            ref={aggregateReportRef}
            results={{
              ...aggregateResult.summary,
              portfolioMetrics: {
                equityGrowth: {
                  labels: aggregateResult.results.map(r => `Year ${r.year}`),
                  values: aggregateResult.results.map(r => r.netEquity)
                }
              }
            }}
            tableData={aggregateResult.results}
          />
        </div>
      )}

      {/* Toasts */}
      {showSaveNudge && !showComparePrompt && (
        <Toast
          message="Analysis complete. Save this scenario for future comparison."
          actions={[{ label: 'Save Plan', onClick: handleSavePlan, primary: true }]}
          onClose={() => setShowSaveNudge(false)}
        />
      )}

      {showComparePrompt && lastSavedPlan && (
        <Toast
          message={`Compare with "${lastSavedPlan.name}"?`}
          actions={[
            {
              label: 'Compare', onClick: () => {
                if (!lastCalculatedData) return;
                const current: Plan = { name: 'Current Scenario', calculatorType, formData: lastCalculatedData } as Plan;
                comparePlanResults(current, lastSavedPlan);
                setShowComparePrompt(false);
              }, primary: true
            },
            { label: 'Save New', onClick: () => { handleSavePlan(); setShowComparePrompt(false); } }
          ]}
          onClose={() => setShowComparePrompt(false)}
        />
      )}

      {/* Modals */}
      <PlanNameModal open={showNameModal} onSave={savePlanWithName} onClose={() => setShowNameModal(false)} />
      <PrivacyModal open={showPrivacyModal} onClose={() => setShowPrivacyModal(false)} />
    </div>
  );
}

export default App;
