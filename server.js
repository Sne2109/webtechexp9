// Import required modules
const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const session = require('express-session');
const bodyParser = require('body-parser');
const path = require('path');
const User = require('./models/User');

// Load environment variables
dotenv.config();

const app = express();

// Middleware setup
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Session setup
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: true,
}));

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ MongoDB Connected Successfully'))
  .catch(err => console.log('❌ MongoDB Connection Error:', err));

// Routes
// Home route
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

// Registration route
app.post('/register', async (req, res) => {
  const { full_name, email, username, password, confirm_password } = req.body;

  // Check if passwords match
  if (password !== confirm_password) {
    return res.send('<h2 style="color:red;text-align:center;">❌ Passwords do not match</h2>');
  }

  try {
    // Check if email or username already exists
    const existingUser = await User.findOne({ $or: [{ email }, { username }] });
    if (existingUser) {
      return res.send('<h2 style="color:red;text-align:center;">❌ Username or Email already exists</h2>');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Save new user
    const newUser = new User({
      full_name,
      email,
      username,
      password: hashedPassword,
    });

    await newUser.save();
    res.redirect('/registration_success.html');
  } catch (err) {
    console.error(err);
    res.send('<h2 style="color:red;text-align:center;">❌ Error during registration. Please try again.</h2>');
  }
});

// Login route
app.post('/login', async (req, res) => {
  const { username, password } = req.body;

  try {
    // Check user by username or email
    const user = await User.findOne({
      $or: [{ email: username }, { username: username }]
    });

    if (!user) {
      return res.send('<h2 style="color:red;text-align:center;">❌ User not found</h2>');
    }

    // Compare password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.send('<h2 style="color:red;text-align:center;">❌ Invalid password</h2>');
    }

    // Store session
    req.session.user = user;
    res.redirect('/welcome.html');
  } catch (err) {
    console.error(err);
    res.send('<h2 style="color:red;text-align:center;">❌ Login error. Please try again.</h2>');
  }
});

// Logout route
app.get('/logout', (req, res) => {
  req.session.destroy(err => {
    if (err) {
      console.log(err);
      return res.send('<h2 style="color:red;text-align:center;">❌ Error logging out</h2>');
    }
    res.redirect('/login.html');
  });
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
