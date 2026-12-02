const pool = require('./db');

async function seedSuperAdmin() {
  try {
    // Check if superadmin already exists
    const existing = await pool.query(
      "SELECT id FROM users WHERE role = 'superadmin' LIMIT 1"
    );

    if (existing.rows.length > 0) {
      console.log('Superadmin already exists, skipping seed');
      return;
    }

    // Create default superadmin
    // Note: Firebase auth will be linked on first login
    await pool.query(
      `INSERT INTO users (email, full_name, role)
       VALUES ($1, $2, $3)
       ON CONFLICT (email) DO UPDATE SET role = 'superadmin'`,
      ['steven@andalanrapisejahtera.com', 'Steven Nathanael', 'superadmin']
    );

    console.log('✓ Superadmin seeded: steven@andalanrapisejahtera.com');
  } catch (err) {
    console.error('Seed superadmin error:', err);
  }
}

module.exports = seedSuperAdmin;
