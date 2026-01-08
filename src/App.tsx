import React, { useState, useRef, useEffect } from 'react';
import PrintReport from './components/PrintReport';
import { Building2, Calculator, ChartBar, TrendingUp, ChevronDown, ChevronUp, Info, Zap, Activity, Share2, ArrowUpRight, Sparkles } from 'lucide-react';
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
          totalInvested,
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
          totalInvested,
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
          totalInvested,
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
          totalInvested,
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
    } catch (error) {
      console.error('Error generating PDF report:', error);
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
    } catch (error) {
      console.error('Error generating aggregate PDF:', error);
    } finally {
      setShowAggregateReport(false);
    }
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
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center relative overflow-hidden">
        {/* Subtle background glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-indigo-500/10 rounded-full blur-[100px] animate-pulse"></div>

        <div className="relative bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-3xl p-12 text-center shadow-2xl max-w-md w-full mx-4">
          <div className="relative w-16 h-16 mx-auto mb-8">
            <div className="absolute inset-0 border-t-2 border-indigo-500 rounded-full animate-spin"></div>
            <div className="absolute inset-2 border-r-2 border-blue-400 rounded-full animate-spin animation-delay-200"></div>
            <div className="absolute inset-4 border-b-2 border-violet-400 rounded-full animate-spin animation-delay-500"></div>
          </div>

          <h2 className="text-2xl font-semibold text-white mb-3">
            Calculating Projection
          </h2>
          <p className="text-slate-400 text-sm mb-6">Processing {currentYears} years of compound growth...</p>

          <div className="flex items-center justify-center gap-2 text-xs text-slate-500 uppercase tracking-widest font-medium">
            <Activity className="w-3 h-3 text-indigo-400" />
            Running Financial Models
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 selection:bg-indigo-500/30 selection:text-indigo-200 font-sans overflow-x-hidden">
      <button
        onClick={() => setShowPlans(true)}
        className="fixed top-6 right-6 z-30 bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 text-sm font-medium px-5 py-2.5 rounded-full backdrop-blur-md transition-all duration-300 hover:scale-[1.02] flex items-center gap-2 group"
      >
        <Sparkles className="w-4 h-4 text-indigo-400 group-hover:text-indigo-300 transition-colors" />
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

      {/* Refined Background - Sophisticated, not 'rainbow' */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-[800px] h-[600px] bg-indigo-600/5 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-blue-600/5 rounded-full blur-[100px]"></div>
      </div>

      {/* Header / Hero */}
      <div className="relative pt-24 pb-12">
        <div className="container mx-auto px-6 max-w-6xl">
          <div className="text-center mb-16 space-y-6">
            <div className="inline-flex items-center gap-2 bg-white/5 border border-white/10 rounded-full px-4 py-1.5 shadow-sm mb-4">
              <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></span>
              <span className="text-xs font-medium text-slate-300 tracking-wide uppercase">Private Wealth Tools</span>
            </div>

            <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight text-white mb-6">
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-200 to-slate-400 pb-2">
                {calculatorType === 'reit' ? 'REIT Portfolio' : calculatorType === 'roth' ? 'Roth IRA' : calculatorType === 'k401' ? '401(k) Plan' : calculatorType === 'brokerage' ? 'Brokerage Account' : 'HSA Growth'}
              </span>
              <span className="text-2xl md:text-3xl font-light text-slate-400 block mt-2">
                Financial Projection Engine
              </span>
            </h1>

            <p className="max-w-2xl mx-auto text-lg text-slate-400 leading-relaxed font-light">
              {calculatorType === 'reit'
                ? 'Advanced modeling for Real Estate Investment Trust portfolios with cash-out refinancing analysis.'
                : calculatorType === 'roth'
                  ? 'Project tax-free retirement growth with contribution tracking and compound interest analysis.'
                  : calculatorType === 'k401'
                    ? 'Model employer matching, salary growth curves, and long-term retirement outcomes.'
                    : 'Sophisticated analysis for taxable investment accounts including tax drag and capital gains.'}
            </p>
          </div>

          {/* Calculator Interface */}
          <div className="bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-3xl p-1 shadow-2xl mb-24">
            {/* Tabs */}
            <div className="bg-slate-950/50 rounded-[22px] p-2 flex justify-center gap-2 mb-8 mx-1 mt-1 overflow-x-auto">
              {(['reit', 'roth', 'k401', 'brokerage', 'hsa'] as const).map((type) => (
                <button
                  key={type}
                  onClick={() => setCalculatorType(type)}
                  className={`
                     px-6 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 whitespace-nowrap
                     ${calculatorType === type
                      ? 'bg-slate-800 text-white shadow-lg shadow-black/20 ring-1 ring-white/10'
                      : 'text-slate-400 hover:text-white hover:bg-white/5'}
                   `}
                >
                  {type === 'reit' ? 'REIT' : type === 'roth' ? 'Roth IRA' : type === 'k401' ? '401(k)' : type === 'brokerage' ? 'Brokerage' : 'HSA'}
                </button>
              ))}
            </div>

            <div className="px-8 pb-10">
              {calculatorType === 'reit' ? <CalculatorForm onSubmit={handleCalculate} initialData={reitFormData} /> :
                calculatorType === 'roth' ? <RothIRAForm onSubmit={handleCalculate} initialData={rothFormData} /> :
                  calculatorType === 'k401' ? <K401Form onSubmit={handleCalculate} initialData={k401FormData} /> :
                    calculatorType === 'brokerage' ? <BrokerageForm onSubmit={handleCalculate} initialData={brokerageFormData} /> :
                      <HSAForm onSubmit={handleCalculate} initialData={hsaFormData} />}
            </div>
          </div>
        </div>
      </div>

      {/* Results Section */}
      {results && (
        <div ref={resultsRef} className="relative container mx-auto px-4 md:px-6 pb-12 max-w-7xl">
          {/* Action Bar */}
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 gap-4">
            <h3 className="text-2xl font-semibold text-white flex items-center gap-3">
              <div className="w-1 h-8 bg-indigo-500 rounded-full"></div>
              Projection Results
            </h3>
            <div className="flex flex-wrap gap-3 w-full md:w-auto">
              <button
                onClick={() => {
                  const data = calculatorType === 'reit' ? reitFormData : calculatorType === 'roth' ? rothFormData : calculatorType === 'k401' ? k401FormData : calculatorType === 'brokerage' ? brokerageFormData : hsaFormData;
                  const link = buildShareLink(calculatorType, data);
                  navigator.clipboard.writeText(link);
                  setShareCopied(true);
                  setTimeout(() => setShareCopied(false), 2000);
                }}
                className="p-2.5 rounded-full bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 transition"
              >
                <Share2 className="w-5 h-5" />
              </button>
              <button onClick={handleSavePlan} className="flex-1 md:flex-none px-5 py-2.5 rounded-full bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 text-sm font-medium transition">
                Save
              </button>
              <button onClick={handleDownloadPDF} className="flex-1 md:flex-none px-5 py-2.5 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium shadow-lg shadow-indigo-900/20 transition">
                Download Report
              </button>
            </div>
          </div>

          {/* High Level Metrics */}
          <div className="mb-12">
            <SummaryCards results={results} calculatorType={calculatorType} />
          </div>

          {/* Main Visuals Grid */}
          <div className="grid lg:grid-cols-3 gap-8 mb-12">
            {/* Left Column: Monte Carlo & Methodology */}
            <div className="space-y-8 lg:col-span-1">
              {results.portfolioMetrics.monteCarlo && (
                <div className="bg-slate-900/50 backdrop-blur-md border border-white/10 rounded-3xl p-4 md:p-6 shadow-xl min-w-0 overflow-hidden">
                  <div className="flex items-center justify-between mb-6">
                    <h4 className="text-lg font-semibold text-white">Risk Analysis</h4>
                    <span className="text-xs font-medium px-2 py-1 bg-indigo-500/20 text-indigo-300 rounded">Monte Carlo</span>
                  </div>
                  <MonteCarloCard
                    data={results.portfolioMetrics.monteCarlo}
                    initialInvestment={results.initialInvestment}
                    totalInvested={results.totalInvested}
                    target={results.goalProbability !== undefined ?
                      (calculatorType === 'reit' ? reitFormData.target :
                        calculatorType === 'roth' ? rothFormData.target :
                          calculatorType === 'k401' ? k401FormData.target :
                            calculatorType === 'brokerage' ? brokerageFormData.target :
                              hsaFormData.target)
                      : undefined}
                  />
                </div>
              )}

              <div className="bg-slate-900/50 backdrop-blur-md border border-white/10 rounded-3xl p-4 md:p-6 shadow-xl min-w-0">
                <h4 className="text-lg font-semibold text-white mb-6">Methodology</h4>
                <p className="text-sm text-slate-400 mb-6 leading-relaxed">
                  Our institutional-grade model processes {methodology[calculatorType].core.length + methodology[calculatorType].advanced.length} distinct financial vectors.
                </p>
                <div className="space-y-6">
                  <div>
                    <div className="text-xs font-semibold text-indigo-400 uppercase tracking-wider mb-3">Core Drivers</div>
                    <ul className="space-y-3">
                      {methodology[calculatorType].core.slice(0, 2).map((m, i) => (
                        <li key={i} className="flex items-start gap-3 text-sm text-slate-300 group">
                          <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-2 shrink-0 group-hover:scale-125 transition-transform"></span>
                          <span className="leading-relaxed">{m}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-3">Advanced Alpha</div>
                    <ul className="space-y-3">
                      {methodology[calculatorType].advanced.slice(0, 2).map((m, i) => (
                        <li key={i} className="flex items-start gap-3 text-sm text-slate-300 group">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-2 shrink-0 group-hover:scale-125 transition-transform"></span>
                          <span className="leading-relaxed">{m}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Charts & Data */}
            <div className="lg:col-span-2 space-y-8 min-w-0">
              <div className="bg-slate-900/50 backdrop-blur-md border border-white/10 rounded-3xl p-4 md:p-8 shadow-xl min-w-0">
                <div className="flex flex-wrap items-center justify-between mb-6 gap-4">
                  <h2 className="text-xl font-semibold text-white">Portfolio Trajectory</h2>
                  <div className="flex gap-2">
                    <span className="flex items-center gap-1.5 text-xs text-slate-400">
                      <div className="w-2 h-2 rounded-full bg-indigo-500"></div> Growth
                    </span>
                    <span className="flex items-center gap-1.5 text-xs text-slate-400">
                      <div className="w-2 h-2 rounded-full bg-emerald-500"></div> Contribution
                    </span>
                  </div>
                </div>
                <div className="w-full relative">
                  <PortfolioChart data={results.portfolioMetrics} calculatorType={calculatorType} />
                </div>
              </div>

              <ResultsTable results={results.detailedAnalysis} calculatorType={calculatorType} />
            </div>
          </div>
        </div>
      )}

      {comparePlans && (
        <div ref={comparisonRef} className="container mx-auto px-6 mb-12 max-w-7xl">
          <div className="bg-slate-900/50 backdrop-blur-md border border-white/10 rounded-3xl p-8">
            <h3 className="text-2xl font-semibold mb-8 text-white">Scenario Comparison</h3>
            {(() => {
              const labels = comparePlans[0].result.results.map((r: any) => `Year ${r.year}`);
              const interestA = comparePlans[0].result.results.map((r: any, idx: number, arr: any[]) =>
                idx === 0 ? r.netEquity : r.netEquity - arr[idx - 1].netEquity
              );
              const interestB = comparePlans[1].result.results.map((r: any, idx: number, arr: any[]) =>
                idx === 0 ? r.netEquity : r.netEquity - arr[idx - 1].netEquity
              );
              return (
                <div className="grid lg:grid-cols-2 gap-12">
                  <div className="space-y-12">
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
                  <div>
                    <KeyInsights plans={comparePlans} />
                    <div className="mt-8 grid grid-cols-2 gap-6">
                      {[0, 1].map(i => (
                        <div key={i} className="bg-slate-800/50 p-6 rounded-2xl border border-white/5 space-y-4">
                          <div className="font-semibold text-lg text-white border-b border-white/10 pb-2">{comparePlans[i].plan.name}</div>
                          <div>
                            <div className="text-slate-400 text-xs uppercase tracking-wider mb-1">Final Value</div>
                            <div className="text-3xl font-bold text-white tracking-tight">${Math.round(comparePlans[i].result.summary.netEquity).toLocaleString()}</div>
                          </div>
                          <div>
                            <div className="text-slate-400 text-xs uppercase tracking-wider mb-1">Total Logic</div>
                            <div className="text-lg font-medium text-slate-300">
                              ${Math.round(comparePlans[i].result.summary.netEquity - comparePlans[i].result.summary.cashExtracted).toLocaleString()}
                              <span className="text-xs text-slate-500 ml-2">Growth</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {aggregateResult && (
        <div ref={comparisonRef} className="container mx-auto px-6 mb-12 max-w-7xl">
          <div className="bg-slate-900/50 backdrop-blur-md border border-white/10 rounded-3xl p-8">
            <h3 className="text-2xl font-semibold mb-8 text-white">Unified Portfolio Strategy</h3>
            <SummaryCards results={aggregateResult.summary} calculatorType="brokerage" />
            <div className="mt-8">
              <AggregateSummary results={aggregateResult.results} />
            </div>
          </div>
          <div className="mt-6 flex justify-center gap-3">
            <button
              onClick={() => { setAggregateResult(null); setAggregatedPlans(null); }}
              className="bg-slate-800 text-white px-6 py-2.5 rounded-full hover:bg-slate-700 transition font-medium"
            >
              Close View
            </button>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-white/5 bg-slate-950 mt-20">
        <div className="container mx-auto px-6 py-12">
          <div className="flex flex-col items-center">
            <div className="flex items-center gap-3 mb-6 opacity-75">
              <div className="w-8 h-8 bg-indigo-500/20 text-indigo-400 rounded-lg flex items-center justify-center">
                <Building2 className="w-4 h-4" />
              </div>
              <span className="text-white font-semibold text-lg">Investment Analyzer</span>
            </div>

            <div className="flex space-x-8 text-sm text-slate-500">
              <button onClick={() => setShowPrivacyModal(true)} className="hover:text-white transition">Privacy</button>
              <span>•</span>
              <a href="mailto:contact@example.com" className="hover:text-white transition">Contact</a>
            </div>

            <p className="mt-6 text-xs text-slate-600">
              © 2025 Multi-Fund Model. All calculations are estimates.
            </p>
          </div>
        </div>
      </footer>

      {showReport && (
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

      {showSaveNudge && !showComparePrompt && (
        <Toast
          message="Projections ready. Save this scenario to compare later."
          actions={[{ label: 'Save', onClick: handleSavePlan, primary: true }]}
          onClose={() => setShowSaveNudge(false)}
        />
      )}

      {showComparePrompt && lastSavedPlan && (
        <Toast
          message={`Significant variance from "${lastSavedPlan.name}".`}
          actions={[
            {
              label: 'Compare', onClick: () => {
                const current: Plan = { name: 'Current Scenario', calculatorType, formData: lastCalculatedData };
                comparePlanResults(current, lastSavedPlan);
                setShowComparePrompt(false);
              }, primary: true
            },
            { label: 'Save New', onClick: () => { handleSavePlan(); setShowComparePrompt(false); } }
          ]}
          onClose={() => setShowComparePrompt(false)}
        />
      )}

      <PlanNameModal open={showNameModal} onSave={savePlanWithName} onClose={() => setShowNameModal(false)} />
      <PrivacyModal open={showPrivacyModal} onClose={() => setShowPrivacyModal(false)} />
    </div>
  );
}

export default App;
