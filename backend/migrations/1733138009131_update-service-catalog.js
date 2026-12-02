exports.up = (pgm) => {
  // Clear existing catalog
  pgm.sql('DELETE FROM service_catalog');

  // Insert updated catalog (jasa only, client brings parts)
  pgm.sql(`
    INSERT INTO service_catalog (name, description, category, base_price, specifications) VALUES
    ('Jasa Rakit Server Basic', 'Jasa perakitan server entry-level (parts dari client)', 'Server Assembly', 1500000, '{"scope": "Assembly, instalasi OS, konfigurasi dasar", "duration": "1-2 hari kerja", "os_included": "Linux/Windows Server setup", "testing": "Full system stress test", "warranty": "30 hari garansi jasa"}'),
    ('Jasa Rakit Server Mid-Range', 'Jasa perakitan server menengah dengan konfigurasi advanced (parts dari client)', 'Server Assembly', 2500000, '{"scope": "Assembly, OS setup, RAID config, network setup", "duration": "2-3 hari kerja", "raid_setup": "RAID 1/5/10 configuration", "optimization": "Performance tuning & monitoring setup", "warranty": "60 hari garansi jasa"}'),
    ('Jasa Rakit Server High-End', 'Jasa perakitan server enterprise dengan full setup (parts dari client)', 'Server Assembly', 4500000, '{"scope": "Assembly, OS, RAID, virtualization, network, security", "duration": "3-5 hari kerja", "virtualization": "VMware/Proxmox/Hyper-V setup", "security": "Firewall rules, SSL certificates, backup automation", "warranty": "90 hari garansi jasa"}'),
    ('Setup Network Infrastructure', 'Instalasi dan konfigurasi network switch, router, dan firewall', 'Network Setup', 3000000, '{"includes": "Managed switch setup, VLAN config, firewall rules", "equipment": "Compatible dengan Cisco, Ubiquiti, MikroTik", "duration": "2-3 hari kerja", "support": "30 hari gratis remote support"}'),
    ('Migrasi Data & System', 'Migrasi data dari server lama ke server baru dengan downtime minimal', 'Migration Service', 3500000, '{"scope": "Database, file system, aplikasi", "method": "Rsync, DB dump/restore, aplikasi containerization", "downtime": "Dijadwalkan di luar jam kerja", "verification": "Full data integrity check"}'),
    ('Maintenance Contract 6 Bulan', 'Kontrak maintenance rutin server dan infrastruktur IT selama 6 bulan', 'Maintenance', 4200000, '{"visits": "1x per bulan on-site check", "monitoring": "24/7 remote monitoring", "response": "SLA 4 jam untuk critical issue", "coverage": "Hardware, OS, network, backup verification"}')
  `);
};

exports.down = (pgm) => {
  // Rollback: clear catalog
  pgm.sql('DELETE FROM service_catalog');
};
