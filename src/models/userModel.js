const getSupabase = () => require('../../index').supabase;

const UserModel = 
{
    findByEmail: async (email) =>
    {
        const supabase = getSupabase();
        const { data, error } = await supabase
            .from('users')
            .select('*')
            .eq('email', email)
            .maybeSingle();
            
        if (error)
        {
            throw error;
        }

        return data;
    },

    create: async (userData) =>
    {
        const supabase = getSupabase();
        const { data, error } = await supabase
            .from('users')
            .insert([
                {
                    email: userData.email,
                    name: userData.name,
                    role: userData.role || 'analyst',
                    status: userData.status || 'active'
                }
            ])
            .select()
            .single();
            
        if (error)
        {
            throw error;
        }

        return data;
    },

    updateRole: async (id, newRole) =>
    {
        const supabase = getSupabase();
        const { data, error } = await supabase
            .from('users')
            .update({ role: newRole })
            .eq('id', id)
            .select('id, email, name, role, status')
            .single();

        if (error)
        {
            throw error;
        }

        return data;
    },
    
    updateStatus: async (id, newStatus) =>
    {
        const supabase = getSupabase();
        const { data, error } = await supabase
            .from('users')
            .update({ status: newStatus })
            .eq('id', id)
            .select()
            .single();

        if (error)
        {
            throw error;
        }

        return data;
    },

    findAll: async () =>
    {
        const supabase = getSupabase();
        const { data, error } = await supabase
            .from('users')
            .select('id, email, name, role, status');

        if (error)
        {
            throw error;
        }

        return data;
    }
};

module.exports = UserModel;
