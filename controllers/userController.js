const fs = require('fs').promises;
const path = require('path');
const { parse } = require('csv-parse/sync');
const { stringify } = require('csv-stringify/sync');

const USERS_FILE = path.join(__dirname, '../data/users.csv');

async function readUsers() {
    try {
        const data = await fs.readFile(USERS_FILE, 'utf8');
        return parse(data, { columns: true, skip_empty_lines: true });
    } catch (error) {
        if (error.code === 'ENOENT') return [];
        throw error;
    }
}

async function writeUsers(users) {
    const csv = stringify(users, { header: true });
    await fs.writeFile(USERS_FILE, csv);
}

exports.registerUser = async (req, res) => {
    const { username, password, email } = req.body;
    if (!username || !password || !email) {
        return res.status(400).json({ message: 'Username, password, and email are required' });
    }
    const users = await readUsers();
    if (users.find(u => u.username === username || u.email === email)) {
        return res.status(400).json({ message: 'Username or email already exists' });
    }
    const newUser = { id: users.length + 1, username, password, email };
    users.push(newUser);
    await writeUsers(users);
    res.status(201).json({ message: 'User registered successfully', user: { id: newUser.id, username, email } });
};

exports.loginUser = async (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) {
        return res.status(400).json({ message: 'Username and password are required' });
    }
    const users = await readUsers();
    const user = users.find(u => u.username === username && u.password === password);
    if (!user) {
        return res.status(401).json({ message: 'Invalid credentials' });
    }
    req.session.user = { id: parseInt(user.id), username: user.username, email: user.email };
    res.json({ message: 'Login successful', user: { id: parseInt(user.id), username: user.username, email: user.email } });
};

exports.getUsers = async (req, res) => {
    const users = await readUsers();
    res.json(users.map(u => ({ id: parseInt(u.id), username: u.username, email: u.email })));
};

exports.deleteUser = async (req, res) => {
    const userId = parseInt(req.params.id);
    const users = await readUsers();
    const index = users.findIndex(u => parseInt(u.id) === userId);
    if (index === -1) {
        return res.status(404).json({ message: 'User not found' });
    }
    users.splice(index, 1);
    await writeUsers(users);
    res.json({ message: 'User deleted successfully' });
};

exports.checkSession = (req, res) => {
    if (req.session.user) {
        res.json({ message: 'Session active', user: req.session.user });
    } else {
        res.status(401).json({ message: 'No active session' });
    }
};