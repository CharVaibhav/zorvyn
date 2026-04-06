const { OAuth2Client } = require('google-auth-library');
const jwt = require('jsonwebtoken');

// Fetch supabase connection dynamically to avoid circular issues
const getSupabase = () => require('../../index').supabase;

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const googleSignIn = async (req, res) =>
{
    try
    {
        const { idToken } = req.body;

        if (!idToken)
        {
            return res.status(400).json({ error: "Missing Google ID token" });
        }

        const ticket = await client.verifyIdToken({
            idToken: idToken,
            audience: process.env.GOOGLE_CLIENT_ID
        });

        const payload = ticket.getPayload();
        const email = payload.email;
        const name = payload.name;
        
        const UserModel = require('../models/userModel');

        // 1. Check if user exists in our custom users table using our model
        let user = await UserModel.findByEmail(email);

        // 2. If no user found, create one via the model
        if (!user)
        {
            user = await UserModel.create({
                email: email,
                name: name,
                role: 'analyst',
                status: 'active'
            });
        }
        else if (user.status === 'inactive')
        {
            return res.status(403).json({ error: "Your account is deactivated" });
        }

        // 3. Issue our own JWT for session management
        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role },
            process.env.JWT_SECRET || 'fallback_secret_for_dev',
            { expiresIn: '24h' }
        );

        res.json({
            message: "Signed in successfully",
            token: token,
            user: user
        });
    }
    catch (error)
    {
        console.error("Google Sign-In Error:", error);
        res.status(500).json({ error: "Internal Server Error during Sign-In" });
    }
};

const bcrypt = require('bcryptjs');

const register = async (req, res) =>
{
    try
    {
        const { email, password, name } = req.body;

        if (!email || !password)
        {
            return res.status(400).json({ error: "Email and password are required" });
        }

        const UserModel = require('../models/userModel');
        const existingUser = await UserModel.findByEmail(email);

        if (existingUser)
        {
            return res.status(400).json({ error: "User already exists" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const supabase = getSupabase();
        
        const { data: newUser, error } = await supabase
            .from('users')
            .insert([
                {
                    email: email,
                    name: name,
                    password: hashedPassword,
                    role: 'analyst',
                    status: 'active'
                }
            ])
            .select()
            .single();

        if (error)
        {
            throw error;
        }

        const token = jwt.sign(
            { id: newUser.id, email: newUser.email, role: newUser.role },
            process.env.JWT_SECRET || 'fallback_secret_for_dev',
            { expiresIn: '24h' }
        );

        res.status(201).json({ 
            message: "Registration successful",
            token: token,
            user: { id: newUser.id, email: newUser.email, name: newUser.name, role: newUser.role }
        });
    }
    catch (error)
    {
        console.error("Register Error:", error);
        res.status(500).json({ error: "Internal Server Error during Registration" });
    }
};

const login = async (req, res) =>
{
    try
    {
        const { email, password } = req.body;

        if (!email || !password)
        {
            return res.status(400).json({ error: "Email and password are required" });
        }

        const UserModel = require('../models/userModel');
        const user = await UserModel.findByEmail(email);

        if (!user)
        {
            return res.status(400).json({ error: "Invalid email or password" });
        }

        if (user.status === 'inactive')
        {
            return res.status(403).json({ error: "Your account is deactivated" });
        }

        if (!user.password)
        {
            return res.status(400).json({ error: "Please sign in with Google" });
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch)
        {
            return res.status(400).json({ error: "Invalid email or password" });
        }

        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role },
            process.env.JWT_SECRET || 'fallback_secret_for_dev',
            { expiresIn: '24h' }
        );

        res.json({
            message: "Signed in successfully",
            token: token,
            user: { id: user.id, email: user.email, name: user.name, role: user.role }
        });
    }
    catch (error)
    {
        console.error("Login Error:", error);
        res.status(500).json({ error: "Internal Server Error during Login" });
    }
};

module.exports = { googleSignIn, register, login };
