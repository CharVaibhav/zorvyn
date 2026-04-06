 const AnalyticsModel = require('../models/analyticsModel');

const getConsultantInsights = async (req, res) =>
{
    try
    {
        const records = await AnalyticsModel.getRawData();
        
        if (!records || records.length === 0)
        {
            return res.json({ message: "No data available" });
        }

        // Initialize our 5 Insight aggregators
        const metroDrain = {};
        const emiTrap = {};
        const swiggyLeakage = {};
        const familySafetyNet = {};
        const richParentSqueeze = {};

        records.forEach(record => 
        {
            // 1. Metro Drain (City Tier vs Income/Disposable)
            const city = record.City_Tier || 'Unknown';
            if (!metroDrain[city]) metroDrain[city] = { incomeSum: 0, disposableSum: 0, count: 0 };
            metroDrain[city].incomeSum += record.Income || 0;
            metroDrain[city].disposableSum += record.Disposable_Income || 0;
            metroDrain[city].count += 1;

            // Group by Age Buckets for lifestyle metrics
            let ageBucket = 'Unknown';
            if (record.Age >= 20 && record.Age < 30) ageBucket = '20-29 (Young Professionals)';
            else if (record.Age >= 30 && record.Age < 40) ageBucket = '30-39 (Settling Down)';
            else if (record.Age >= 40 && record.Age < 50) ageBucket = '40-49 (Family Focus)';
            else if (record.Age >= 50 && record.Age < 60) ageBucket = '50-59 (Pre-Retirement)';
            else if (record.Age >= 60) ageBucket = '60+ (Retired)';

            if (ageBucket !== 'Unknown')
            {
                // 2. EMI Trap (Loan Repayment ratio by Age Bucket)
                if (!emiTrap[ageBucket]) emiTrap[ageBucket] = { loanSum: 0, incomeSum: 0, count: 0 };
                emiTrap[ageBucket].loanSum += record.Loan_Repayment || 0;
                emiTrap[ageBucket].incomeSum += record.Income || 0;
                emiTrap[ageBucket].count += 1;

                // 3. Swiggy Leakage (Eating Out / Entertainment savings potential by Age Bucket)
                if (!swiggyLeakage[ageBucket]) swiggyLeakage[ageBucket] = { eatingOutPotentialSum: 0, entertainmentPotentialSum: 0, count: 0 };
                swiggyLeakage[ageBucket].eatingOutPotentialSum += record.Potential_Savings_Eating_Out || 0;
                swiggyLeakage[ageBucket].entertainmentPotentialSum += record.Potential_Savings_Entertainment || 0;
                swiggyLeakage[ageBucket].count += 1;
                
                // 5. Rich Parent Squeeze (Education vs Desired Savings by Age Bucket)
                if (!richParentSqueeze[ageBucket]) richParentSqueeze[ageBucket] = { educationSum: 0, desiredSavingsPctSum: 0, count: 0 };
                richParentSqueeze[ageBucket].educationSum += record.Education || 0;
                richParentSqueeze[ageBucket].desiredSavingsPctSum += record.Desired_Savings_Percentage || 0;
                richParentSqueeze[ageBucket].count += 1;
            }

            // 4. Family Safety Net (Dependents vs Insurance/Healthcare)
            const dependents = record.Dependents !== undefined && record.Dependents !== null ? record.Dependents : 'Unknown';
            let depBucket = dependents;
            if (dependents >= 3) depBucket = '3+'; // Grouping large families
            
            if (depBucket !== 'Unknown')
            {
                if (!familySafetyNet[depBucket]) familySafetyNet[depBucket] = { insuranceSum: 0, healthcareSum: 0, count: 0 };
                familySafetyNet[depBucket].insuranceSum += record.Insurance || 0;
                familySafetyNet[depBucket].healthcareSum += record.Healthcare || 0;
                familySafetyNet[depBucket].count += 1;
            }
        });

        // -----------------------------------------
        // Formatting final averages for JSON Response
        // -----------------------------------------
        
        // Tells AMC/Wealth Managers where the real disposable income is
        const metroDrainChart = Object.keys(metroDrain).map(city => ({
            cityTier: city,
            avgIncome: Math.round(metroDrain[city].incomeSum / metroDrain[city].count),
            avgDisposable: Math.round(metroDrain[city].disposableSum / metroDrain[city].count),
            wealthRetentionRatio: Math.round((metroDrain[city].disposableSum / metroDrain[city].incomeSum) * 100) + '%'
        }));

        // Shows banks entering extreme risk territory
        const emiTrapChart = Object.keys(emiTrap).sort().map(age => ({
            ageGroup: age,
            avgEmiBurdenAsPercentageOfIncome: Math.round((emiTrap[age].loanSum / emiTrap[age].incomeSum) * 100) + '%'
        }));

        // Personal Finance trackers (like CRED/Fi) identifying Gen-Z waste
        const swiggyLeakageChart = Object.keys(swiggyLeakage).sort().map(age => ({
            ageGroup: age,
            avgWastedOnFoodDelivery: Math.round(swiggyLeakage[age].eatingOutPotentialSum / swiggyLeakage[age].count),
            avgWastedOnEntertainment: Math.round(swiggyLeakage[age].entertainmentPotentialSum / swiggyLeakage[age].count)
        }));

        // Identifies medical vulnerability in massive families
        const familySafetyNetChart = Object.keys(familySafetyNet).sort().map(deps => ({
            numberOfDependents: deps + (deps === '3+' ? '' : ' dependents'),
            avgMonthlyInsuranceSpend: Math.round(familySafetyNet[deps].insuranceSum / familySafetyNet[deps].count),
            avgMonthlyHealthcareSpend: Math.round(familySafetyNet[deps].healthcareSum / familySafetyNet[deps].count)
        }));

        // Identifies the 30s-40s crisis of sacrificing saving for schooling
        const richParentSqueezeChart = Object.keys(richParentSqueeze).sort().map(age => ({
            ageGroup: age,
            avgMonthlyEducationSpend: Math.round(richParentSqueeze[age].educationSum / richParentSqueeze[age].count),
            avgDesiredSavingsPercentage: Math.round(richParentSqueeze[age].desiredSavingsPctSum / richParentSqueeze[age].count) + '%'
        }));

        res.json({
            vision: "Deep insights into the modern Indian financial lifecycle.",
            data: {
                metroDrainMatrix: metroDrainChart,
                emiDebtTrap: emiTrapChart,
                swiggyLifestyleLeakage: swiggyLeakageChart,
                familySafetyNetVulnerability: familySafetyNetChart,
                richParentSqueeze: richParentSqueezeChart
            }
        });
    }
    catch (error)
    {
        console.error("Consultant Analytics Error:", error);
        res.status(500).json({ error: "Failed to generate consultant insights" });
    }
};

module.exports = { getConsultantInsights };
