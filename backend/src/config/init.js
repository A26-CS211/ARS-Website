const pool = require('./db');
const seedSuperAdmin = require('./seed');
const seedServiceCatalog = require('./seedCatalog');

async function initDB() {
  try {
    // Users table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        full_name VARCHAR(255),
        password_hash VARCHAR(255),
        firebase_uid VARCHAR(255) UNIQUE,
        role VARCHAR(50) DEFAULT 'user',
        status VARCHAR(20) DEFAULT 'active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await pool.query(`
      ALTER TABLE users
      ADD COLUMN IF NOT EXISTS status VARCHAR(20) DEFAULT 'active'
    `);
    await pool.query("UPDATE users SET status = 'active' WHERE status IS NULL");

    // Orders table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS orders (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        order_number VARCHAR(50) UNIQUE NOT NULL,
        item_name VARCHAR(255) NOT NULL,
        file_url VARCHAR(500),
        material VARCHAR(100),
        preset VARCHAR(100),
        infill INTEGER,
        pattern VARCHAR(50),
        status VARCHAR(50) DEFAULT 'pending',
        estimated_cost DECIMAL(10,2),
         actual_cost DECIMAL(10,2),
        estimated_time INTEGER,
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
         updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
      `);

    await pool.query(`ALTER TABLE orders ADD COLUMN IF NOT EXISTS service_id INTEGER`);
    await pool.query(`ALTER TABLE orders ADD COLUMN IF NOT EXISTS metadata JSONB`);
    await pool.query(`ALTER TABLE orders ADD COLUMN IF NOT EXISTS slice_job_id VARCHAR(80)`);

    // Invoices table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS invoices (
        id SERIAL PRIMARY KEY,
        order_id INTEGER REFERENCES orders(id) ON DELETE CASCADE,
        invoice_number VARCHAR(50) UNIQUE NOT NULL,
        amount DECIMAL(10,2) NOT NULL,
        status VARCHAR(50) DEFAULT 'unpaid',
        due_date DATE,
         paid_at TIMESTAMP,
         payment_proof_url VARCHAR(500),
         payment_proof_filename VARCHAR(255),
         payment_proof_mime_type VARCHAR(100),
         payment_proof_size INTEGER,
         payment_proof_data BYTEA,
         payment_note TEXT,
         verified_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
         verified_at TIMESTAMP,
         created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
      `);

    await pool.query(`ALTER TABLE invoices ADD COLUMN IF NOT EXISTS payment_proof_url VARCHAR(500)`);
    await pool.query(`ALTER TABLE invoices ADD COLUMN IF NOT EXISTS payment_proof_filename VARCHAR(255)`);
    await pool.query(`ALTER TABLE invoices ADD COLUMN IF NOT EXISTS payment_proof_mime_type VARCHAR(100)`);
    await pool.query(`ALTER TABLE invoices ADD COLUMN IF NOT EXISTS payment_proof_size INTEGER`);
    await pool.query(`ALTER TABLE invoices ADD COLUMN IF NOT EXISTS payment_proof_data BYTEA`);
    await pool.query(`ALTER TABLE invoices ADD COLUMN IF NOT EXISTS payment_note TEXT`);
    await pool.query(`ALTER TABLE invoices ADD COLUMN IF NOT EXISTS verified_by INTEGER REFERENCES users(id) ON DELETE SET NULL`);
    await pool.query(`ALTER TABLE invoices ADD COLUMN IF NOT EXISTS verified_at TIMESTAMP`);

    // Tickets table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS tickets (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        order_id INTEGER REFERENCES orders(id) ON DELETE SET NULL,
        ticket_number VARCHAR(50) UNIQUE NOT NULL,
        subject VARCHAR(255) NOT NULL,
        description TEXT,
        status VARCHAR(50) DEFAULT 'open',
        priority VARCHAR(50) DEFAULT 'normal',
        assigned_to INTEGER REFERENCES users(id) ON DELETE SET NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Service catalog table (jasa perakitan server)
    await pool.query(`
      CREATE TABLE IF NOT EXISTS service_catalog (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        description TEXT,
        category VARCHAR(100),
        base_price DECIMAL(10,2) NOT NULL,
        image_url VARCHAR(500),
        specifications JSONB,
        active BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Cart items table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS cart_items (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        item_type VARCHAR(50) NOT NULL,
        service_id INTEGER REFERENCES service_catalog(id) ON DELETE CASCADE,
        item_name VARCHAR(255) NOT NULL,
        price DECIMAL(10,2) NOT NULL,
        quantity INTEGER DEFAULT 1,
        metadata JSONB,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
      `);

    // Slicing jobs and files. Binary model data is kept in PostgreSQL; local
    // files are only temporary inputs/outputs while OrcaSlicer is running.
    await pool.query(`
      CREATE TABLE IF NOT EXISTS slice_jobs (
        id VARCHAR(80) PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        order_id INTEGER REFERENCES orders(id) ON DELETE SET NULL,
        original_filename VARCHAR(255) NOT NULL,
        input_mime_type VARCHAR(100),
        input_file BYTEA NOT NULL,
        output_filename VARCHAR(255) NOT NULL,
        output_mime_type VARCHAR(100) NOT NULL,
        output_file BYTEA NOT NULL,
        material VARCHAR(100) NOT NULL,
        preset VARCHAR(100) NOT NULL,
        infill INTEGER NOT NULL,
        pattern VARCHAR(50) NOT NULL,
        color VARCHAR(100),
        estimated_cost DECIMAL(10,2) NOT NULL,
        estimated_time_seconds DECIMAL(12,3) NOT NULL,
        estimated_time_minutes INTEGER NOT NULL,
        filament_used DECIMAL(10,2) NOT NULL,
        layer_count INTEGER NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await pool.query(`ALTER TABLE slice_jobs ADD COLUMN IF NOT EXISTS order_id INTEGER REFERENCES orders(id) ON DELETE SET NULL`);
    await pool.query(`ALTER TABLE slice_jobs ADD COLUMN IF NOT EXISTS model_count INTEGER`);
    await pool.query(`ALTER TABLE slice_jobs ADD COLUMN IF NOT EXISTS plate_count INTEGER`);

    // Addresses table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS addresses (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        label VARCHAR(100),
        full_name VARCHAR(255) NOT NULL,
        phone VARCHAR(50) NOT NULL,
        address_line1 VARCHAR(255) NOT NULL,
        address_line2 VARCHAR(255),
        city VARCHAR(100) NOT NULL,
        province VARCHAR(100) NOT NULL,
        postal_code VARCHAR(20) NOT NULL,
        is_default BOOLEAN DEFAULT false,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    console.log('DB initialized');

    // Seed superadmin
    await seedSuperAdmin();

    // Seed service catalog
    await seedServiceCatalog();
  } catch (err) {
    console.error('DB init error:', err);
  }
}

module.exports = initDB;
