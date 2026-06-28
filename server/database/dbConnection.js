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
  let connection;
  try {
    console.log("🔄 Verifying MySQL database connection...");
    
    // 1. Test connection health directly (Ping)
    connection = await pool.getConnection();
    await connection.ping();
    console.log("⚡ Database connection established successfully!");

    console.log("🔄 Syncing database tables...");

    // 2. Create Users Table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(50) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        status ENUM('pending', 'active', 'suspended') DEFAULT 'pending',
        role ENUM('user', 'admin') DEFAULT 'user',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // 3. Create OTPs Table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS user_otps (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT UNIQUE NOT NULL,
        otp_hash VARCHAR(64) NOT NULL,
        otp_expires_at TIMESTAMP NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);

    // 4. Create Sessions Table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS user_sessions (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        refresh_token VARCHAR(512) NOT NULL,
        ip_address VARCHAR(45) NOT NULL,
        user_agent VARCHAR(255) NOT NULL,
        is_revoked BOOLEAN DEFAULT FALSE,
        expires_at TIMESTAMP NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        CONSTRAINT unique_device_session UNIQUE (user_id, ip_address, user_agent)
      )
    `);

    // 🔍 5. THE VERIFICATION CHECK: Query MySQL Metadata for Confirmation
    const [rows] = await connection.query(`
      SELECT TABLE_NAME 
      FROM INFORMATION_SCHEMA.TABLES 
      WHERE TABLE_SCHEMA = DATABASE()
    `);

    const createdTables = rows.map(row => row.TABLE_NAME);
    
    console.log("📋 Verified Tables in Database:", createdTables);
    console.log("✅ All database tables verified/created successfully!");

  } catch (error) {
    console.error("❌ Database Verification Failed:", error.message);
    throw error;
  } finally {
    // Always release the connection back to the pool
    if (connection) connection.release();
  }
};

export default pool;
