const AnalyticsModel = require('../models/analyticsModel');

const getDashboardSummary = async (req, res) =>
{
    try
    {
        const records = await AnalyticsModel.getRawData();
        
        if (!records || records.length === 0)
        {
            return res.json({ message: "No data available" });
        }

        const totalRecords = records.length;
        
        // 1. KPI Cards Data (Top level metrics)
        const avgIncome = records.reduce((acc, curr) => acc + (curr.Income || 0), 0) / totalRecords;
        const avgDisposable = records.reduce((acc, curr) => acc + (curr.Disposable_Income || 0), 0) / totalRecords;
        const avgDesiredSavings = records.reduce((acc, curr) => acc + (curr.Desired_Savings || 0), 0) / totalRecords;
        
        // 2. Expense Category Breakdown (Perfect for Donut/Pie Charts)
        const expenseBreakdown = {
            Rent: 0,
            Groceries: 0,
            Transport: 0,
            Utilities: 0,
            Healthcare: 0,
            Entertainment: 0,
            Eating_Out: 0,
            Miscellaneous: 0
        };

        // 3. Occupation Insights (Perfect for Bar Charts)
        const occupationData = {};

        // 4. City Tier Insights (Perfect for Area/Line Charts)
        const cityTierData = {};

        // Iterate through the sample to build all dashboard aggregations
        records.forEach(record => 
        {
            // Tally expenses for the donut chart
            expenseBreakdown.Rent += record.Rent || 0;
            expenseBreakdown.Groceries += record.Groceries || 0;
            expenseBreakdown.Transport += record.Transport || 0;
            expenseBreakdown.Utilities += record.Utilities || 0;
            expenseBreakdown.Healthcare += record.Healthcare || 0;
            expenseBreakdown.Entertainment += record.Entertainment || 0;
            expenseBreakdown.Eating_Out += record.Eating_Out || 0;
            expenseBreakdown.Miscellaneous += record.Miscellaneous || 0;

            // Tally occupation metrics
            const occ = record.Occupation || 'Other';
            if (!occupationData[occ])
            {
                occupationData[occ] = { totalIncome: 0, count: 0 };
            }
            occupationData[occ].totalIncome += record.Income || 0;
            occupationData[occ].count += 1;

            // Tally city metrics
            const city = record.City_Tier || 'Unknown';
            if (!cityTierData[city])
            {
                cityTierData[city] = { totalPotentialSavings: 0, count: 0 };
            }
            
            // Using a hack to sum all potential savings dynamically
            let userPotentialSavings = 0;
            for (let key in record)
            {
                if (key.startsWith('Potential_Savings_'))
                {
                    userPotentialSavings += record[key];
                }
            }
            
            cityTierData[city].totalPotentialSavings += userPotentialSavings;
            cityTierData[city].count += 1;
        });

        // Finalize averages
        const occupationAverages = Object.keys(occupationData).map(occ => ({
            name: occ,
            value: Math.round(occupationData[occ].totalIncome / occupationData[occ].count)
        }));

        const cityPotentialSavingsAverages = Object.keys(cityTierData).map(city => ({
            name: city,
            value: Math.round(cityTierData[city].totalPotentialSavings / cityTierData[city].count)
        }));

        // Send a massive payload formatted perfectly for modern charting libraries
        res.json({
            kpis: 
            {
                totalRecordsSampled: totalRecords,
                avgIncome: Math.round(avgIncome),
                avgDisposableIncome: Math.round(avgDisposable),
                avgDesiredSavings: Math.round(avgDesiredSavings)
            },
            charts: 
            {
                expenseDonut: expenseBreakdown,
                incomeByOccupationBar: occupationAverages,
                wastedSavingsByCityLine: cityPotentialSavingsAverages
            }
        });
    }
    catch (error)
    {
        console.error("Analytics Error:", error);
        res.status(500).json({ error: "Failed to generate dashboard analytics" });
    }
};

module.exports = { getDashboardSummary };
