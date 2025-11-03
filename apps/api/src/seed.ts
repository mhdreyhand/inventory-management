// apps/api/src/seed.ts

// Hapus import bcryptjs, kita tidak membutuhkannya lagi
import { AppDataSource } from './database/datasource';
import { User, RoleEnum } from './database/entity/user.entity'; // <-- PERUBAHAN DI SINI

async function runSeed() {
  console.log('Menjalankan seeder...');

  // Inisialisasi koneksi database
  try {
    await AppDataSource.initialize();
    console.log('Koneksi database berhasil.');
  } catch (error) {
    console.error('Error koneksi database:', error);
    return;
  }

  // Dapatkan repository User
  const userRepository = AppDataSource.getRepository(User);

  // === DATA USER BARU (EDIT INI JIKA PERLU) ===
  const email = 'admin@example.com';
  const username = 'admin';
  const password = 'password123'; // <-- PERUBAHAN DI SINI: Gunakan password PLAIN TEXT
  const name = 'Admin Utama';
  const role = RoleEnum.ADMIN; // <-- PERUBAHAN DI SINI: Gunakan Enum
  // ==================================

  // Cek apakah user sudah ada
  const userExists = await userRepository.findOneBy({ email: email });
  if (userExists) {
    console.log(`User dengan email ${email} sudah ada.`);
    await AppDataSource.destroy();
    return;
  }

  // Buat user baru
  try {
    // HAPUS hashedPassword, kita kirim password asli
    const newUser = userRepository.create({
      email: email,
      username: username,
      password: password, // <-- Kirim password plain text
      name: name,
      role: role, // <-- Kirim role sebagai Enum
    });

    // Saat .save() dipanggil, hook @BeforeInsert akan otomatis me-hash password-nya
    await userRepository.save(newUser);
    
    console.log('=============================================');
    console.log('✅ User admin berhasil dibuat!');
    console.log(`   Email: ${email}`);
    console.log(`   Password: ${password} (ini password aslimu untuk login)`);
    console.log('=============================================');

  } catch (error) {
    console.error('Gagal membuat user:', error);
  } finally {
    // Tutup koneksi
    await AppDataSource.destroy();
    console.log('Koneksi database ditutup.');
  }
}

runSeed();