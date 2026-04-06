const getSupabase = () => require('../../index').supabase;

const AnalyticsModel = 
{
    // Fetch a large sample of records for in-memory aggregation.
    // In a fully scaled production app, we would write PostgreSQL Views or RPCs.
    // For this assignment, querying a large sample provides excellent dynamic data for the charts.
    getRawData: async () =>
    {
        const supabase = getSupabase();
        const { data, error } = await supabase
            .from('financial_records')
            .select('*')
            .limit(2000); // Plentiful sample size for accurate analytical distribution

        if (error)
        {
            throw error;
        }

        return data;
    }
};

module.exports = AnalyticsModel;
