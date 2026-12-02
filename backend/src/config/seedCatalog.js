const pool = require('./db');

async function seedServiceCatalog() {
  try {
    const existing = await pool.query('SELECT COUNT(*) FROM service_catalog');
    if (parseInt(existing.rows[0].count) > 0) {
      console.log('Service catalog already seeded');
      return;
    }

    const services = [
      {
        name: 'Jasa Rakit Server Basic',
        description: 'Jasa perakitan server entry-level (parts dari client)',
        category: 'Server Assembly',
        base_price: 1500000,
        specifications: {
          scope: 'Assembly, instalasi OS, konfigurasi dasar',
          duration: '1-2 hari kerja',
          os_included: 'Linux/Windows Server setup',
          testing: 'Full system stress test',
          warranty: '30 hari garansi jasa'
        }
      },
      {
        name: 'Jasa Rakit Server Mid-Range',
        description: 'Jasa perakitan server menengah dengan konfigurasi advanced (parts dari client)',
        category: 'Server Assembly',
        base_price: 2500000,
        specifications: {
          scope: 'Assembly, OS setup, RAID config, network setup',
          duration: '2-3 hari kerja',
          raid_setup: 'RAID 1/5/10 configuration',
          optimization: 'Performance tuning & monitoring setup',
          warranty: '60 hari garansi jasa'
        }
      },
      {
        name: 'Jasa Rakit Server High-End',
        description: 'Jasa perakitan server enterprise dengan full setup (parts dari client)',
        category: 'Server Assembly',
        base_price: 4500000,
        specifications: {
          scope: 'Assembly, OS, RAID, virtualization, network, security',
          duration: '3-5 hari kerja',
          virtualization: 'VMware/Proxmox/Hyper-V setup',
          security: 'Firewall rules, SSL certificates, backup automation',
          warranty: '90 hari garansi jasa'
        }
      },
      {
        name: 'Setup Network Infrastructure',
        description: 'Instalasi dan konfigurasi network switch, router, dan firewall',
        category: 'Network Setup',
        base_price: 3000000,
        specifications: {
          includes: 'Managed switch setup, VLAN config, firewall rules',
          equipment: 'Compatible dengan Cisco, Ubiquiti, MikroTik',
          duration: '2-3 hari kerja',
          support: '30 hari gratis remote support'
        }
      },
      {
        name: 'Migrasi Data & System',
        description: 'Migrasi data dari server lama ke server baru dengan downtime minimal',
        category: 'Migration Service',
        base_price: 3500000,
        specifications: {
          scope: 'Database, file system, aplikasi',
          method: 'Rsync, DB dump/restore, aplikasi containerization',
          downtime: 'Dijadwalkan di luar jam kerja',
          verification: 'Full data integrity check'
        }
      },
      {
        name: 'Maintenance Contract 6 Bulan',
        description: 'Kontrak maintenance rutin server dan infrastruktur IT selama 6 bulan',
        category: 'Maintenance',
        base_price: 4200000,
        specifications: {
          visits: '1x per bulan on-site check',
          monitoring: '24/7 remote monitoring',
          response: 'SLA 4 jam untuk critical issue',
          coverage: 'Hardware, OS, network, backup verification'
        }
      }
    ];

    for (const service of services) {
      await pool.query(
        `INSERT INTO service_catalog (name, description, category, base_price, specifications)
         VALUES ($1, $2, $3, $4, $5)`,
        [service.name, service.description, service.category, service.base_price, JSON.stringify(service.specifications)]
      );
    }

    console.log('Service catalog seeded successfully');
  } catch (err) {
    console.error('Seed catalog error:', err);
  }
}

module.exports = seedServiceCatalog;
