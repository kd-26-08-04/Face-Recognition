// server/db.js
const mongoose = require('mongoose');

// Try to load .env if present (non-fatal if dotenv is not installed).
// We attempt this unconditionally so a local .env works even when NODE_ENV=production
try {
  require('dotenv').config();
} catch (e) {
  // ignore - dotenv is optional; user can set MONGO_URI in their environment
}

/**
 * Connect to MongoDB (you can change the URI later)
 */
const connectDB = async () => {
  try {
    // Allow database name to be configured, default to 'adminlogin' to match existing collection
    const dbName = process.env.DB_NAME || 'adminlogin';
    let mongoUri = process.env.MONGO_URI || `mongodb://127.0.0.1:27017/${dbName}`;
    
    // If MONGO_URI is provided but doesn't include database, append the dbName
    if (process.env.MONGO_URI && !process.env.MONGO_URI.split('?')[0].endsWith(dbName)) {
      mongoUri = process.env.MONGO_URI.replace(/\/?(\?|$)/, `/${dbName}$1`);
    }

    await mongoose.connect(mongoUri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    if (process.env.MONGO_URI) {
      // log that MONGO_URI was used, but avoid printing the full secret
      const m = process.env.MONGO_URI;
      const preview = m.length > 24 ? m.slice(0, 12) + '...' + m.slice(-8) : m;
      console.log(`MongoDB connected to database '${dbName}' (using MONGO_URI) —`, preview);
    } else {
      console.log(`MongoDB connected to database '${dbName}' (using localhost)`);
    }
  } catch (err) {
    console.error('MongoDB connection error:', err);
    // Don't exit the whole process — allow the server to start so the
    // front-end (model loading, static files) can be tested even when
    // MongoDB is not available locally. The app will still log DB errors.
    // If you want to fail-fast in production, change this behavior.
    return;
  }
};

/**
 * User schema – stores email + 128-d face descriptor
 */
const UserSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  descriptor: {
    type: [Number],   // Float32Array → plain JS array
    required: true,
    validate: {
      validator: arr => arr.length === 128,
      message: 'Descriptor must contain exactly 128 values',
    },
  },
}, { timestamps: true });

const User = mongoose.model('User', UserSchema);

module.exports = { connectDB, User };