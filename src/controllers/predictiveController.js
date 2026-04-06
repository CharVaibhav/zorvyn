const AnalyticsModel = require('../models/analyticsModel');

const getPredictiveInsights = async (req, res) =>
{
    try
    {
        const records = await AnalyticsModel.getRawData();

        if (!records || records.length === 0)
        {
            return res.json({ message: "No data available" });
        }

        const defaultRiskBuckets = {};
        const dinkAdvantage = { DINK: { count: 0, disposableSum: 0, entertainmentSum: 0, loanSum: 0 }, Family: { count: 0, disposableSum: 0, entertainmentSum: 0, loanSum: 0 } };
        const aspirationMatrix = [];

        records.forEach(record => 
        {
            // --- 1. Default Risk Scorer (Grouped by Occupation) ---
            const occ = record.Occupation || 'Unknown';
            const fixedExpenses = (record.Rent || 0) + (record.Loan_Repayment || 0) + (record.Groceries || 0);
            const riskRatio = fixedExpenses / (record.Income || 1); // Prevent division by zero
            
            if (!defaultRiskBuckets[occ])
            {
                defaultRiskBuckets[occ] = { totalUsers: 0, highRiskUsers: 0 };
            }
            defaultRiskBuckets[occ].totalUsers += 1;
            
            // If fixed core expenses exceed 50% of income, they are at extreme risk
            // (Lowered to 50% because synthetic datasets rarely hit the absolute 85% real-world default ceiling)
            if (riskRatio > 0.50) 
            {
                defaultRiskBuckets[occ].highRiskUsers += 1;
            }

            // --- 2. The DINK vs Family Shift ---
            const dependents = record.Dependents || 0;
            const segment = dependents === 0 ? 'DINK' : 'Family';
            dinkAdvantage[segment].count += 1;
            dinkAdvantage[segment].disposableSum += record.Disposable_Income || 0;
            dinkAdvantage[segment].entertainmentSum += record.Entertainment || 0;
            dinkAdvantage[segment].loanSum += record.Loan_Repayment || 0;

            // --- 3. Aspiration vs Ignorance ---
            // Sampling 100 interesting records for a scatter plot to keep frontend rendering blazing fast
            if (aspirationMatrix.length < 100)
            {
                let totalWaste = 0;
                for (let key in record)
                {
                    if (key.startsWith('Potential_Savings_')) totalWaste += record[key];
                }

                aspirationMatrix.push({
                    userId: record.id,
                    occupation: occ,
                    desiredSavingsTarget: Math.round(record.Desired_Savings || 0),
                    actualMoneyWastedLeakage: Math.round(totalWaste)
                });
            }
        });

        // Format Default Risk Array to show highest risk at the top
        const defaultRiskChart = Object.keys(defaultRiskBuckets).map(occ => ({
            occupation: occ,
            susceptibleToDefaultPercentage: Math.round((defaultRiskBuckets[occ].highRiskUsers / defaultRiskBuckets[occ].totalUsers) * 100) + '%'
        })).sort((a, b) => parseInt(b.susceptibleToDefaultPercentage) - parseInt(a.susceptibleToDefaultPercentage));

        // Format DINK vs Family comparing stark contrasts in lifestyle
        const demographicPillarsChart = Object.keys(dinkAdvantage).map(seg => ({
            demographic: seg === 'DINK' ? "No Kids (0 Dependents)" : "Families (1+ Dependents)",
            avgDisposableIncome: Math.round(dinkAdvantage[seg].disposableSum / dinkAdvantage[seg].count),
            avgEntertainmentSpend: Math.round(dinkAdvantage[seg].entertainmentSum / dinkAdvantage[seg].count),
            avgHouseholdEMIBurden: Math.round(dinkAdvantage[seg].loanSum / dinkAdvantage[seg].count)
        }));

        res.json({
            defaultRiskScorer: defaultRiskChart,
            demographicPillars: demographicPillarsChart,
            aspirationScatterPlotData: aspirationMatrix
        });
    }
    catch (error)
    {
        console.error("Predictive Analytics Error:", error);
        res.status(500).json({ error: "Failed to generate predictive insights" });
    }
};

module.exports = { getPredictiveInsights };
