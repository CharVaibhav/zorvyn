const UserModel = require('../models/userModel');

const getAllUsers = async (req, res) =>
{
    try
    {
        const users = await UserModel.findAll();
        res.json(users);
    }
    catch (error)
    {
        res.status(500).json({ error: error.message });
    }
};

const updateUserRole = async (req, res) =>
{
    try
    {
        const { id } = req.params;
        const { role } = req.body;

        if (!['viewer', 'analyst', 'admin'].includes(role))
        {
            return res.status(400).json({ error: "Invalid role specified" });
        }

        const updatedUser = await UserModel.updateRole(id, role);
        res.json(updatedUser);
    }
    catch (error)
    {
        res.status(500).json({ error: error.message });
    }
};

const updateUserStatus = async (req, res) =>
{
    try
    {
        const { id } = req.params;
        const { status } = req.body;

        if (!['active', 'inactive'].includes(status))
        {
            return res.status(400).json({ error: "Invalid status specified" });
        }

        const updatedUser = await UserModel.updateStatus(id, status);
        res.json(updatedUser);
    }
    catch (error)
    {
        res.status(500).json({ error: error.message });
    }
};

module.exports = 
{
    getAllUsers,
    updateUserRole,
    updateUserStatus
};
