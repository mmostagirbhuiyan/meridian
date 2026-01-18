import React, { useState, useRef, useEffect } from 'react';
import PrintReport from './components/PrintReport';
import { Building2, TrendingUp, Share2, Activity, Layers, Download, Bookmark, BarChart3, Shield, Target, Zap, Flame, GitBranch } from 'lucide-react';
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
import FIREDashboard from './components/FIREDashboard';
import RiskDashboard from './components/RiskDashboard';
import ScenarioAnalysis from './components/ScenarioAnalysis';
import GoalTracker from './components/GoalTracker';
import { calculateREIT } from './logic/reitCalculator';
import { calculateRothIRA } from './logic/rothCalculator';
import { calculate401k } from './logic/k401Calculator';
import { calculateBrokerage } from './logic/brokerageCalculator';
import { calculateHSA } from './logic/hsaCalculator';
import { buildShareLink, buildAggregateShareLink, parseQuery } from './utils/shareLink';
import { runMonteCarlo } from './utils/monteCarlo';
import { riskVolatility, RiskLevel } from './utils/riskProfiles';
import { aggregatePlanResults } from './utils/aggregatePlans';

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
  const [results, setResults] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showMonteCarlo, setShowMonteCarlo] = useState(true);
  const [shareCopied, setShareCopied] = useState(false);
  const [analysisTab, setAnalysisTab] = useState<'fire' | 'risk' | 'scenarios' | 'goals'>('fire');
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

  const CurrentIcon = calculatorMeta[calculatorType].icon;

  // Loading State
  if (isLoading) {
    return (
      <div className="min-h-screen bg-[var(--bg-base)] flex items-center justify-center relative overflow-hidden">
        {/* Ambient glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-[var(--accent-primary)] opacity-[0.03] blur-[120px]"></div>

        <div className="relative glass-panel-elevated rounded-[28px] p-16 text-center max-w-lg w-full mx-6">
          {/* Spinner */}
          <div className="relative w-20 h-20 mx-auto mb-10">
            <div className="absolute inset-0 rounded-full border-2 border-[var(--border-subtle)]"></div>
            <div className="absolute inset-0 rounded-full border-t-2 border-[var(--accent-primary)] animate-spin"></div>
            <div className="absolute inset-3 rounded-full border-r-2 border-[var(--accent-primary)] opacity-60 animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1.5s' }}></div>
          </div>

          <h2 className="text-2xl font-semibold text-[var(--ink-primary)] mb-3 tracking-tight">
            Computing Projection
          </h2>
          <p className="text-[var(--ink-tertiary)] text-sm mb-8">
            Running {currentYears}-year financial model...
          </p>

          <div className="flex items-center justify-center gap-2">
            <Activity className="w-4 h-4 text-[var(--accent-primary)]" />
            <span className="text-micro text-[var(--ink-faint)]">Monte Carlo Simulation</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg-base)] text-[var(--ink-primary)] overflow-x-hidden">
      {/* Fixed Header - Enhanced Glassmorphism */}
      <header className="fixed top-0 left-0 right-0 z-50 h-16 sm:h-[72px]">
        <div className="absolute inset-0 bg-[var(--bg-base)]/70 backdrop-blur-2xl border-b border-[var(--border-subtle)]">
          {/* Subtle gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-r from-[var(--accent-primary)]/[0.02] via-transparent to-[var(--accent-primary)]/[0.02]" />
        </div>
        <div className="relative h-full max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between">
          {/* Logo with hover effect */}
          <div className="flex items-center gap-3 group cursor-pointer">
            <div className="relative w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-gradient-to-br from-[var(--accent-primary)]/20 to-[var(--accent-primary)]/5 border border-[var(--accent-primary)]/30 flex items-center justify-center transition-all duration-300 group-hover:scale-105 group-hover:shadow-lg"
              style={{ boxShadow: '0 4px 20px rgba(79, 143, 234, 0.15)' }}>
              <Layers className="w-5 h-5 sm:w-6 sm:h-6 text-[var(--accent-primary)] transition-transform duration-300 group-hover:rotate-12" />
            </div>
            <div className="hidden sm:block">
              <div className="text-base font-bold text-[var(--ink-primary)] tracking-tight transition-colors group-hover:text-[var(--accent-primary)]">
                Wealth Command
              </div>
              <div className="text-[10px] text-[var(--ink-faint)] uppercase tracking-[0.15em] font-medium">
                Investment Platform
              </div>
            </div>
          </div>

          {/* Actions with enhanced button */}
          <button
            onClick={() => setShowPlans(true)}
            className="group relative flex items-center gap-2 h-10 px-4 sm:px-5 rounded-xl bg-[var(--bg-elevated)]/80 border border-[var(--border-default)] text-sm font-medium text-[var(--ink-secondary)] transition-all duration-300 hover:border-[var(--accent-primary)]/30 hover:text-[var(--ink-primary)] hover:shadow-lg"
          >
            <Bookmark className="w-4 h-4 transition-transform duration-300 group-hover:scale-110" />
            <span className="hidden sm:inline">Saved Plans</span>
            {savedPlans.length > 0 && (
              <span className="flex items-center justify-center min-w-[22px] h-[22px] px-1.5 rounded-full bg-gradient-to-r from-[var(--accent-primary)] to-[#6366F1] text-white text-[11px] font-bold shadow-lg"
                style={{ boxShadow: '0 2px 10px rgba(79, 143, 234, 0.4)' }}>
                {savedPlans.length}
              </span>
            )}
          </button>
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

      {/* Background Effects - Enhanced Mesh Gradient */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        {/* Primary gradient orbs */}
        <div className="absolute top-0 right-0 w-[1000px] h-[800px] rounded-full blur-[150px] translate-x-1/4 -translate-y-1/4"
          style={{
            background: 'radial-gradient(circle, rgba(79, 143, 234, 0.12) 0%, rgba(99, 102, 241, 0.08) 40%, transparent 70%)',
            animation: 'float 20s ease-in-out infinite',
          }}
        />
        <div className="absolute bottom-0 left-0 w-[800px] h-[800px] rounded-full blur-[130px] -translate-x-1/4 translate-y-1/4"
          style={{
            background: 'radial-gradient(circle, rgba(52, 199, 123, 0.08) 0%, rgba(79, 143, 234, 0.05) 50%, transparent 70%)',
            animation: 'float 25s ease-in-out infinite reverse',
          }}
        />
        {/* Accent orbs */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full blur-[180px]"
          style={{
            background: 'radial-gradient(circle, rgba(236, 72, 153, 0.04) 0%, transparent 60%)',
            animation: 'float 30s ease-in-out infinite',
          }}
        />
        {/* Subtle grid pattern */}
        <div className="absolute inset-0 opacity-[0.02]"
          style={{
            backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
            backgroundSize: '60px 60px',
          }}
        />
      </div>

      {/* Main Content */}
      <main className="relative pt-16">
        {/* Hero Section */}
        <section className="relative py-8 sm:py-16 md:py-28">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            {/* Badge with glow */}
            <div className="flex justify-center mb-6 sm:mb-10">
              <div className="relative group">
                <div className="absolute inset-0 bg-[var(--accent-primary)]/20 rounded-full blur-xl group-hover:blur-2xl transition-all duration-500 opacity-60" />
                <div className="relative badge-accent text-[10px] sm:text-xs px-4 py-2 backdrop-blur-sm border-[var(--accent-primary)]/30">
                  <Zap className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                  <span className="font-semibold tracking-wide">Institutional-Grade Modeling</span>
                </div>
              </div>
            </div>

            {/* Title with gradient effect */}
            <div className="text-center mb-8 sm:mb-14">
              <h1 className="text-display mb-3 sm:mb-5 relative inline-block">
                <span className="relative z-10 bg-gradient-to-r from-[var(--ink-primary)] via-[var(--accent-primary)] to-[var(--ink-primary)] bg-[length:200%_100%] bg-clip-text text-transparent"
                  style={{ animation: 'gradient-shift 8s ease infinite' }}>
                  {calculatorMeta[calculatorType].title}
                </span>
              </h1>
              <p className="text-headline font-light mb-4 sm:mb-6 relative">
                <span className="bg-gradient-to-r from-[var(--ink-tertiary)] to-[var(--ink-secondary)] bg-clip-text text-transparent">
                  {calculatorMeta[calculatorType].subtitle}
                </span>
              </p>
              <p className="max-w-2xl mx-auto text-[var(--ink-secondary)] text-sm sm:text-base leading-relaxed px-2">
                {calculatorMeta[calculatorType].description}
              </p>
            </div>

            {/* Calculator Type Selector - Enhanced */}
            <div className="flex justify-center mb-10 sm:mb-16 px-0 sm:px-4">
              <div className="relative">
                {/* Glow effect behind tabs */}
                <div className="absolute inset-0 bg-gradient-to-r from-[var(--accent-primary)]/10 via-transparent to-[var(--accent-primary)]/10 blur-2xl opacity-50" />
                <div className="relative tab-container overflow-x-auto scrollbar-hide max-w-full backdrop-blur-xl bg-[var(--bg-soft)]/80 border-[var(--border-default)]">
                  {(['reit', 'roth', 'k401', 'brokerage', 'hsa'] as const).map((type, index) => {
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
                        style={{
                          animationDelay: `${index * 50}ms`,
                        }}
                      >
                        <Icon className={`w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform duration-300 ${isActive ? 'scale-110' : ''}`} />
                        <span className="text-xs sm:text-sm font-medium">{type === 'reit' ? 'REIT' : type === 'roth' ? 'Roth IRA' : type === 'k401' ? '401(k)' : type === 'brokerage' ? 'Brokerage' : 'HSA'}</span>
                        {isActive && (
                          <span className="absolute inset-x-0 -bottom-px h-0.5 bg-gradient-to-r from-transparent via-[var(--accent-primary)] to-transparent" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Calculator Card - Enhanced with glow and modern styling */}
            <div className="relative group">
              {/* Outer glow effect */}
              <div className="absolute -inset-1 bg-gradient-to-r from-[var(--accent-primary)]/20 via-transparent to-[var(--accent-primary)]/20 rounded-[calc(var(--radius-2xl)+4px)] blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-700" />

              <div className="relative glass-panel-elevated rounded-[var(--radius-xl)] sm:rounded-[var(--radius-2xl)] overflow-hidden border-[var(--border-default)]">
                {/* Animated top border */}
                <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[var(--accent-primary)]/50 to-transparent" />

                {/* Card Header */}
                <div className="px-5 sm:px-8 py-5 sm:py-7 border-b border-[var(--border-subtle)] flex items-center gap-4 sm:gap-5 relative overflow-hidden">
                  {/* Subtle gradient background */}
                  <div className="absolute inset-0 bg-gradient-to-r from-[var(--accent-primary)]/5 to-transparent" />

                  <div className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-br from-[var(--accent-primary)]/20 to-[var(--accent-primary)]/5 border border-[var(--accent-primary)]/30 flex items-center justify-center shrink-0 shadow-lg"
                    style={{ boxShadow: '0 8px 32px rgba(79, 143, 234, 0.15)' }}>
                    <CurrentIcon className="w-6 h-6 sm:w-7 sm:h-7 text-[var(--accent-primary)]" />
                  </div>
                  <div className="min-w-0 relative">
                    <h2 className="text-lg sm:text-xl font-semibold text-[var(--ink-primary)] truncate tracking-tight">Model Parameters</h2>
                    <p className="text-xs sm:text-sm text-[var(--ink-tertiary)] truncate mt-0.5">Configure your projection assumptions</p>
                  </div>
                </div>

                {/* Form Area */}
                <div className="p-5 sm:p-8 relative">
                  {/* Subtle noise texture */}
                  <div className="absolute inset-0 opacity-[0.015] pointer-events-none" style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
                  }} />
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
        </section>

        {/* Results Section */}
        {results && (
          <section ref={resultsRef} className="relative py-8 sm:py-16 md:py-24">
            <div className="max-w-7xl mx-auto px-4 sm:px-6">
              {/* Results Header */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 sm:gap-6 mb-8 sm:mb-12">
                <div className="flex items-center gap-3 sm:gap-4">
                  <div className="w-1 sm:w-1.5 h-10 sm:h-12 rounded-full bg-gradient-to-b from-[var(--accent-primary)] to-transparent"></div>
                  <div>
                    <h2 className="text-xl sm:text-headline text-[var(--ink-primary)]">Projection Results</h2>
                    <p className="text-xs sm:text-caption text-[var(--ink-tertiary)]">{currentYears}-year financial outlook</p>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap gap-2 sm:gap-3 w-full sm:w-auto">
                  <button
                    onClick={() => {
                      const data = calculatorType === 'reit' ? reitFormData : calculatorType === 'roth' ? rothFormData : calculatorType === 'k401' ? k401FormData : calculatorType === 'brokerage' ? brokerageFormData : hsaFormData;
                      const link = buildShareLink(calculatorType, data);
                      navigator.clipboard.writeText(link);
                      setShareCopied(true);
                      setTimeout(() => setShareCopied(false), 2000);
                    }}
                    className="btn-ghost h-9 sm:h-10 px-2 sm:px-3"
                    title="Copy share link"
                  >
                    <Share2 className="w-4 h-4" />
                    {shareCopied && <span className="text-xs">Copied!</span>}
                  </button>
                  <button onClick={handleSavePlan} className="btn-secondary h-9 sm:h-10 flex-1 sm:flex-none">
                    <Bookmark className="w-4 h-4" />
                    <span className="sm:inline">Save</span>
                  </button>
                  <button onClick={handleDownloadPDF} className="btn-primary h-9 sm:h-10 flex-1 sm:flex-none">
                    <Download className="w-4 h-4" />
                    <span className="hidden sm:inline">Export </span>PDF
                  </button>
                </div>
              </div>

              {/* Summary Cards */}
              <div className="mb-8 sm:mb-12">
                <SummaryCards results={results} calculatorType={calculatorType} />
              </div>

              {/* Main Results Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-8">
                {/* Left Column: Monte Carlo & Methodology */}
                <div className="space-y-4 sm:space-y-8 order-2 lg:order-1">
                  {results.portfolioMetrics.monteCarlo && (
                    <div className="glass-panel rounded-[var(--radius-lg)] sm:rounded-[var(--radius-xl)] overflow-hidden">
                      <div className="px-4 sm:px-6 py-4 sm:py-5 border-b border-[var(--border-subtle)] flex items-center justify-between">
                        <h3 className="text-sm sm:text-section text-[var(--ink-primary)]">Risk Analysis</h3>
                        <span className="badge-accent text-[9px] sm:text-[10px]">Monte Carlo</span>
                      </div>
                      <div className="p-4 sm:p-6">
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
                    </div>
                  )}

                  {/* Methodology Card */}
                  <div className="glass-panel rounded-[var(--radius-lg)] sm:rounded-[var(--radius-xl)] overflow-hidden">
                    <div className="px-4 sm:px-6 py-4 sm:py-5 border-b border-[var(--border-subtle)]">
                      <h3 className="text-sm sm:text-section text-[var(--ink-primary)]">Methodology</h3>
                    </div>
                    <div className="p-4 sm:p-6">
                      <p className="text-xs sm:text-caption text-[var(--ink-tertiary)] mb-4 sm:mb-6">
                        Multi-factor model processing {methodology[calculatorType].core.length + methodology[calculatorType].advanced.length} financial vectors
                      </p>
                      <div className="space-y-6">
                        <div>
                          <div className="text-micro text-[var(--accent-primary)] mb-3">Core Drivers</div>
                          <ul className="space-y-2.5">
                            {methodology[calculatorType].core.slice(0, 2).map((m, i) => (
                              <li key={i} className="flex items-start gap-3 text-caption text-[var(--ink-secondary)]">
                                <span className="w-1 h-1 rounded-full bg-[var(--accent-primary)] mt-2 shrink-0"></span>
                                <span>{m}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <div className="text-micro text-[var(--success)] mb-3">Advanced Alpha</div>
                          <ul className="space-y-2.5">
                            {methodology[calculatorType].advanced.slice(0, 2).map((m, i) => (
                              <li key={i} className="flex items-start gap-3 text-caption text-[var(--ink-secondary)]">
                                <span className="w-1 h-1 rounded-full bg-[var(--success)] mt-2 shrink-0"></span>
                                <span>{m}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Column: Charts & Data */}
                <div className="lg:col-span-2 space-y-4 sm:space-y-8 order-1 lg:order-2">
                  {/* Portfolio Chart */}
                  <div className="glass-panel rounded-[var(--radius-lg)] sm:rounded-[var(--radius-xl)] overflow-hidden">
                    <div className="px-4 sm:px-6 py-4 sm:py-5 border-b border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2 sm:gap-4">
                      <h3 className="text-sm sm:text-section text-[var(--ink-primary)]">Portfolio Trajectory</h3>
                      <div className="flex gap-3 sm:gap-4">
                        <span className="flex items-center gap-1.5 sm:gap-2 text-[10px] sm:text-caption text-[var(--ink-tertiary)]">
                          <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-[var(--accent-primary)]"></span>
                          Growth
                        </span>
                        <span className="flex items-center gap-1.5 sm:gap-2 text-[10px] sm:text-caption text-[var(--ink-tertiary)]">
                          <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-[var(--success)]"></span>
                          Contributions
                        </span>
                      </div>
                    </div>
                    <div className="p-3 sm:p-6">
                      <PortfolioChart data={results.portfolioMetrics} calculatorType={calculatorType} />
                    </div>
                  </div>

                  {/* Results Table */}
                  <ResultsTable results={results.detailedAnalysis} calculatorType={calculatorType} />
                </div>
              </div>

              {/* Advanced Analysis Section */}
              <div className="mt-8 sm:mt-16">
                <div className="flex items-center gap-3 sm:gap-4 mb-6 sm:mb-8">
                  <div className="w-1 sm:w-1.5 h-10 sm:h-12 rounded-full bg-gradient-to-b from-purple-500 to-transparent"></div>
                  <div>
                    <h2 className="text-xl sm:text-headline text-[var(--ink-primary)]">Advanced Analysis</h2>
                    <p className="text-xs sm:text-caption text-[var(--ink-tertiary)]">Deep-dive financial planning tools</p>
                  </div>
                </div>

                {/* Analysis Tab Selector */}
                <div className="flex flex-wrap gap-2 mb-6 sm:mb-8">
                  {[
                    { key: 'fire', label: 'FIRE Calculator', icon: Flame },
                    { key: 'risk', label: 'Risk Dashboard', icon: Shield },
                    { key: 'scenarios', label: 'Scenario Analysis', icon: GitBranch },
                    { key: 'goals', label: 'Goal Tracker', icon: Target },
                  ].map(({ key, label, icon: Icon }) => (
                    <button
                      key={key}
                      onClick={() => setAnalysisTab(key as typeof analysisTab)}
                      className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                        analysisTab === key
                          ? 'bg-[var(--accent-primary)] text-white shadow-lg'
                          : 'bg-[var(--bg-elevated)] text-[var(--ink-secondary)] hover:bg-[var(--bg-input)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span className="hidden sm:inline">{label}</span>
                    </button>
                  ))}
                </div>

                {/* Analysis Content */}
                <div className="glass-panel rounded-[var(--radius-xl)] overflow-hidden">
                  <div className="p-4 sm:p-8">
                    {analysisTab === 'fire' && (
                      <FIREDashboard
                        portfolioValue={results.portfolioValue || results.netEquity}
                        annualContribution={
                          calculatorType === 'reit' ? 0 :
                          calculatorType === 'roth' ? rothFormData.annualContribution :
                          calculatorType === 'k401' ? (k401FormData.annualSalary * k401FormData.employeeContributionPct / 100) :
                          calculatorType === 'brokerage' ? brokerageFormData.annualContribution :
                          hsaFormData.annualContribution
                        }
                        expectedReturn={
                          calculatorType === 'reit' ? reitFormData.appreciationRate :
                          calculatorType === 'roth' ? rothFormData.annualGrowthRate :
                          calculatorType === 'k401' ? k401FormData.annualReturnRate :
                          calculatorType === 'brokerage' ? brokerageFormData.annualGrowthRate :
                          hsaFormData.annualGrowthRate
                        }
                        annualExpenses={50000}
                        currentAge={30}
                      />
                    )}

                    {analysisTab === 'risk' && (
                      <RiskDashboard
                        portfolioValue={results.portfolioValue || results.netEquity}
                        expectedReturn={
                          calculatorType === 'reit' ? reitFormData.appreciationRate :
                          calculatorType === 'roth' ? rothFormData.annualGrowthRate :
                          calculatorType === 'k401' ? k401FormData.annualReturnRate :
                          calculatorType === 'brokerage' ? brokerageFormData.annualGrowthRate :
                          hsaFormData.annualGrowthRate
                        }
                        volatility={
                          riskVolatility[
                            (calculatorType === 'roth' ? rothFormData.riskProfile :
                            calculatorType === 'k401' ? k401FormData.riskProfile :
                            calculatorType === 'brokerage' ? brokerageFormData.riskProfile :
                            calculatorType === 'hsa' ? hsaFormData.riskProfile : 'medium') as RiskLevel
                          ] * 100
                        }
                        years={currentYears}
                      />
                    )}

                    {analysisTab === 'scenarios' && (
                      <ScenarioAnalysis
                        initialBalance={results.initialInvestment}
                        annualContribution={
                          calculatorType === 'reit' ? 0 :
                          calculatorType === 'roth' ? rothFormData.annualContribution :
                          calculatorType === 'k401' ? (k401FormData.annualSalary * k401FormData.employeeContributionPct / 100) :
                          calculatorType === 'brokerage' ? brokerageFormData.annualContribution :
                          hsaFormData.annualContribution
                        }
                        expectedReturn={
                          calculatorType === 'reit' ? reitFormData.appreciationRate :
                          calculatorType === 'roth' ? rothFormData.annualGrowthRate :
                          calculatorType === 'k401' ? k401FormData.annualReturnRate :
                          calculatorType === 'brokerage' ? brokerageFormData.annualGrowthRate :
                          hsaFormData.annualGrowthRate
                        }
                        years={currentYears}
                      />
                    )}

                    {analysisTab === 'goals' && (
                      <GoalTracker
                        portfolioValue={results.portfolioValue || results.netEquity}
                        annualContribution={
                          calculatorType === 'reit' ? 0 :
                          calculatorType === 'roth' ? rothFormData.annualContribution :
                          calculatorType === 'k401' ? (k401FormData.annualSalary * k401FormData.employeeContributionPct / 100) :
                          calculatorType === 'brokerage' ? brokerageFormData.annualContribution :
                          hsaFormData.annualContribution
                        }
                        expectedReturn={
                          calculatorType === 'reit' ? reitFormData.appreciationRate :
                          calculatorType === 'roth' ? rothFormData.annualGrowthRate :
                          calculatorType === 'k401' ? k401FormData.annualReturnRate :
                          calculatorType === 'brokerage' ? brokerageFormData.annualGrowthRate :
                          hsaFormData.annualGrowthRate
                        }
                      />
                    )}
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Comparison Section */}
        {comparePlans && (
          <section ref={comparisonRef} className="relative py-16 md:py-24 border-t border-[var(--border-subtle)]">
            <div className="max-w-7xl mx-auto px-6">
              <div className="glass-panel rounded-[var(--radius-2xl)] overflow-hidden">
                <div className="px-8 py-6 border-b border-[var(--border-subtle)]">
                  <h2 className="text-headline text-[var(--ink-primary)]">Scenario Comparison</h2>
                </div>
                <div className="p-8">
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
                                borderColor: 'rgba(79,143,234,1)'
                              },
                              {
                                label: comparePlans[1].plan.name,
                                data: comparePlans[1].result.results.map((r: any) => r.netEquity),
                                borderColor: 'rgba(52,199,123,1)'
                              }
                            ]}
                          />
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
                        <div>
                          <KeyInsights plans={comparePlans} />
                          <div className="mt-8 grid grid-cols-2 gap-6">
                            {[0, 1].map(i => (
                              <div key={i} className="glass-panel-subtle rounded-[var(--radius-lg)] p-6 space-y-4">
                                <div className="font-medium text-[var(--ink-primary)] border-b border-[var(--border-subtle)] pb-3">{comparePlans[i].plan.name}</div>
                                <div>
                                  <div className="text-micro text-[var(--ink-tertiary)] mb-1">Final Value</div>
                                  <div className="text-2xl font-semibold text-[var(--ink-primary)] font-tabular">${Math.round(comparePlans[i].result.summary.netEquity).toLocaleString()}</div>
                                </div>
                                <div>
                                  <div className="text-micro text-[var(--ink-tertiary)] mb-1">Total Growth</div>
                                  <div className="text-body font-medium text-[var(--ink-secondary)] font-tabular">
                                    ${Math.round(comparePlans[i].result.summary.netEquity - comparePlans[i].result.summary.cashExtracted).toLocaleString()}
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
            </div>
          </section>
        )}

        {/* Aggregate Section */}
        {aggregateResult && (
          <section ref={comparisonRef} className="relative py-16 md:py-24 border-t border-[var(--border-subtle)]">
            <div className="max-w-7xl mx-auto px-6">
              <div className="glass-panel rounded-[var(--radius-2xl)] overflow-hidden">
                <div className="px-8 py-6 border-b border-[var(--border-subtle)]">
                  <h2 className="text-headline text-[var(--ink-primary)]">Unified Portfolio Strategy</h2>
                </div>
                <div className="p-8">
                  <SummaryCards results={aggregateResult.summary} calculatorType="brokerage" />
                  <div className="mt-8">
                    <AggregateSummary results={aggregateResult.results} />
                  </div>
                </div>
              </div>
              <div className="mt-8 flex justify-center">
                <button
                  onClick={() => { setAggregateResult(null); setAggregatedPlans(null); }}
                  className="btn-secondary"
                >
                  Close View
                </button>
              </div>
            </div>
          </section>
        )}

        {/* Footer */}
        <footer className="border-t border-[var(--border-subtle)] mt-20">
          <div className="max-w-6xl mx-auto px-6 py-16">
            <div className="flex flex-col items-center text-center">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-[var(--accent-primary)]/10 border border-[var(--accent-primary)]/20 flex items-center justify-center">
                  <Layers className="w-5 h-5 text-[var(--accent-primary)]" />
                </div>
                <span className="text-lg font-semibold text-[var(--ink-primary)]">Wealth Command</span>
              </div>

              <div className="flex gap-8 text-caption text-[var(--ink-tertiary)] mb-8">
                <button onClick={() => setShowPrivacyModal(true)} className="hover:text-[var(--ink-primary)] transition-colors">Privacy</button>
                <span className="text-[var(--border-emphasis)]">|</span>
                <a href="mailto:contact@example.com" className="hover:text-[var(--ink-primary)] transition-colors">Contact</a>
              </div>

              <p className="text-micro text-[var(--ink-faint)]">
                &copy; {new Date().getFullYear()} Multi-Fund Model. All projections are estimates.
              </p>
            </div>
          </div>
        </footer>
      </main>

      {/* Hidden Print Reports */}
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

      {/* Modals */}
      <PlanNameModal open={showNameModal} onSave={savePlanWithName} onClose={() => setShowNameModal(false)} />
      <PrivacyModal open={showPrivacyModal} onClose={() => setShowPrivacyModal(false)} />
    </div>
  );
}

export default App;
