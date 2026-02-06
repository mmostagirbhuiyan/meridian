import React, { useState, useRef, useEffect } from 'react';
import PrintReport from './components/PrintReport';
import { Building2, TrendingUp, Share2, Activity, Layers, Download, Bookmark, BarChart3, Shield, Target, Zap, Flame, GitBranch, ChevronRight, Bot, Loader2, Check } from 'lucide-react';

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
import Toast from './components/Toast';
import PlanNameModal from './components/PlanNameModal';
import CalculatorForm from './components/CalculatorForm';
import RothIRAForm from './components/RothIRAForm';
import K401Form from './components/K401Form';
import BrokerageForm from './components/BrokerageForm';
import HSAForm from './components/HSAForm';
import SummaryCards from './components/SummaryCards';
import { calculateREIT } from './logic/reitCalculator';
import { calculateRothIRA } from './logic/rothCalculator';
import { calculate401k } from './logic/k401Calculator';
import { calculateBrokerage } from './logic/brokerageCalculator';
import { calculateHSA } from './logic/hsaCalculator';
import { buildShareLink, buildAggregateShareLink, parseQuery } from './utils/shareLink';
import { runMonteCarlo } from './utils/monteCarlo';
import { riskVolatility, RiskLevel } from './utils/riskProfiles';
import { aggregatePlanResults, AggregateResult } from './utils/aggregatePlans';

// Layout system
import LayoutShell from './layouts/LayoutShell';
import { ContentSlots, CalculatorType } from './layouts/types';
import LayoutHeader from './layouts/shared/LayoutHeader';
import BackgroundEffects from './layouts/shared/BackgroundEffects';
import CalculatorTypeSelector, { CalculatorTypeSelectorMobile } from './layouts/shared/CalculatorTypeSelector';
import ResultsHeader from './layouts/shared/ResultsHeader';
import AnalysisHub, { renderAnalysisTabContent } from './layouts/shared/AnalysisHub';
import EmptyState from './layouts/shared/EmptyState';
import ComparisonSection from './layouts/shared/ComparisonSection';
import AggregateSection from './layouts/shared/AggregateSection';
import Footer from './layouts/shared/Footer';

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

function App() {
  const [results, setResults] = useState<CalculationResults | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [calcCount, setCalcCount] = useState(0);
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

  // --- Effects (unchanged) ---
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

  // --- Derived state ---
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

  const currentFormData: FormDataUnion =
    calculatorType === 'reit' ? reitFormData
      : calculatorType === 'roth' ? rothFormData
        : calculatorType === 'k401' ? k401FormData
          : calculatorType === 'brokerage' ? brokerageFormData
            : hsaFormData;

  // --- Handlers (unchanged) ---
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
        const calculatedResults = calculateREIT(reitData);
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
    } finally {
      setIsLoading(false);
      setCalcCount(prev => prev + 1);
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
      const [{ toJpeg }, jsPDFModule] = await Promise.all([
        import('html-to-image'),
        import('jspdf')
      ]);
      const jsPDF = jsPDFModule.jsPDF ?? jsPDFModule.default;
      if (!jsPDF) {
        throw new Error('jsPDF export not found');
      }
      const dataUrl = await toJpeg(reportRef.current, {
        quality: 0.95,
        pixelRatio: 2,
        backgroundColor: '#ffffff',
        filter: (node) => {
          // Filter out external stylesheets that might cause CORS issues
          if (node.tagName === 'LINK' && (node as HTMLLinkElement).rel === 'stylesheet' && (node as HTMLLinkElement).href.startsWith('http')) {
            return false;
          }
          return true;
        }
      });
      const pdf = new jsPDF('p', 'pt', 'a4', true);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();

      // Load image to get dimensions
      const img = new Image();
      img.src = dataUrl;
      await new Promise((resolve) => {
        img.onload = resolve;
        img.onerror = resolve; // Continue even if image load fails slightly
      });

      const imgWidth = pdfWidth;
      const imgHeight = (img.height * pdfWidth) / img.width;
      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(dataUrl, 'JPEG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft > 0) {
        position -= pageHeight;
        pdf.addPage();
        pdf.addImage(dataUrl, 'JPEG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }
      pdf.save('Financial_Report.pdf');
    } catch (error) {
      console.error('Failed to generate PDF report:', error);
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
      const [{ toJpeg }, jsPDFModule] = await Promise.all([
        import('html-to-image'),
        import('jspdf')
      ]);
      const jsPDF = jsPDFModule.jsPDF ?? jsPDFModule.default;
      if (!jsPDF) {
        throw new Error('jsPDF export not found');
      }
      const dataUrl = await toJpeg(aggregateReportRef.current, {
        quality: 0.95,
        pixelRatio: 2,
        backgroundColor: '#ffffff',
        filter: (node) => {
          // Filter out external stylesheets that might cause CORS issues
          if (node.tagName === 'LINK' && (node as HTMLLinkElement).rel === 'stylesheet' && (node as HTMLLinkElement).href.startsWith('http')) {
            return false;
          }
          return true;
        }
      });
      const pdf = new jsPDF('p', 'pt', 'a4', true);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();

      // Load image to get dimensions
      const img = new Image();
      img.src = dataUrl;
      await new Promise((resolve) => {
        img.onload = resolve;
        img.onerror = resolve;
      });

      const imgWidth = pdfWidth;
      const imgHeight = (img.height * pdfWidth) / img.width;
      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(dataUrl, 'JPEG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;
      while (heightLeft > 0) {
        position -= pageHeight;
        pdf.addPage();
        pdf.addImage(dataUrl, 'JPEG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }
      pdf.save('Combined_Report.pdf');
    } catch (error) {
      console.error('Failed to generate aggregate PDF report:', error);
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

  const handleShareLink = () => {
    const data = currentFormData;
    const link = buildShareLink(calculatorType, data);
    navigator.clipboard.writeText(link);
    setShareCopied(true);
    setTimeout(() => setShareCopied(false), 2000);
  };

  // --- Loading State ---
  if (isLoading) {
    return (
      <div className="min-h-screen bg-[var(--bg-base)] flex items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-[800px] h-[800px] rounded-full blur-[200px] opacity-[0.06]"
            style={{ background: 'radial-gradient(circle, var(--accent-primary), transparent 70%)', animation: 'orb-drift-1 12s ease-in-out infinite' }} />
          <div className="absolute bottom-1/4 right-1/4 w-[600px] h-[600px] rounded-full blur-[180px] opacity-[0.04]"
            style={{ background: 'radial-gradient(circle, var(--accent-secondary), transparent 70%)', animation: 'orb-drift-2 15s ease-in-out infinite' }} />
        </div>
        <div className="relative glass-panel-elevated rounded-[32px] p-16 text-center max-w-lg w-full mx-6">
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

  // --- Build ContentSlots ---
  const calculatorForm = (
    calculatorType === 'reit' ? <CalculatorForm onSubmit={handleCalculate} initialData={reitFormData} /> :
      calculatorType === 'roth' ? <RothIRAForm onSubmit={handleCalculate} initialData={rothFormData} /> :
        calculatorType === 'k401' ? <K401Form onSubmit={handleCalculate} initialData={k401FormData} /> :
          calculatorType === 'brokerage' ? <BrokerageForm onSubmit={handleCalculate} initialData={brokerageFormData} /> :
            <HSAForm onSubmit={handleCalculate} initialData={hsaFormData} />
  );

  const analysisHubProps = {
    results: results!,
    calculatorType,
    analysisTab,
    setAnalysisTab,
    chartViewMode,
    setChartViewMode,
    savedPlans,
    formData: currentFormData,
    currentYears,
  };

  const slots: ContentSlots = {
    // Pre-built nodes
    header: (
      <LayoutHeader
        savedPlansCount={savedPlans.length}
        onShowPlans={() => setShowPlans(true)}
      />
    ),
    backgroundEffects: <BackgroundEffects />,
    calculatorTypeSelector: (
      <CalculatorTypeSelector
        calculatorType={calculatorType}
        onSelect={setCalculatorType}
        calculatorMeta={calculatorMeta}
        variant="compact"
      />
    ),
    calculatorTypeSelectorMobile: (
      <CalculatorTypeSelectorMobile
        calculatorType={calculatorType}
        onSelect={setCalculatorType}
        calculatorMeta={calculatorMeta}
      />
    ),
    calculatorForm,
    summaryCards: results ? <SummaryCards results={results} calculatorType={calculatorType} /> : null,
    analysisHub: results ? <AnalysisHub {...analysisHubProps} /> : null,
    resultsHeader: results ? (
      <ResultsHeader
        currentYears={currentYears}
        onShare={handleShareLink}
        onSave={handleSavePlan}
        onDownload={handleDownloadPDF}
        shareCopied={shareCopied}
      />
    ) : null,
    emptyState: <EmptyState />,
    comparisonSection: comparePlans ? (
      <ComparisonSection comparePlans={comparePlans} comparisonRef={comparisonRef} />
    ) : null,
    aggregateSection: aggregateResult ? (
      <AggregateSection
        aggregateResult={aggregateResult}
        comparisonRef={comparisonRef}
        onClose={() => { setAggregateResult(null); setAggregatedPlans(null); }}
      />
    ) : null,
    footer: <Footer onShowPrivacy={() => setShowPrivacyModal(true)} />,
    disclaimers: null, // Included in Footer
    mobileHero: (
      <>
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
        <div className="text-center mb-6">
          <h1 className="text-3xl sm:text-4xl font-bold mb-3 tracking-tight">
            <span className="text-gradient-blue">
              {calculatorMeta[calculatorType].title}
            </span>
          </h1>
          <p className="text-sm text-[var(--ink-secondary)] max-w-md mx-auto leading-relaxed">{calculatorMeta[calculatorType].description}</p>
        </div>
        <CalculatorTypeSelectorMobile
          calculatorType={calculatorType}
          onSelect={setCalculatorType}
          calculatorMeta={calculatorMeta}
        />
      </>
    ),
    desktopHero: (
      <div className="hidden xl:block mb-6">
        <div className="relative">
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
    ),
    planSidebar: showPlans ? (
      <PlanSidebar
        plans={savedPlans}
        open={showPlans}
        onClose={() => setShowPlans(false)}
        onLoad={loadPlan}
        onDelete={deletePlan}
        onCompare={comparePlanResults}
        onAggregate={aggregatePlansResults}
      />
    ) : null,
    printReports: (
      <>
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
      </>
    ),
    toasts: (
      <>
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
      </>
    ),
    modals: (
      <>
        <PlanNameModal open={showNameModal} onSave={savePlanWithName} onClose={() => setShowNameModal(false)} />
        <PrivacyModal open={showPrivacyModal} onClose={() => setShowPrivacyModal(false)} />
      </>
    ),

    // State accessors
    calculatorType,
    analysisTab,
    chartViewMode,
    results,
    comparePlans,
    aggregateResult,
    savedPlans,
    isLoading,
    calcCount,

    // Setters
    setCalculatorType,
    setAnalysisTab,
    setChartViewMode,
    setShowPlans,

    // Handlers
    handleCalculate,
    handleSavePlan,
    handleDownloadPDF,
    handleShareLink,
    shareCopied,

    // Metadata
    calculatorMeta,
    currentYears,

    // Refs
    resultsRef,
    comparisonRef,

    // Form data
    formData: currentFormData,

    // Render helpers
    renderAnalysisContent: (tab) => results ? renderAnalysisTabContent(tab, analysisHubProps) : null,
  };

  return <LayoutShell slots={slots} />;
}

export default App;
