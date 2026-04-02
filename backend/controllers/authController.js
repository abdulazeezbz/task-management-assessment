const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const register = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: { message: 'Email and password are required' } });
        }

        const existingUser = await User.findOne({ where: { email } });
        if (existingUser) {
            return res.status(400).json({ error: { message: 'User already exists' } });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = await User.create({
            email,
            password: hashedPassword,
        });

        res.status(201).json({ message: 'User registered successfully', token: jwt.sign({ id: newUser.id }, process.env.JWT_SECRET, { expiresIn: '1h' }), email: newUser.email });
    } catch (err) {
        next(err);
    }
};

const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: { message: 'Email and password are required' } });
        }

        const user = await User.findOne({ where: { email } });
        if (!user) {
            return res.status(401).json({ error: { message: 'Invalid credentials' } });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ error: { message: 'Invalid credentials' } });
        }

        if (!process.env.JWT_SECRET) {
            return res.status(500).json({ error: { message: 'Internal Server Error - JWT Secret is not defined' } });
        }

        const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '1h' });

        res.status(200).json({ message: 'Login successful', token, email: user.email });
    } catch (err) {
        next(err);
    }
};

module.exports = {
    register,
    login,
};
