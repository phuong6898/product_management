const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const bcrypt = require('bcrypt');
const User = require('../models/user');

passport.serializeUser((user, done) => done(null, user._id));
passport.deserializeUser(async (id, done) => {
  try {
    const u = await User.findById(id);
    done(null, u);
  } catch (err) { done(err); }
});

passport.use(new LocalStrategy(async (username, password, done) => {
  try {
    const user = await User.findOne({ username });
    if (!user) return done(null, false, { message: 'Incorrect username.' });
    if (user.provider !== 'local') return done(null, false, { message: 'Use Google login.' });
    const match = await user.comparePassword(password);
    if (!match) return done(null, false, { message: 'Incorrect password.' });
    return done(null, user);
  } catch (err) { return done(err); }
}));

passport.use(new GoogleStrategy({
  clientID: process.env.GOOGLE_CLIENT_ID,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  callbackURL: 'http://localhost:3000/auth/google/callback'
}, async (accessToken, refreshToken, profile, done) => {
  try {
    console.log('Google OAuth callback:', profile.id, profile.displayName);
    console.log('Client ID being used:', process.env.GOOGLE_CLIENT_ID);
    console.log('Callback URL being used:', 'http://localhost:3000/auth/google/callback');
    
    let user = await User.findOne({ googleId: profile.id });
    
    if (!user) {
      const userData = {
        googleId: profile.id,
        name: profile.displayName || 'Google User',
        email: profile.emails && profile.emails[0] ? profile.emails[0].value : null,
        provider: 'google',
        role: 'customer',
        username: profile.emails && profile.emails[0] ? 
          profile.emails[0].value.split('@')[0] + '_' + Date.now() : 
          'user_' + Date.now(),
        isActive: true,
        permissions: {
          manageUsers: false,
          manageProducts: false,
          manageOrders: false,
          viewAnalytics: false
        }
      };
      
      if (!userData.email) {
        return done(new Error('Google account không có email'));
      }
      
      const existingUser = await User.findOne({ email: userData.email });
      if (existingUser) {
        return done(new Error('Email này đã được sử dụng bởi tài khoản khác'));
      }
      
      user = await User.create(userData);
      console.log('Created new Google user:', user._id);
    }
    
    return done(null, user);
  } catch (err) { 
    console.error('Google OAuth error:', err);
    done(err); 
  }
}));