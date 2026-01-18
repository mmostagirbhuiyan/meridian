import { YearlyResult } from '../components/ResultsTable';

export interface REITCalculatorInputs {
  downPayment: number;
  mortgageRate: number;
  appreciationRate: number;
  initialCash: number;
  refiLTV: number;
  closingCosts: number;
  refiCosts: number;
  incomeTaxRate: number;
  yieldMode: 'itemized' | 'net';
  grossRentalYield: number;
  propertyTaxRate: number;
  maintenanceRate: number;
  insuranceRate: number;
  managementFeeRate: number;
  vacancyRate: number;
  netRentalYield: number;
  years: number;
}

export interface REITCalculatorSummary {
  propertyCount: number;
  portfolioValue: number;
  netEquity: number;
  totalDebt: number;
  roi: number;
  cashExtracted: number;
  annualizedReturn: number;
  equityMultiple: number;
  years: number;
}

function calculateMonthlyPayment(principal: number, rate: number, years: number): number {
  if (rate === 0) return principal / (years * 12);
  const monthlyRate = rate / 12;
  const numPayments = years * 12;
  return principal * (monthlyRate * Math.pow(1 + monthlyRate, numPayments)) /
    (Math.pow(1 + monthlyRate, numPayments) - 1);
}

function calculateRemainingBalance(originalPrincipal: number, rate: number, years: number, paymentsMade: number): number {
  if (rate === 0) return originalPrincipal - (paymentsMade * originalPrincipal / (years * 12));
  const monthlyRate = rate / 12;
  const numPayments = years * 12;
  const monthlyPayment = calculateMonthlyPayment(originalPrincipal, rate, years);
  if (paymentsMade >= numPayments) return 0;
  return originalPrincipal * Math.pow(1 + monthlyRate, paymentsMade) -
    monthlyPayment * ((Math.pow(1 + monthlyRate, paymentsMade) - 1) / monthlyRate);
}

export function calculateREIT(inputs: REITCalculatorInputs): {
  results: YearlyResult[];
  summary: REITCalculatorSummary;
} {
  const downPaymentPct = inputs.downPayment / 100;
  const mortgageRate = inputs.mortgageRate / 100;
  const appreciationRate = inputs.appreciationRate / 100;
  const initialCash = inputs.initialCash;
  const refiLTV = inputs.refiLTV / 100;
  const closingCostsPct = inputs.closingCosts / 100;
  const refiCostsPct = inputs.refiCosts / 100;
  const incomeTaxRate = inputs.incomeTaxRate / 100;
  const yieldMode = inputs.yieldMode;
  const years = inputs.years;

  let netRentalYield: number;
  let grossRentalYield = 0, propertyTaxRate = 0, maintenanceRate = 0, insuranceRate = 0, managementFeeRate = 0, vacancyRate = 0;

  if (yieldMode === 'itemized') {
    grossRentalYield = inputs.grossRentalYield / 100;
    propertyTaxRate = inputs.propertyTaxRate / 100;
    maintenanceRate = inputs.maintenanceRate / 100;
    insuranceRate = inputs.insuranceRate / 100;
    managementFeeRate = inputs.managementFeeRate / 100;
    vacancyRate = inputs.vacancyRate / 100;
    const grossRent = grossRentalYield;
    const managementFees = grossRent * managementFeeRate;
    const vacancyAdjustedRent = grossRent * (1 - vacancyRate);
    const totalExpenses = propertyTaxRate + maintenanceRate + insuranceRate + managementFees;
    netRentalYield = vacancyAdjustedRent - totalExpenses;
  } else {
    netRentalYield = inputs.netRentalYield / 100;
  }

  // Target property value is based on down payment - a single property purchase uses
  // the down payment percentage of available cash. This allows buying multiple properties
  // if the user has more initial cash.
  const targetPropertyValue = 250000; // Standard target property value
  const monthlyAppreciation = Math.pow(1 + appreciationRate, 1 / 12) - 1;
  const results: YearlyResult[] = [];
  let currentCash = initialCash;
  let properties: any[] = [];
  let totalInvestment = 0;
  let totalRefiCashOut = 0;
  let monthlyResults = {
    totalValue: 0,
    totalDebt: 0,
    netEquity: 0,
    annualCashFlow: 0,
    cashBalance: 0,
    totalDebtService: 0,
    roi: 0,
    propertyCount: 0,
    action: ''
  };

  // Buy as many initial properties as we can afford with initial cash
  const perPropertyDownPayment = targetPropertyValue * downPaymentPct;
  const perPropertyClosingCosts = targetPropertyValue * closingCostsPct;
  const perPropertyTotalCost = perPropertyDownPayment + perPropertyClosingCosts;
  const initialPropertyCount = Math.min(25, Math.floor(initialCash / perPropertyTotalCost));

  if (initialPropertyCount >= 1) {
    for (let i = 0; i < initialPropertyCount; i++) {
      const propertyMortgage = targetPropertyValue - perPropertyDownPayment;
      currentCash -= perPropertyTotalCost;
      totalInvestment += perPropertyTotalCost;

      properties.push({
        id: i + 1,
        purchaseValue: targetPropertyValue,
        currentValue: targetPropertyValue,
        originalLoan: propertyMortgage,
        currentLoan: propertyMortgage,
        purchaseMonth: 0,
        lastRefiMonth: -1,
        loanStartMonth: 0,
        monthlyPayment: calculateMonthlyPayment(propertyMortgage, mortgageRate, 30),
        basis: targetPropertyValue
      });
    }
  } else {
    // If can't afford a full property, buy one property with whatever we have
    // (higher LTV scenario)
    const propertyValue = initialCash / (downPaymentPct + closingCostsPct);
    const downPayment = propertyValue * downPaymentPct;
    const closingCost = propertyValue * closingCostsPct;
    const mortgage = propertyValue - downPayment;
    currentCash = 0;
    totalInvestment = initialCash;

    properties.push({
      id: 1,
      purchaseValue: propertyValue,
      currentValue: propertyValue,
      originalLoan: mortgage,
      currentLoan: mortgage,
      purchaseMonth: 0,
      lastRefiMonth: -1,
      loanStartMonth: 0,
      monthlyPayment: calculateMonthlyPayment(mortgage, mortgageRate, 30),
      basis: propertyValue
    });
  }

  const initialInvestment = initialCash; // Store for annualized return calc

  // Simulate the specified number of months
  for (let month = 1; month <= years * 12; month++) {
    const year = Math.floor((month - 1) / 12) + 1;
    properties.forEach(property => {
      property.currentValue *= (1 + monthlyAppreciation);
    });
    let totalRentalIncome = 0;
    let totalDebtService = 0;
    properties.forEach(property => {
      const monthsSincePurchase = month - property.purchaseMonth;
      const monthsSinceRefi = month - property.lastRefiMonth;
      const monthsIntoLoan = month - property.loanStartMonth;
      const paymentsMade = monthsIntoLoan;
      let netMonthlyRent;
      if (yieldMode === 'itemized') {
        const grossMonthlyRent = (property.currentValue * grossRentalYield) / 12;
        const managementFees = grossMonthlyRent * managementFeeRate;
        const vacancyAdjustedRent = grossMonthlyRent * (1 - vacancyRate);
        const monthlyExpenses = (property.currentValue * (propertyTaxRate + maintenanceRate + insuranceRate)) / 12 + managementFees;
        netMonthlyRent = vacancyAdjustedRent - monthlyExpenses;
      } else {
        netMonthlyRent = (property.currentValue * netRentalYield) / 12;
      }
      let effectiveRentalIncome = netMonthlyRent;
      if (monthsSincePurchase === 1) {
        effectiveRentalIncome = 0;
      }
      const taxableIncome = Math.max(0, effectiveRentalIncome);
      const afterTaxIncome = taxableIncome * (1 - incomeTaxRate);
      totalRentalIncome += afterTaxIncome;
      if (paymentsMade < 360) {
        property.currentLoan = calculateRemainingBalance(
          property.originalLoan, mortgageRate, 30, paymentsMade
        );
        let monthlyPayment = property.monthlyPayment;
        if (monthsSinceRefi === 1 || monthsSincePurchase === 1) {
          monthlyPayment = 0;
        }
        totalDebtService += monthlyPayment;
      } else {
        property.currentLoan = 0;
      }
    });
    const netCashFlow = totalRentalIncome - totalDebtService;
    currentCash += netCashFlow;
    let refiCashOut = 0;
    properties.forEach(property => {
      const monthsSinceLastRefi = month - property.lastRefiMonth;
      if (monthsSinceLastRefi >= 12) {
        const maxLoan = property.currentValue * refiLTV;
        const potentialCashOut = maxLoan - property.currentLoan;
        const refiCosts = property.currentValue * refiCostsPct;
        if (potentialCashOut > refiCosts + 25000) {
          refiCashOut += (potentialCashOut - refiCosts);
          property.originalLoan = maxLoan;
          property.currentLoan = maxLoan;
          property.lastRefiMonth = month;
          property.loanStartMonth = month;
          property.monthlyPayment = calculateMonthlyPayment(maxLoan, mortgageRate, 30);
          monthlyResults.action = monthlyResults.action ? `${monthlyResults.action} + Refi` : 'Refi';
        }
      }
    });
    currentCash += refiCashOut;
    totalRefiCashOut += refiCashOut;
    // New properties cost is based on appreciated target property value
    const currentTargetValue = targetPropertyValue * Math.pow(1 + appreciationRate, (month - 1) / 12);
    const requiredDownPayment = currentTargetValue * downPaymentPct;
    const acquisitionClosingCosts = currentTargetValue * closingCostsPct;
    const totalAcquisitionCost = requiredDownPayment + acquisitionClosingCosts;
    if (currentCash >= totalAcquisitionCost && properties.length < 25) {
      let newMortgage = currentTargetValue - requiredDownPayment;
      currentCash -= totalAcquisitionCost;
      totalInvestment += totalAcquisitionCost;
      properties.push({
        id: properties.length + 1,
        purchaseValue: currentTargetValue,
        currentValue: currentTargetValue,
        originalLoan: newMortgage,
        currentLoan: newMortgage,
        purchaseMonth: month,
        lastRefiMonth: month,
        loanStartMonth: month,
        monthlyPayment: calculateMonthlyPayment(newMortgage, mortgageRate, 30)
      });
      monthlyResults.action = monthlyResults.action ? `${monthlyResults.action} + New Property` : 'New Property';
      monthlyResults.propertyCount = properties.length;
    }
    monthlyResults.totalValue = properties.reduce((sum, prop) => sum + prop.currentValue, 0);
    monthlyResults.totalDebt = properties.reduce((sum, prop) => sum + prop.currentLoan, 0);
    monthlyResults.netEquity = monthlyResults.totalValue - monthlyResults.totalDebt;
    monthlyResults.cashBalance = currentCash;
    monthlyResults.totalDebtService += totalDebtService;
    monthlyResults.annualCashFlow += netCashFlow;
    if (month % 12 === 0) {
      const yearlyResult: YearlyResult = {
        year: year,
        propertyCount: monthlyResults.propertyCount,
        action: monthlyResults.action,
        totalValue: monthlyResults.totalValue,
        totalDebt: monthlyResults.totalDebt,
        netEquity: monthlyResults.netEquity,
        annualCashFlow: monthlyResults.annualCashFlow,
        cashBalance: monthlyResults.cashBalance,
        totalDebtService: monthlyResults.totalDebtService,
        roi: totalInvestment > 0 ? ((monthlyResults.netEquity + monthlyResults.cashBalance - totalInvestment) / totalInvestment) * 100 : 0
      };
      results.push(yearlyResult);
      monthlyResults = {
        totalValue: 0,
        totalDebt: 0,
        netEquity: 0,
        annualCashFlow: 0,
        cashBalance: 0,
        totalDebtService: 0,
        roi: 0,
        propertyCount: properties.length,
        action: ''
      };
    }
  }
  const finalResult = results[results.length - 1];
  const totalReturns = finalResult.netEquity + finalResult.cashBalance - totalInvestment;
  const finalValue = finalResult.netEquity + finalResult.cashBalance;
  // Use totalInvestment as base for more accurate annualized return
  const annualizedReturn = totalInvestment > 0 ?
    (Math.pow(finalValue / totalInvestment, 1 / years) - 1) * 100 : 0;
  const summary: REITCalculatorSummary = {
    propertyCount: finalResult.propertyCount,
    portfolioValue: finalResult.totalValue,
    netEquity: finalResult.netEquity,
    totalDebt: finalResult.totalDebt,
    roi: totalInvestment > 0 ? ((finalResult.netEquity + finalResult.cashBalance - totalInvestment) / totalInvestment) * 100 : 0,
    cashExtracted: totalRefiCashOut,
    annualizedReturn: annualizedReturn,
    equityMultiple: initialCash > 0 ? (finalResult.netEquity + finalResult.cashBalance) / initialCash : 0,
    years
  };
  return { results, summary };
} 