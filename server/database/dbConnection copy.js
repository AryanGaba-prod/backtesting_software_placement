// Note the modern 'import' syntax allowed by "type": "module"
import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

// const pool = mysql.createPool({
//   host: process.env.DB_HOST,
//   user: process.env.DB_USER,
//   password: process.env.DB_PASSWORD,
//   database: process.env.DB_NAME,
//   waitForConnections: true,
//   connectionLimit: 10,
//   queueLimit: 0,
//   idleTimeout: 10000,
//   maxInboundSlices: 5000
// });

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  connectionLimit: 10,
  waitForConnections: true,
  queueLimit: 50, // Limits how many users can wait in line

  // 1. How long to wait trying to establish a brand-new connection to MySQL (in milliseconds)
  connectTimeout: 10000, 

  // 3. Automatically disconnects connections that have been sitting completely idle
  idleTimeout: 30000, 
});

export const initializeTables = async () => {
  try {
    console.log("🔄 Syncing database tables...");

    // 1. Create Users Table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(50) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        status ENUM('pending', 'active', 'suspended') DEFAULT 'pending',
        role ENUM('user', 'admin') DEFAULT 'user',
        refresh_token TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS user_otps (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT UNIQUE NOT NULL,
        otp_hash VARCHAR(64) NOT NULL,
        otp_expires_at TIMESTAMP NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);

    // await pool.query(`
    //   CREATE TABLE IF NOT EXISTS user_sessions (
    //     id INT AUTO_INCREMENT PRIMARY KEY,
    //     user_id INT NOT NULL,
    //     refresh_token VARCHAR(512) NOT NULL, -- Increased size to safely store signed JWTs
    //     ip_address VARCHAR(45) DEFAULT NULL,  -- Accommodates both IPv4 and longer IPv6 addresses
    //     user_agent TEXT DEFAULT NULL,          -- Stores the full browser/device description string
    //     is_revoked BOOLEAN DEFAULT FALSE,     -- Allows security systems to force-kill a single session
    //     expires_at TIMESTAMP NOT NULL,         -- Matches the exact expiration of the Refresh JWT
    //     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    //     updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    //     FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    //   )
    // `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS user_sessions (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        refresh_token VARCHAR(512) NOT NULL,
        ip_address VARCHAR(45) NOT NULL,        -- Changed to NOT NULL to ensure reliable fingerprinting
        user_agent VARCHAR(255) NOT NULL,      -- Changed from TEXT to VARCHAR(255) to support the UNIQUE index
        is_revoked BOOLEAN DEFAULT FALSE,
        expires_at TIMESTAMP NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        
        -- ⚡ THE STRATEGIC SAFEGUARD: The Unique Composite Key
        CONSTRAINT unique_device_session UNIQUE (user_id, ip_address, user_agent)
      )
    `);

    console.log("✅ All database tables verified/created successfully!");
  } catch (error) {
    console.error("❌ Error initializing database tables:", error.message);
    throw error;
  }
};

export default pool;
