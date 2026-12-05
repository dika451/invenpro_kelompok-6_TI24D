require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { User } = require('./models');

(async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/invenpro');
    const email = (process.env.ADMIN_EMAIL || 'admin@invenpro.com').toLowerCase();
    const ada = await User.findOne({ email });
    if (ada) {
      console.log('Admin sudah ada:', email);
    } else {
      await User.create({
        nama: process.env.ADMIN_NAMA || 'Administrator',
        email,
        password: await bcrypt.hash(process.env.ADMIN_PASSWORD || 'admin123', 10),
        role: 'admin'
      });
      console.log('Admin berhasil dibuat:', email);
    }
  } catch (err) {
    console.error('Seed gagal:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
})();
