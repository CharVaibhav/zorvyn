const getSupabase = () => require('../../index').supabase;

const getRecords = async (req, res) =>
{
    try
    {
        const supabase = getSupabase();
        
        // Simple pagination
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const offset = (page - 1) * limit;

        let query = supabase
            .from('financial_records')
            .select('*', { count: 'exact' });

        // Optional filtering examples
        if (req.query.occupation)
        {
            query = query.eq('Occupation', req.query.occupation);
        }
        
        if (req.query.city_tier)
        {
            query = query.eq('City_Tier', req.query.city_tier);
        }

        const { data, error, count } = await query.range(offset, offset + limit - 1);

        if (error)
        {
            throw error;
        }

        res.json({
            data,
            pagination: {
                page,
                limit,
                totalRecords: count,
                totalPages: Math.ceil(count / limit)
            }
        });
    }
    catch (error)
    {
        res.status(500).json({ error: error.message });
    }
};

const getRecordById = async (req, res) =>
{
    try
    {
        const supabase = getSupabase();
        const { id } = req.params;

        const { data, error } = await supabase
            .from('financial_records')
            .select('*')
            .eq('id', id)
            .single();

        if (error)
        {
            throw error;
        }

        res.json(data);
    }
    catch (error)
    {
        res.status(500).json({ error: error.message });
    }
};

const createRecord = async (req, res) =>
{
    try
    {
        const supabase = getSupabase();
        const recordData = req.body;

        const { data, error } = await supabase
            .from('financial_records')
            .insert([recordData])
            .select()
            .single();

        if (error)
        {
            throw error;
        }

        res.status(201).json(data);
    }
    catch (error)
    {
        res.status(500).json({ error: error.message });
    }
};

const updateRecord = async (req, res) =>
{
    try
    {
        const supabase = getSupabase();
        const { id } = req.params;
        const updateData = req.body;

        const { data, error } = await supabase
            .from('financial_records')
            .update(updateData)
            .eq('id', id)
            .select()
            .single();

        if (error)
        {
            throw error;
        }

        res.json(data);
    }
    catch (error)
    {
        res.status(500).json({ error: error.message });
    }
};

const deleteRecord = async (req, res) =>
{
    try
    {
        const supabase = getSupabase();
        const { id } = req.params;

        const { error } = await supabase
            .from('financial_records')
            .delete()
            .eq('id', id);

        if (error)
        {
            throw error;
        }

        res.status(204).send();
    }
    catch (error)
    {
        res.status(500).json({ error: error.message });
    }
};

module.exports = {
    getRecords,
    getRecordById,
    createRecord,
    updateRecord,
    deleteRecord
};
