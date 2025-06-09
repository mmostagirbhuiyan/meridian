import React, { useState, useRef, useEffect } from 'react';
import PrintReport from './components/PrintReport';
import { Building2, Calculator, ChartBar, TrendingUp, ChevronDown, ChevronUp, Info, Zap, Activity, Share2, ArrowUpRight } from 'lucide-react';
import PrivacyModal from './components/PrivacyModal';
import PlanSidebar from './components/PlanSidebar';
import { Plan, PlanResult } from './types';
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
import { calculateREIT } from './logic/reitCalculator';
import { calculateRothIRA } from './logic/rothCalculator';
import { calculate401k } from './logic/k401Calculator';
import { calculateBrokerage } from './logic/brokerageCalculator';
import { calculateHSA } from './logic/hsaCalculator';
import { buildShareLink, buildAggregateShareLink, parseQuery } from './utils/shareLink';
import { runMonteCarlo } from './utils/monteCarlo';
import { riskVolatility, RiskLevel } from './utils/riskProfiles';
import { aggregatePlanResults } from './utils/aggregatePlans';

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

const coreColors = ['bg-blue-400', 'bg-green-400', 'bg-purple-400', 'bg-yellow-400'];
const advancedColors = ['bg-cyan-400', 'bg-pink-400', 'bg-orange-400', 'bg-red-400'];

function App() {
  const [results, setResults] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [expandedSection, setExpandedSection] = useState<string | null>(null);
  const [showMonteCarlo, setShowMonteCarlo] = useState(true);
  const [shareCopied, setShareCopied] = useState(false);
  const [calculatorType, setCalculatorType] = useState<'reit' | 'roth' | 'k401' | 'brokerage' | 'hsa'>(() => {
    const stored = localStorage.getItem('calculatorType');
    if (stored === 'reit' || stored === 'roth' || stored === 'k401' || stored === 'brokerage' || stored === 'hsa') {
      return stored as any;
    }
    return 'reit';
  });
  const [reitFormData, setReitFormData] = useState<any>({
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
  const [rothFormData, setRothFormData] = useState<any>({
    initialBalance: 10000,
    annualContribution: 6500,
    annualGrowthRate: 7,
    fundTicker: 'custom',
    years: 30,
    riskProfile: 'medium',
    target: 1000000,
  });
  const [k401FormData, setK401FormData] = useState<any>({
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
  const [brokerageFormData, setBrokerageFormData] = useState<any>({
    initialBalance: 10000,
    contributionAmount: 1000,
    contributionFrequency: 'annual',
    annualReturnRate: 7,
    fundTicker: 'custom',
    taxRate: 15,
    years: 30,
    riskProfile: 'medium',
    target: 1000000,
  });
  const [hsaFormData, setHsaFormData] = useState<any>({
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
  const [aggregateResult, setAggregateResult] = useState<{ summary: any; results: any[] } | null>(null);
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
  const [lastCalculatedData, setLastCalculatedData] = useState<any>(null);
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

  const handleCalculate = async (newFormData: any, calcType: 'reit' | 'roth' | 'k401' | 'brokerage' | 'hsa' = calculatorType) => {
    setIsLoading(true);
    setShowComparePrompt(false);
    setShowSaveNudge(false);
    setComparePlans(null);
    setAggregateResult(null);
    setAggregatedPlans(null);
    try {
      if (calcType === 'reit') {
        setReitFormData(newFormData);
        const calculatedResults = await calculateREIT(newFormData);
        setResults({
          ...calculatedResults.summary,
          initialInvestment: newFormData.initialCash,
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
        setRothFormData(newFormData);
        const calculatedResults = calculateRothIRA(newFormData);
        const contributions = calculatedResults.results.map(r => r.annualCashFlow);
        const mc = runMonteCarlo({
          initialBalance: newFormData.initialBalance,
          contributions,
          expectedReturn: newFormData.annualGrowthRate,
          volatility: riskVolatility[newFormData.riskProfile as RiskLevel],
        });
        const finalMedian = mc.p50[mc.p50.length - 1];
        const totalInvested = newFormData.initialBalance + contributions.reduce((a, b) => a + b, 0);
        const summary = {
          ...calculatedResults.summary,
          portfolioValue: finalMedian,
          netEquity: finalMedian,
          roi: totalInvested > 0 ? ((finalMedian - totalInvested) / totalInvested) * 100 : 0,
          annualizedReturn:
            newFormData.initialBalance > 0
              ? (Math.pow(finalMedian / newFormData.initialBalance, 1 / mc.p50.length) - 1) * 100
              : 0,
          equityMultiple: totalInvested > 0 ? finalMedian / totalInvested : 0,
        };
        const probability =
          newFormData.target
            ? (mc.finalValues.filter(v => v >= newFormData.target).length / mc.finalValues.length) * 100
            : undefined;
        setResults({
          ...summary,
          initialInvestment: newFormData.initialBalance,
          rangeLow: mc.p10[mc.p10.length - 1],
          rangeHigh: mc.p90[mc.p90.length - 1],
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
        setBrokerageFormData(newFormData);
        const calculatedResults = calculateBrokerage(newFormData);
        const contributions = calculatedResults.results.map(r => r.annualCashFlow);
        const mc = runMonteCarlo({
          initialBalance: newFormData.initialBalance,
          contributions,
          expectedReturn: newFormData.annualReturnRate,
          volatility: riskVolatility[newFormData.riskProfile as RiskLevel],
        });
        const finalMedian = mc.p50[mc.p50.length - 1];
        const totalInvested = newFormData.initialBalance + contributions.reduce((a, b) => a + b, 0);
        const summary = {
          ...calculatedResults.summary,
          portfolioValue: finalMedian,
          netEquity: finalMedian,
          roi: totalInvested > 0 ? ((finalMedian - totalInvested) / totalInvested) * 100 : 0,
          annualizedReturn:
            newFormData.initialBalance > 0
              ? (Math.pow(finalMedian / newFormData.initialBalance, 1 / mc.p50.length) - 1) * 100
              : 0,
          equityMultiple: totalInvested > 0 ? finalMedian / totalInvested : 0,
        };
        const probability =
          newFormData.target
            ? (mc.finalValues.filter(v => v >= newFormData.target).length / mc.finalValues.length) * 100
            : undefined;
        setResults({
          ...summary,
          initialInvestment: newFormData.initialBalance,
          rangeLow: mc.p10[mc.p10.length - 1],
          rangeHigh: mc.p90[mc.p90.length - 1],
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
      setHsaFormData(newFormData);
        const calculatedResults = calculateHSA(newFormData);
        const contributions = calculatedResults.results.map(r => r.annualCashFlow);
        const mc = runMonteCarlo({
          initialBalance: newFormData.initialBalance,
          contributions,
          expectedReturn: newFormData.annualGrowthRate,
          volatility: riskVolatility[newFormData.riskProfile as RiskLevel],
        });
        const finalMedian = mc.p50[mc.p50.length - 1];
        const totalInvested = newFormData.initialBalance + contributions.reduce((a, b) => a + b, 0);
        const summary = {
          ...calculatedResults.summary,
          portfolioValue: finalMedian,
          netEquity: finalMedian,
          roi: totalInvested > 0 ? ((finalMedian - totalInvested) / totalInvested) * 100 : 0,
          annualizedReturn:
            newFormData.initialBalance > 0
              ? (Math.pow(finalMedian / newFormData.initialBalance, 1 / mc.p50.length) - 1) * 100
              : 0,
          equityMultiple: totalInvested > 0 ? finalMedian / totalInvested : 0,
        };
        const probability =
          newFormData.target
            ? (mc.finalValues.filter(v => v >= newFormData.target).length / mc.finalValues.length) * 100
            : undefined;
        setResults({
          ...summary,
          initialInvestment: newFormData.initialBalance,
          rangeLow: mc.p10[mc.p10.length - 1],
          rangeHigh: mc.p90[mc.p90.length - 1],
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
        setK401FormData(newFormData);
        const calculatedResults = calculate401k(newFormData);
        const contributions = calculatedResults.results.map(r => r.annualCashFlow);
        const mc = runMonteCarlo({
          initialBalance: newFormData.initialBalance,
          contributions,
          expectedReturn: newFormData.annualReturnRate,
          volatility: riskVolatility[newFormData.riskProfile as RiskLevel],
        });
        const finalMedian = mc.p50[mc.p50.length - 1];
        const totalInvested = newFormData.initialBalance + contributions.reduce((a, b) => a + b, 0);
        const summary = {
          ...calculatedResults.summary,
          portfolioValue: finalMedian,
          netEquity: finalMedian,
          roi: totalInvested > 0 ? ((finalMedian - totalInvested) / totalInvested) * 100 : 0,
          annualizedReturn:
            newFormData.initialBalance > 0
              ? (Math.pow(finalMedian / newFormData.initialBalance, 1 / mc.p50.length) - 1) * 100
              : 0,
          equityMultiple: totalInvested > 0 ? finalMedian / totalInvested : 0,
        };
        const probability =
          newFormData.target
            ? (mc.finalValues.filter(v => v >= newFormData.target).length / mc.finalValues.length) * 100
            : undefined;
        setResults({
          ...summary,
          initialInvestment: newFormData.initialBalance,
          rangeLow: mc.p10[mc.p10.length - 1],
          rangeHigh: mc.p90[mc.p90.length - 1],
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
      console.error('Error calculating metrics:', error);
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
    await new Promise(res => setTimeout(res, 500));
    if (!reportRef.current) return;
    const [{ default: html2canvas }, { default: jsPDF }] = await Promise.all([
      import('html2canvas'),
      import('jspdf')
    ]);
    const canvas = await html2canvas(reportRef.current, { scale: 2 });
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
    setShowReport(false);
  };

  const handleDownloadAggregatePDF = async () => {
    if (!aggregateResult) return;
    setShowAggregateReport(true);
    await new Promise(res => setTimeout(res, 500));
    if (!aggregateReportRef.current) return;
    const [{ default: html2canvas }, { default: jsPDF }] = await Promise.all([
      import('html2canvas'),
      import('jspdf')
    ]);
    const canvas = await html2canvas(aggregateReportRef.current, { scale: 2 });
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
    setShowAggregateReport(false);
  };

  const savePlanWithName = (name: string) => {
    const formData =
      calculatorType === 'reit'
        ? reitFormData
        : calculatorType === 'roth'
        ? rothFormData
        : calculatorType === 'k401'
        ? k401FormData
        : calculatorType === 'brokerage'
        ? brokerageFormData
        : hsaFormData;
    const newPlan: Plan = { name, calculatorType, formData };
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
    const data = plan.formData;
    if (plan.calculatorType === 'reit') setReitFormData(data);
    else if (plan.calculatorType === 'roth') setRothFormData(data);
    else if (plan.calculatorType === 'k401') setK401FormData(data);
    else if (plan.calculatorType === 'brokerage') setBrokerageFormData(data);
    else setHsaFormData(data);
    handleCalculate(data, plan.calculatorType);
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
      setCalculatorType(calc as any);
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="relative">
          {/* Animated background elements */}
          <div className="absolute -top-20 -left-20 w-40 h-40 bg-blue-500/20 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute -bottom-20 -right-20 w-40 h-40 bg-purple-500/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
          
          <div className="relative bg-slate-800/40 backdrop-blur-sm border border-slate-700/50 rounded-3xl p-12 text-center shadow-2xl">
            {/* Loading spinner */}
            <div className="relative w-20 h-20 mx-auto mb-6">
              <div className="absolute inset-0 border-4 border-slate-600 rounded-full"></div>
              <div className="absolute inset-0 border-4 border-transparent border-t-blue-500 border-r-purple-500 rounded-full animate-spin"></div>
              <div className="absolute inset-2 border-2 border-transparent border-b-cyan-400 rounded-full animate-spin animate-reverse"></div>
            </div>
            
            <h2 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent mb-4">
              {calculatorType === 'reit'
                ? 'Calculating REIT Metrics'
                : calculatorType === 'roth'
                ? 'Calculating Roth IRA Growth'
                : calculatorType === 'k401'
                ? 'Calculating 401k Growth'
                : calculatorType === 'brokerage'
                ? 'Calculating Brokerage Growth'
                : 'Calculating HSA Growth'}
            </h2>
            <p className="text-slate-300 text-lg mb-4">Analyzing {currentYears}-year portfolio performance...</p>
            
            <div className="flex items-center justify-center space-x-2 text-sm text-slate-400">
              <Activity className="w-4 h-4 animate-pulse" />
              <span>Processing complex financial models</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white">
      <button
        onClick={() => setShowPlans(true)}
        className="fixed top-4 right-4 z-30 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white text-sm font-semibold px-4 py-2 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02]"
      >
        My Plans
      </button>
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
      {/* Animated Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl animate-ping delay-2000"></div>
      </div>

      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="relative container mx-auto px-6 py-16">
          <div className="text-center mb-16">
            {/* Status Badge */}
            <div className="inline-flex items-center gap-2 bg-slate-800/40 backdrop-blur-sm border border-slate-700/50 rounded-full px-6 py-3 mb-8 shadow-lg">
              <Building2 className="w-5 h-5 text-blue-400" />
              <span className="text-white font-medium">
                {calculatorType === 'reit'
                  ? 'Advanced REIT Modeling'
                  : calculatorType === 'roth'
                  ? 'Roth IRA Growth Calculator'
                  : calculatorType === 'k401'
                  ? '401k Growth Calculator'
                  : 'Brokerage Growth Calculator'}
              </span>
              <div className="flex items-center ml-2">
                <Zap className="w-4 h-4 text-yellow-400 animate-pulse mr-1" />
                <span className="text-xs text-slate-300">{currentYears}-Year Analysis</span>
              </div>
            </div>
            
            {/* Main Title */}
            <div className="flex items-center justify-center gap-6 mb-8">
              <div className="relative">
                <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-3xl flex items-center justify-center transform rotate-12 shadow-2xl">
                  <Calculator className="w-10 h-10 text-white" />
                </div>
                <div className="absolute -top-2 -right-2 w-6 h-6 bg-green-400 rounded-full flex items-center justify-center">
                  <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                </div>
              </div>
              
              <div className="text-left">
                <h1 className="text-7xl md:text-8xl font-black leading-none">
                  <span className="bg-gradient-to-r from-blue-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent">
                    {calculatorType === 'reit'
                      ? 'REIT'
                      : calculatorType === 'roth'
                      ? 'Roth IRA'
                      : calculatorType === 'k401'
                      ? '401k'
                      : calculatorType === 'brokerage'
                      ? 'Brokerage'
                      : 'HSA'}
                  </span>
                  <br />
                  <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent">
                    Analyzer
                  </span>
                </h1>
              </div>
            </div>
            
            <div className="max-w-3xl mx-auto space-y-4">
              <p className="text-2xl text-slate-300 leading-relaxed">
                {calculatorType === 'reit'
                  ? 'Professional-grade modeling for Real Estate Investment Trust portfolios'
                  : calculatorType === 'roth'
                  ? 'Long-term projection of tax-free retirement savings'
                  : 'Retirement account growth with employer matching'}
              </p>
              
              <div className="flex flex-wrap justify-center gap-4 text-sm">
                {calculatorType === 'reit' && (
                  <>
                    <div className="flex items-center gap-2 bg-slate-800/30 rounded-full px-4 py-2">
                      <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                      <span className="text-slate-300">Cash-out Refinancing</span>
                    </div>
                    <div className="flex items-center gap-2 bg-slate-800/30 rounded-full px-4 py-2">
                      <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                      <span className="text-slate-300">1031 Exchanges</span>
                    </div>
                    <div className="flex items-center gap-2 bg-slate-800/30 rounded-full px-4 py-2">
                      <div className="w-2 h-2 bg-purple-400 rounded-full"></div>
                      <span className="text-slate-300">Rental Yield Analysis</span>
                    </div>
                  </>
                )}
                {calculatorType === 'roth' && (
                  <>
                    <div className="flex items-center gap-2 bg-slate-800/30 rounded-full px-4 py-2">
                      <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                      <span className="text-slate-300">Tax-Free Growth</span>
                    </div>
                    <div className="flex items-center gap-2 bg-slate-800/30 rounded-full px-4 py-2">
                      <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                      <span className="text-slate-300">Consistent Contributions</span>
                    </div>
                    <div className="flex items-center gap-2 bg-slate-800/30 rounded-full px-4 py-2">
                      <div className="w-2 h-2 bg-purple-400 rounded-full"></div>
                      <span className="text-slate-300">Compound Interest</span>
                    </div>
                  </>
                )}
                {calculatorType === 'k401' && (
                  <>
                    <div className="flex items-center gap-2 bg-slate-800/30 rounded-full px-4 py-2">
                      <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                      <span className="text-slate-300">Employer Matching</span>
                    </div>
                    <div className="flex items-center gap-2 bg-slate-800/30 rounded-full px-4 py-2">
                      <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                      <span className="text-slate-300">Salary Growth</span>
                    </div>
                    <div className="flex items-center gap-2 bg-slate-800/30 rounded-full px-4 py-2">
                      <div className="w-2 h-2 bg-purple-400 rounded-full"></div>
                      <span className="text-slate-300">Compounding Returns</span>
                    </div>
                  </>
                )}
                {calculatorType === 'brokerage' && (
                  <>
                    <div className="flex items-center gap-2 bg-slate-800/30 rounded-full px-4 py-2">
                      <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                      <span className="text-slate-300">Tax-Efficient Investing</span>
                    </div>
                    <div className="flex items-center gap-2 bg-slate-800/30 rounded-full px-4 py-2">
                      <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                      <span className="text-slate-300">Capital Gains Management</span>
                    </div>
                    <div className="flex items-center gap-2 bg-slate-800/30 rounded-full px-4 py-2">
                      <div className="w-2 h-2 bg-purple-400 rounded-full"></div>
                      <span className="text-slate-300">Dividend Reinvestment</span>
                    </div>
                  </>
                )}
                {calculatorType === 'hsa' && (
                  <>
                    <div className="flex items-center gap-2 bg-slate-800/30 rounded-full px-4 py-2">
                      <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                      <span className="text-slate-300">Tax-Free Savings</span>
                    </div>
                    <div className="flex items-center gap-2 bg-slate-800/30 rounded-full px-4 py-2">
                      <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                      <span className="text-slate-300">Medical Withdrawals</span>
                    </div>
                    <div className="flex items-center gap-2 bg-slate-800/30 rounded-full px-4 py-2">
                      <div className="w-2 h-2 bg-purple-400 rounded-full"></div>
                      <span className="text-slate-300">Investment Growth</span>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Main Calculator Section */}
          <div className="max-w-6xl mx-auto mb-12">
            <div className="flex justify-center mb-6 space-x-4">
              <button
                onClick={() => setCalculatorType('reit')}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                  calculatorType === 'reit'
                    ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg hover:shadow-xl transform hover:scale-105'
                    : 'bg-slate-700/40 border border-slate-600 text-slate-300 hover:bg-slate-700/60'
                }`}
              >
                REIT
              </button>
              <button
                onClick={() => setCalculatorType('roth')}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                  calculatorType === 'roth'
                    ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg hover:shadow-xl transform hover:scale-105'
                    : 'bg-slate-700/40 border border-slate-600 text-slate-300 hover:bg-slate-700/60'
                }`}
              >
                Roth IRA
              </button>
            <button
              onClick={() => setCalculatorType('k401')}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                calculatorType === 'k401'
                  ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg hover:shadow-xl transform hover:scale-105'
                  : 'bg-slate-700/40 border border-slate-600 text-slate-300 hover:bg-slate-700/60'
              }`}
            >
              401k
            </button>
            <button
              onClick={() => setCalculatorType('brokerage')}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                calculatorType === 'brokerage'
                  ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg hover:shadow-xl transform hover:scale-105'
                  : 'bg-slate-700/40 border border-slate-600 text-slate-300 hover:bg-slate-700/60'
              }`}
            >
              Brokerage
            </button>
            <button
              onClick={() => setCalculatorType('hsa')}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                calculatorType === 'hsa'
                  ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg hover:shadow-xl transform hover:scale-105'
                  : 'bg-slate-700/40 border border-slate-600 text-slate-300 hover:bg-slate-700/60'
              }`}
            >
              HSA
            </button>
          </div>
            <div className="bg-slate-800/40 backdrop-blur-sm border border-slate-700/50 rounded-3xl p-8 shadow-2xl">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-blue-600 rounded-2xl flex items-center justify-center">
                  <Calculator className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-white">Investment Calculator</h2>
                  <p className="text-slate-400">
                    {calculatorType === 'reit'
                      ? 'Configure your REIT portfolio parameters'
                      : calculatorType === 'roth'
                      ? 'Configure your Roth IRA inputs'
                      : calculatorType === 'k401'
                      ? 'Configure your 401k assumptions'
                      : calculatorType === 'brokerage'
                      ? 'Configure your brokerage account'
                      : 'Configure your HSA inputs'}
                  </p>
                </div>
              </div>
              {calculatorType === 'reit' ? (
                <CalculatorForm onSubmit={handleCalculate} initialData={reitFormData} />
              ) : calculatorType === 'roth' ? (
                <RothIRAForm onSubmit={handleCalculate} initialData={rothFormData} />
              ) : calculatorType === 'k401' ? (
                <K401Form onSubmit={handleCalculate} initialData={k401FormData} />
              ) : calculatorType === 'brokerage' ? (
                <BrokerageForm onSubmit={handleCalculate} initialData={brokerageFormData} />
              ) : (
                <HSAForm onSubmit={handleCalculate} initialData={hsaFormData} />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Results Section */}
      {results && (
        <div ref={resultsRef} className="relative container mx-auto px-6 pb-20">
            {/* Summary Cards */}
            <div className="mb-12">
              <SummaryCards
                results={results}
                calculatorType={calculatorType}
              />
              <div className="mt-4 flex justify-end space-x-3">
                <button
                  onClick={() => {
                    const data =
                      calculatorType === 'reit'
                        ? reitFormData
                        : calculatorType === 'roth'
                        ? rothFormData
                        : calculatorType === 'k401'
                        ? k401FormData
                        : calculatorType === 'brokerage'
                        ? brokerageFormData
                        : hsaFormData;
                    const link = buildShareLink(calculatorType, data);
                    navigator.clipboard.writeText(link);
                    setShareCopied(true);
                    setTimeout(() => setShareCopied(false), 2000);
                  }}
                  className="flex items-center gap-2 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white text-sm font-medium px-4 py-2 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02]"
                >
                  <Share2 className="w-4 h-4" />
                  <span>Share Scenario</span>
                </button>
                <button
                  onClick={handleSavePlan}
                  className="flex items-center gap-2 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white text-sm font-medium px-4 py-2 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02]"
                >
                  Save Plan
                </button>
                <button
                  onClick={handleDownloadPDF}
                  className="flex items-center gap-2 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white text-sm font-medium px-4 py-2 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02]"
                >
                  Download Plan
                </button>
                {shareCopied && (
                  <span className="text-sm text-green-400">Link copied!</span>
                )}
              </div>
            </div>

            {results.portfolioMetrics.monteCarlo && (
              <div className="mb-12 bg-slate-800/40 backdrop-blur-sm border border-slate-700/50 rounded-3xl shadow-2xl overflow-hidden hover:border-pink-500/30 transition-all duration-300">
                <button
                  onClick={() => setShowMonteCarlo(!showMonteCarlo)}
                  className="w-full flex items-center justify-between p-8 text-left hover:bg-slate-700/20 transition-colors duration-200"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-pink-500 to-rose-600 rounded-2xl flex items-center justify-center">
                      <ArrowUpRight className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-semibold text-white">Monte Carlo Risk Analysis</h2>
                      <p className="text-slate-400">Simulated scenarios for a realistic range of outcomes</p>
                    </div>
                  </div>
                  <div className={`transition-transform duration-300 ${showMonteCarlo ? 'rotate-180' : ''}`}>
                    <ChevronDown className="w-6 h-6 text-slate-400" />
                  </div>
                </button>
                {showMonteCarlo && (
                  <div className="border-t border-slate-700/50 bg-slate-900/20">
                    <div className="p-8 animate-in slide-in-from-top duration-500">
                      <MonteCarloCard
                        data={results.portfolioMetrics.monteCarlo}
                        initialInvestment={results.initialInvestment}
                        target={(() => {
                          if (calculatorType === 'reit') return reitFormData.target;
                          if (calculatorType === 'roth') return rothFormData.target;
                          if (calculatorType === 'k401') return k401FormData.target;
                          if (calculatorType === 'brokerage') return brokerageFormData.target;
                          return hsaFormData.target;
                        })()}
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

          {/* Expandable Sections */}
          <div className="space-y-6">
            {/* Portfolio Performance */}
            <div className="bg-slate-800/40 backdrop-blur-sm border border-slate-700/50 rounded-3xl shadow-2xl overflow-hidden hover:border-blue-500/30 transition-all duration-300">
              <button
                onClick={() => setExpandedSection(expandedSection === 'portfolio' ? null : 'portfolio')}
                className="w-full flex items-center justify-between p-8 text-left hover:bg-slate-700/20 transition-colors duration-200"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-2xl flex items-center justify-center">
                    <ChartBar className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-semibold text-white">Portfolio Performance</h2>
                    <p className="text-slate-400">Interactive visualizations and trend analysis</p>
                  </div>
                </div>
                <div className={`transition-transform duration-300 ${expandedSection === 'portfolio' ? 'rotate-180' : ''}`}>
                  <ChevronDown className="w-6 h-6 text-slate-400" />
                </div>
              </button>
              
              {expandedSection === 'portfolio' && (
                <div className="border-t border-slate-700/50 bg-slate-900/20">
                  <div className="p-8 animate-in slide-in-from-top duration-500">
                    <PortfolioChart data={results.portfolioMetrics} calculatorType={calculatorType} />
                  </div>
                </div>
              )}
            </div>

            {/* Detailed Analysis */}
            <div className="bg-slate-800/40 backdrop-blur-sm border border-slate-700/50 rounded-3xl shadow-2xl overflow-hidden hover:border-green-500/30 transition-all duration-300">
              <button
                onClick={() => setExpandedSection(expandedSection === 'analysis' ? null : 'analysis')}
                className="w-full flex items-center justify-between p-8 text-left hover:bg-slate-700/20 transition-colors duration-200"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl flex items-center justify-center">
                    <TrendingUp className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-semibold text-white">Detailed Analysis</h2>
                    <p className="text-slate-400">Year-by-year breakdown and financial metrics</p>
                  </div>
                </div>
                <div className={`transition-transform duration-300 ${expandedSection === 'analysis' ? 'rotate-180' : ''}`}>
                  <ChevronDown className="w-6 h-6 text-slate-400" />
                </div>
              </button>
              
              {expandedSection === 'analysis' && (
                <div className="border-t border-slate-700/50 bg-slate-900/20">
                  <div className="p-8 animate-in slide-in-from-top duration-500">
                    <ResultsTable results={results.detailedAnalysis} calculatorType={calculatorType} />
                  </div>
                </div>
              )}
            </div>

            {/* Methodology */}
            <div className="bg-slate-800/40 backdrop-blur-sm border border-slate-700/50 rounded-3xl shadow-2xl overflow-hidden hover:border-purple-500/30 transition-all duration-300">
              <button
                onClick={() => setExpandedSection(expandedSection === 'methodology' ? null : 'methodology')}
                className="w-full flex items-center justify-between p-8 text-left hover:bg-slate-700/20 transition-colors duration-200"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-600 rounded-2xl flex items-center justify-center">
                    <Info className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-semibold text-white">Methodology</h2>
                    <p className="text-slate-400">Understanding our advanced calculation approach</p>
                  </div>
                </div>
                <div className={`transition-transform duration-300 ${expandedSection === 'methodology' ? 'rotate-180' : ''}`}>
                  <ChevronDown className="w-6 h-6 text-slate-400" />
                </div>
              </button>
              
              {expandedSection === 'methodology' && (
                <div className="border-t border-slate-700/50 bg-slate-900/20">
                  <div className="p-8 animate-in slide-in-from-top duration-500">
                    <div className="prose prose-invert max-w-none">
                      <h3 className="text-xl font-semibold text-white mb-6 flex items-center gap-3">
                        <div className="w-8 h-8 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-lg flex items-center justify-center">
                          <Activity className="w-4 h-4 text-white" />
                        </div>
                        Advanced Analysis Methodology
                      </h3>
                      
                      <p className="text-slate-300 mb-6 text-lg leading-relaxed">
                        Our modeling framework incorporates sophisticated financial techniques
                        to evaluate a wide range of investment strategies across multiple dimensions and risk factors.
                      </p>
                      
                      <div className="grid md:grid-cols-2 gap-6">
                        <div className="bg-slate-800/30 rounded-2xl p-6 border border-slate-700/30">
                          <h4 className="text-lg font-semibold text-blue-400 mb-4">Core Analysis Components</h4>
                          <ul className="space-y-3 text-slate-300">
                            {methodology[calculatorType].core.map((text, idx) => (
                              <li key={idx} className="flex items-start gap-3">
                                <div className={`w-2 h-2 ${coreColors[idx]} rounded-full mt-2 flex-shrink-0`}></div>
                                <span>{text}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="bg-slate-800/30 rounded-2xl p-6 border border-slate-700/30">
                          <h4 className="text-lg font-semibold text-green-400 mb-4">Advanced Features</h4>
                          <ul className="space-y-3 text-slate-300">
                            {methodology[calculatorType].advanced.map((text, idx) => (
                              <li key={idx} className="flex items-start gap-3">
                                <div className={`w-2 h-2 ${advancedColors[idx]} rounded-full mt-2 flex-shrink-0`}></div>
                                <span>{text}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {comparePlans && (
        <div ref={comparisonRef} className="container mx-auto px-6 mb-12">
          <h3 className="text-xl font-semibold mb-4 text-white">Comparison</h3>
          {(() => {
            const labels = comparePlans[0].result.results.map((r: any) => `Year ${r.year}`);
            const interestA = comparePlans[0].result.results.map((r: any, idx: number, arr: any[]) =>
              idx === 0 ? r.netEquity : r.netEquity - arr[idx - 1].netEquity
            );
            const interestB = comparePlans[1].result.results.map((r: any, idx: number, arr: any[]) =>
              idx === 0 ? r.netEquity : r.netEquity - arr[idx - 1].netEquity
            );
            return (
              <>
                <div className="grid md:grid-cols-2 gap-8">
                  <ComparisonChart
                    labels={labels}
                    datasets={[
                      {
                        label: comparePlans[0].plan.name,
                        data: comparePlans[0].result.results.map((r: any) => r.netEquity),
                        borderColor: 'rgba(99,102,241,1)'
                      },
                      {
                        label: comparePlans[1].plan.name,
                        data: comparePlans[1].result.results.map((r: any) => r.netEquity),
                        borderColor: 'rgba(236,72,153,1)'
                      }
                    ]}
                  />
                  <AnnualGrowthChart
                    labels={labels}
                    datasets={[
                      {
                        label: comparePlans[0].plan.name,
                        data: interestA,
                        backgroundColor: 'rgba(99,102,241,0.6)'
                      },
                      {
                        label: comparePlans[1].plan.name,
                        data: interestB,
                        backgroundColor: 'rgba(236,72,153,0.6)'
                      }
                    ]}
                  />
                </div>
                <KeyInsights plans={comparePlans} />
              </>
            );
          })()}
          <div className="mt-4 grid grid-cols-2 gap-4 text-sm text-slate-200">
            <div className="bg-slate-800/40 p-4 rounded-xl space-y-1">
              <div className="font-semibold mb-2">{comparePlans[0].plan.name}</div>
              <div className="text-slate-400 text-xs">Final Value</div>
              <div className="text-2xl font-bold text-white">${Math.round(comparePlans[0].result.summary.netEquity).toLocaleString()}</div>
              <div className="text-slate-400 text-xs">Total Contributions</div>
              <div className="font-semibold text-white">${Math.round(comparePlans[0].result.summary.cashExtracted).toLocaleString()}</div>
              <div className="text-slate-400 text-xs">Total Interest</div>
              <div className="font-semibold text-white">${Math.round(comparePlans[0].result.summary.netEquity - comparePlans[0].result.summary.cashExtracted).toLocaleString()}</div>
            </div>
            <div className="bg-slate-800/40 p-4 rounded-xl space-y-1">
              <div className="font-semibold mb-2">{comparePlans[1].plan.name}</div>
              <div className="text-slate-400 text-xs">Final Value</div>
              <div className="text-2xl font-bold text-white">${Math.round(comparePlans[1].result.summary.netEquity).toLocaleString()}</div>
              <div className="text-slate-400 text-xs">Total Contributions</div>
              <div className="font-semibold text-white">${Math.round(comparePlans[1].result.summary.cashExtracted).toLocaleString()}</div>
              <div className="text-slate-400 text-xs">Total Interest</div>
              <div className="font-semibold text-white">${Math.round(comparePlans[1].result.summary.netEquity - comparePlans[1].result.summary.cashExtracted).toLocaleString()}</div>
            </div>
          </div>
        </div>
      )}

      {aggregateResult && (
        <div ref={comparisonRef} className="container mx-auto px-6 mb-12">
          <h3 className="text-xl font-semibold mb-4 text-white">Combined Plans</h3>
          <SummaryCards results={aggregateResult.summary} calculatorType="brokerage" />
          <AggregateSummary results={aggregateResult.results} />
          <div className="mt-4 flex gap-2">
            <button
              onClick={() => {
                if (aggregatedPlans) {
                  const link = buildAggregateShareLink(aggregatedPlans);
                  navigator.clipboard.writeText(link);
                  setShareCopied(true);
                  setTimeout(() => setShareCopied(false), 2000);
                }
              }}
              className="flex items-center gap-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white px-4 py-2 rounded-full shadow"
            >
              <Share2 className="w-4 h-4" />
              <span>Share Plan</span>
            </button>
            <button
              onClick={handleDownloadAggregatePDF}
              className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-4 py-2 rounded-full shadow"
            >
              Download Plan
            </button>
            <button
              onClick={() => { setAggregateResult(null); setAggregatedPlans(null); }}
              className="bg-gradient-to-r from-red-500 to-pink-600 text-white px-4 py-2 rounded-full shadow"
            >
              Close
            </button>
            {shareCopied && <span className="text-sm text-green-400">Link copied!</span>}
          </div>
        </div>
      )}

      {/* Enhanced Footer */}
      <footer className="relative border-t border-slate-700/50 bg-slate-900/40 backdrop-blur-sm mt-20">
        <div className="container mx-auto px-6 py-12">
          <div className="text-center">
            <div className="flex items-center justify-center gap-4 mb-6">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center transform rotate-12 shadow-lg">
                <Building2 className="w-6 h-6 text-white" />
              </div>
              <div className="text-left">
                <span className="text-white font-bold text-2xl">Investment Analyzer</span>
                <div className="text-slate-400 text-sm">Professional Edition</div>
              </div>
            </div>
            
            <p className="text-slate-300 text-lg mb-4">
              Advanced investment modeling and analysis platform
            </p>
            
            <div className="flex justify-center space-x-6 text-sm text-slate-400">
              <span>© 2025 Investment Analyzer</span>
              <span>•</span>
              <span>Professional Financial Modeling</span>
              <span>•</span>
              <span>Enterprise Grade Analytics</span>
            </div>
            <div className="mt-4 flex justify-center space-x-6 text-sm text-slate-400">
              <button
                onClick={() => setShowPrivacyModal(true)}
                className="hover:underline"
              >
                Privacy Policy
              </button>
              <span>•</span>
              <a
                className="hover:underline"
                href="mailto:multi-fund-model@mmostagirbhuiyan.com"
              >
                Contact Us
              </a>
            </div>
          </div>
        </div>
      </footer>
      {showReport && (
        <div
          style={{ position: 'absolute', left: '-10000px', top: 0 }}
          aria-hidden="true"
        >
          <PrintReport ref={reportRef} results={results} tableData={results.detailedAnalysis} />
        </div>
      )}
      {showAggregateReport && aggregateResult && (
        <div
          style={{ position: 'absolute', left: '-10000px', top: 0 }}
          aria-hidden="true"
        >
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
      {showSaveNudge && !showComparePrompt && (
        <Toast
          message="Happy with this projection? Save it to compare against other ideas."
          actions={[{ label: 'Save Plan', onClick: handleSavePlan, primary: true }]}
          onClose={() => setShowSaveNudge(false)}
        />
      )}
      {showComparePrompt && lastSavedPlan && (
        <Toast
          message={`This new scenario looks different from your saved \"${lastSavedPlan.name}\".`}
          actions={[
            { label: 'Compare Side-by-Side', onClick: () => {
                const current: Plan = { name: 'Current Scenario', calculatorType, formData: lastCalculatedData };
                comparePlanResults(current, lastSavedPlan);
                setShowComparePrompt(false);
              }, primary: true },
            { label: 'Save as New Plan', onClick: () => { handleSavePlan(); setShowComparePrompt(false); } }
          ]}
        onClose={() => setShowComparePrompt(false)}
      />
      )}
      <PlanNameModal
        open={showNameModal}
        onSave={savePlanWithName}
        onClose={() => setShowNameModal(false)}
      />
      <PrivacyModal
        open={showPrivacyModal}
        onClose={() => setShowPrivacyModal(false)}
      />
    </div>
  );
}
export default App;
