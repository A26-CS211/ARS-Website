exports.up = (pgm) => {
  // Clear existing catalog
  pgm.sql('DELETE FROM service_catalog');

  // Insert single service
  pgm.sql(`
    INSERT INTO service_catalog (name, description, category, base_price, specifications) VALUES
    ('Jasa Rakit Server', 'Jasa perakitan dan konfigurasi server (parts dari client)', 'Server Assembly', 2000000, '{"scope": "Assembly, instalasi OS, konfigurasi sistem", "duration": "2-3 hari kerja", "os_included": "Linux/Windows Server setup", "raid_setup": "RAID configuration (jika diperlukan)", "network_setup": "Basic network configuration", "testing": "Full system stress test", "warranty": "60 hari garansi jasa"}'),
    ('Setup Network Infrastructure', 'Instalasi dan konfigurasi network switch, router, dan firewall', 'Network Setup', 3000000, '{"includes": "Managed switch setup, VLAN config, firewall rules", "equipment": "Compatible dengan Cisco, Ubiquiti, MikroTik", "duration": "2-3 hari kerja", "support": "30 hari gratis remote support"}'),
    ('Migrasi Data & System', 'Migrasi data dari server lama ke server baru dengan downtime minimal', 'Migration Service', 3500000, '{"scope": "Database, file system, aplikasi", "method": "Rsync, DB dump/restore, aplikasi containerization", "downtime": "Dijadwalkan di luar jam kerja", "verification": "Full data integrity check"}'),
    ('Maintenance Contract 6 Bulan', 'Kontrak maintenance rutin server dan infrastruktur IT selama 6 bulan', 'Maintenance', 4200000, '{"visits": "1x per bulan on-site check", "monitoring": "24/7 remote monitoring", "response": "SLA 4 jam untuk critical issue", "coverage": "Hardware, OS, network, backup verification"}')
  `);
};

exports.down = (pgm) => {
  pgm.sql('DELETE FROM service_catalog');
};
