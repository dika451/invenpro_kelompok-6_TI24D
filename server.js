require('dotenv').config();
const path = require('path');
const crypto = require('crypto');
const express = require('express');
const cors = require('cors');
const multer = require('multer');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const { User, Barang, Transaksi, Distributor, Peminjaman, ActivityLog } = require('./models');

const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/invenpro';
const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

if (!JWT_SECRET) {
  console.error('JWT_SECRET belum diisi. Salin .env.example menjadi .env lalu isi nilainya.');
  process.exit(1);
}

const app = express();
app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
// Front-end React hasil build (client/dist). Jalankan `npm run build` sekali sebelum `npm start`.
const DIST = path.join(__dirname, 'client', 'dist');
app.use(express.static(DIST));

// ---------- Helper ----------
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

async function catat(user, aktivitas, detail = '') {
  try {
    await ActivityLog.create({
      user_id: user._id || user.id,
      nama_pengguna: user.nama || user.email || 'Pengguna',
      aktivitas,
      detail
    });
  } catch (err) {
    console.error('Gagal mencatat aktivitas:', err.message);
  }
}

function buatKodeBarang() {
  const t = new Date();
  const tgl = [
    String(t.getFullYear()).slice(-2),
    String(t.getMonth() + 1).padStart(2, '0'),
    String(t.getDate()).padStart(2, '0')
  ].join('');
  return `INV-${tgl}-${crypto.randomBytes(3).toString('hex').slice(0, 4).toUpperCase()}`;
}

// ---------- Auth middleware ----------
const auth = wrap(async (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ message: 'Silakan login terlebih dahulu.' });
  let payload;
  try {
    payload = jwt.verify(token, JWT_SECRET);
  } catch {
    return res.status(401).json({ message: 'Sesi tidak valid atau sudah berakhir.' });
  }
  const user = await User.findById(payload.id);
  if (!user) return res.status(401).json({ message: 'Pengguna tidak ditemukan.' });
  req.user = user;
  next();
});

const hanyaAdmin = (req, res, next) =>
  req.user.role === 'admin' ? next() : res.status(403).json({ message: 'Hanya Admin yang dapat mengakses fitur ini.' });

// ---------- Upload foto ----------
const upload = multer({
  storage: multer.diskStorage({
    destination: path.join(__dirname, 'uploads'),
    filename: (req, file, cb) => {
      const ext = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' }[file.mimetype];
      cb(null, `${Date.now()}-${crypto.randomUUID()}${ext}`);
    }
  }),
  limits: { fileSize: 3 * 1024 * 1024 },
  fileFilter: (req, file, cb) =>
    ['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)
      ? cb(null, true)
      : cb(new Error('Format foto harus JPG, PNG, atau WEBP.'))
});

// ---------- Auth ----------
app.post('/api/auth/login', wrap(async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: 'Email atau password salah.' });
  }
  const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
  await catat(user, 'Login', 'Masuk ke sistem');
  res.json({ token, user: user.toJSON() });
}));

app.get('/api/auth/me', auth, (req, res) => res.json(req.user.toJSON()));

app.post('/api/auth/logout', auth, wrap(async (req, res) => {
  await catat(req.user, 'Logout', 'Keluar dari sistem');
  res.json({ ok: true });
}));

// ---------- Barang ----------
app.get('/api/barang', auth, wrap(async (req, res) => {
  res.json(await Barang.find().sort({ _id: 1 }));
}));

function ambilFieldBarang(body) {
  return {
    nama: String(body.nama || '').trim(),
    kategori: body.kategori,
    stok: Number(body.stok),
    harga: Number(body.harga || 0),
    lokasi: String(body.lokasi || '').trim(),
    tanggal_masuk: body.tanggal_masuk || new Date().toISOString().slice(0, 10),
    kondisi: body.kondisi || 'Baik',
    foto_url: body.foto_url || null
  };
}

app.post('/api/barang', auth, wrap(async (req, res) => {
  const data = ambilFieldBarang(req.body);
  if (!data.nama || !Number.isInteger(data.stok) || data.stok < 1 || !(data.harga >= 0)) {
    return res.status(400).json({ message: 'Periksa kembali nama, kategori, stok, dan harga barang.' });
  }
  const barang = await Barang.create({ ...data, kode_barang: buatKodeBarang() });
  await catat(req.user, 'Menambahkan Barang', `Menambahkan barang ${barang.nama} dengan kode ${barang.kode_barang}`);
  res.status(201).json(barang);
}));

app.put('/api/barang/:id', auth, wrap(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'ID tidak valid.' });
  const data = ambilFieldBarang(req.body);
  if (!data.nama || !Number.isInteger(data.stok) || data.stok < 1 || !(data.harga >= 0)) {
    return res.status(400).json({ message: 'Periksa kembali nama, kategori, stok, dan harga barang.' });
  }
  const barang = await Barang.findByIdAndUpdate(req.params.id, data, { new: true, runValidators: true });
  if (!barang) return res.status(404).json({ message: 'Barang tidak ditemukan.' });
  await catat(req.user, 'Mengedit Barang', `Memperbarui data barang ${barang.nama}`);
  res.json(barang);
}));

app.delete('/api/barang/:id', auth, hanyaAdmin, wrap(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'ID tidak valid.' });
  const barangAktif = await Peminjaman.exists({ barang_id: req.params.id, status: { $ne: 'Selesai' } });
  if (barangAktif) return res.status(409).json({ message: 'Barang masih memiliki peminjaman aktif dan tidak dapat dihapus.' });
  const barang = await Barang.findByIdAndDelete(req.params.id);
  if (!barang) return res.status(404).json({ message: 'Barang tidak ditemukan.' });
  await catat(req.user, 'Menghapus Barang', `Menghapus barang ${barang.nama}`);
  res.json({ ok: true });
}));

app.post('/api/upload', auth, upload.single('foto'), (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'File foto tidak ditemukan.' });
  res.status(201).json({ url: `/uploads/${req.file.filename}` });
});

// ---------- Transaksi stok ----------
app.get('/api/transaksi', auth, wrap(async (req, res) => {
  const limit = Math.min(Number(req.query.limit) || 0, 1000);
  let q = Transaksi.find().sort({ created_at: -1 });
  if (limit) q = q.limit(limit);
  res.json(await q);
}));

app.post('/api/transaksi', auth, wrap(async (req, res) => {
  const { barang_id, jenis } = req.body;
  const jumlah = Number(req.body.jumlah);
  const keterangan = String(req.body.keterangan || '').trim().slice(0, 250) || null;
  const kondisiBarang = ['Baik', 'Perlu Perbaikan', 'Rusak'].includes(req.body.kondisi_barang) ? req.body.kondisi_barang : 'Baik';
  const distributorId = req.body.distributor_id && mongoose.isValidObjectId(req.body.distributor_id) ? req.body.distributor_id : null;

  if (!mongoose.isValidObjectId(barang_id) || !['masuk', 'keluar'].includes(jenis) || !Number.isInteger(jumlah) || jumlah < 1) {
    return res.status(400).json({ message: 'Periksa kembali barang, jenis transaksi, dan jumlah.' });
  }

  // Update atomik: untuk stok keluar hanya berhasil jika stok mencukupi
  const filter = { _id: barang_id };
  if (jenis === 'keluar') filter.stok = { $gte: jumlah };
  const barang = await Barang.findOneAndUpdate(
    filter,
    { $inc: { stok: jenis === 'masuk' ? jumlah : -jumlah } },
    { new: true }
  );

  if (!barang) {
    const ada = await Barang.exists({ _id: barang_id });
    return res.status(ada ? 400 : 404).json({
      message: ada ? 'Stok tidak mencukupi untuk transaksi keluar.' : 'Barang tidak ditemukan.'
    });
  }

  let distributor = null;
  if (jenis === 'masuk' && distributorId) {
    distributor = await Distributor.findById(distributorId);
    if (!distributor) {
      await Barang.updateOne({ _id: barang._id }, { $inc: { stok: -jumlah } });
      return res.status(404).json({ message: 'Distributor tidak ditemukan.' });
    }
  }

  if (jenis === 'masuk' && kondisiBarang !== 'Baik') {
    await Barang.updateOne({ _id: barang._id }, { $set: { kondisi: kondisiBarang } });
  }

  let transaksi;
  try {
    transaksi = await Transaksi.create({
      barang_id: barang._id,
      nama_barang: barang.nama,
      jenis, jumlah, keterangan, kondisi_barang: kondisiBarang,
      distributor_id: distributor?._id || null,
      distributor_nama: distributor?.nama || '',
      user_id: req.user._id
    });
  } catch (err) {
    // Kembalikan stok jika pencatatan transaksi gagal
    await Barang.updateOne({ _id: barang._id }, { $inc: { stok: jenis === 'masuk' ? -jumlah : jumlah } });
    throw err;
  }

  await catat(
    req.user,
    jenis === 'masuk' ? 'Stok Masuk' : 'Stok Keluar',
    `${jenis === 'masuk' ? 'Menambahkan' : 'Mengurangi'} stok ${barang.nama} sebanyak ${jumlah} unit. Keterangan: ${keterangan || '-'}`
  );
  res.status(201).json(transaksi);
}));


// ---------- Distributor ----------
app.get('/api/distributors', auth, wrap(async (req, res) => {
  res.json(await Distributor.find().sort({ nama: 1 }));
}));

app.post('/api/distributors', auth, wrap(async (req, res) => {
  const nama = String(req.body.nama || '').trim();
  if (!nama) return res.status(400).json({ message: 'Nama distributor wajib diisi.' });
  const distributor = await Distributor.create({
    nama,
    kontak: String(req.body.kontak || '').trim(),
    email: String(req.body.email || '').trim(),
    alamat: String(req.body.alamat || '').trim(),
    catatan: String(req.body.catatan || '').trim()
  });
  await catat(req.user, 'Menambahkan Distributor', `Menambahkan distributor ${distributor.nama}`);
  res.status(201).json(distributor);
}));

app.put('/api/distributors/:id', auth, wrap(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'ID distributor tidak valid.' });
  const nama = String(req.body.nama || '').trim();
  if (!nama) return res.status(400).json({ message: 'Nama distributor wajib diisi.' });
  const distributor = await Distributor.findByIdAndUpdate(req.params.id, {
    nama, kontak: String(req.body.kontak || '').trim(),
    email: String(req.body.email || '').trim(),
    alamat: String(req.body.alamat || '').trim(),
    catatan: String(req.body.catatan || '').trim()
  }, { new: true, runValidators: true });
  if (!distributor) return res.status(404).json({ message: 'Distributor tidak ditemukan.' });
  await catat(req.user, 'Mengubah Distributor', `Memperbarui distributor ${distributor.nama}`);
  res.json(distributor);
}));

app.delete('/api/distributors/:id', auth, hanyaAdmin, wrap(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'ID distributor tidak valid.' });
  const distributor = await Distributor.findByIdAndDelete(req.params.id);
  if (!distributor) return res.status(404).json({ message: 'Distributor tidak ditemukan.' });
  await catat(req.user, 'Menghapus Distributor', `Menghapus distributor ${distributor.nama}`);
  res.json({ ok: true });
}));

// ---------- Peminjaman dan pengembalian ----------
app.get('/api/peminjaman', auth, wrap(async (req, res) => {
  const filter = req.query.status === 'aktif'
    ? { status: { $ne: 'Selesai' } }
    : {};
  res.json(await Peminjaman.find(filter).sort({ created_at: -1 }));
}));

app.post('/api/peminjaman', auth, wrap(async (req, res) => {
  const { barang_id } = req.body;
  const jumlah = Number(req.body.jumlah);
  const namaPeminjam = String(req.body.nama_peminjam || '').trim();
  const lokasi = String(req.body.lokasi_peminjaman || '').trim();
  if (!mongoose.isValidObjectId(barang_id) || !Number.isInteger(jumlah) || jumlah < 1 || !namaPeminjam || !lokasi) {
    return res.status(400).json({ message: 'Barang, jumlah, nama peminjam, dan lokasi wajib diisi dengan benar.' });
  }
  const barang = await Barang.findOneAndUpdate(
    { _id: barang_id, stok: { $gte: jumlah }, kondisi: { $ne: 'Rusak' } },
    { $inc: { stok: -jumlah } },
    { new: true }
  );
  if (!barang) {
    const ada = await Barang.findById(barang_id);
    return res.status(ada ? 400 : 404).json({
      message: !ada ? 'Barang tidak ditemukan.' : (ada.kondisi === 'Rusak' ? 'Barang dalam kondisi rusak dan tidak dapat dipinjam.' : 'Stok tersedia tidak mencukupi.')
    });
  }
  try {
    const peminjaman = await Peminjaman.create({
      barang_id: barang._id, nama_barang: barang.nama, kode_barang: barang.kode_barang,
      jumlah, nama_peminjam: namaPeminjam,
      identitas_peminjam: String(req.body.identitas_peminjam || '').trim(),
      unit_peminjam: String(req.body.unit_peminjam || '').trim(),
      lokasi_peminjaman: lokasi,
      tanggal_pinjam: req.body.tanggal_pinjam ? new Date(req.body.tanggal_pinjam) : new Date(),
      tanggal_jatuh_tempo: req.body.tanggal_jatuh_tempo ? new Date(req.body.tanggal_jatuh_tempo) : null,
      user_id: req.user._id
    });
    await catat(req.user, 'Peminjaman Barang', `${namaPeminjam} meminjam ${jumlah} ${barang.nama}; lokasi: ${lokasi}`);
    return res.status(201).json(peminjaman);
  } catch (err) {
    await Barang.updateOne({ _id: barang._id }, { $inc: { stok: jumlah } });
    throw err;
  }
}));

app.post('/api/peminjaman/:id/kembali', auth, wrap(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'ID peminjaman tidak valid.' });
  const peminjaman = await Peminjaman.findById(req.params.id);
  if (!peminjaman) return res.status(404).json({ message: 'Data peminjaman tidak ditemukan.' });
  const sisa = peminjaman.jumlah - peminjaman.jumlah_kembali;
  const jumlah = Number(req.body.jumlah);
  const kondisi = req.body.kondisi;
  if (!Number.isInteger(jumlah) || jumlah < 1 || jumlah > sisa || !['Baik', 'Perlu Perbaikan', 'Rusak'].includes(kondisi)) {
    return res.status(400).json({ message: `Jumlah pengembalian harus 1 sampai ${sisa} dan kondisi barang harus dipilih.` });
  }
  const barang = await Barang.findById(peminjaman.barang_id);
  if (!barang) return res.status(404).json({ message: 'Data barang sudah tidak ditemukan.' });

  peminjaman.jumlah_kembali += jumlah;
  peminjaman.riwayat_pengembalian.push({
    jumlah, kondisi,
    catatan: String(req.body.catatan || '').trim().slice(0, 250),
    tanggal_kembali: new Date(),
    petugas_id: req.user._id,
    nama_petugas: req.user.nama
  });
  peminjaman.status = peminjaman.jumlah_kembali >= peminjaman.jumlah
    ? 'Selesai' : 'Dikembalikan Sebagian';
  await peminjaman.save();

  // Hanya unit yang kembali dalam kondisi baik masuk lagi ke stok tersedia.
  if (kondisi === 'Baik') {
    await Barang.updateOne({ _id: barang._id }, { $inc: { stok: jumlah } });
  } else {
    await Barang.updateOne({ _id: barang._id }, { $set: { kondisi } });
  }
  await catat(req.user, 'Pengembalian Barang', `${peminjaman.nama_peminjam} mengembalikan ${jumlah} ${peminjaman.nama_barang}; kondisi: ${kondisi}`);
  res.json(peminjaman);
}));

// ---------- Manajemen pengguna (Admin) ----------
app.get('/api/users', auth, hanyaAdmin, wrap(async (req, res) => {
  res.json(await User.find().sort({ created_at: -1 }));
}));

app.post('/api/users', auth, hanyaAdmin, wrap(async (req, res) => {
  const { nama, email, password, role } = req.body;
  if (!nama || !email || !password || String(password).length < 6) {
    return res.status(400).json({ message: 'Nama, email, dan password (min. 6 karakter) wajib diisi.' });
  }
  if (await User.exists({ email: String(email).toLowerCase() })) {
    return res.status(409).json({ message: 'Email sudah terdaftar.' });
  }
  const user = await User.create({
    nama, email,
    password: await bcrypt.hash(String(password), 10),
    role: role === 'admin' ? 'admin' : 'petugas'
  });
  await catat(req.user, 'Menambahkan Pengguna', `Menambahkan pengguna ${user.email}`);
  res.status(201).json(user);
}));

app.patch('/api/users/:id/role', auth, hanyaAdmin, wrap(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'ID tidak valid.' });
  if (String(req.user._id) === req.params.id) {
    return res.status(400).json({ message: 'Tidak dapat mengubah hak akses akun sendiri.' });
  }
  if (!['admin', 'petugas'].includes(req.body.role)) {
    return res.status(400).json({ message: 'Role tidak valid.' });
  }
  const user = await User.findByIdAndUpdate(req.params.id, { role: req.body.role }, { new: true });
  if (!user) return res.status(404).json({ message: 'Pengguna tidak ditemukan.' });
  await catat(req.user, 'Mengubah Hak Akses', `Mengubah hak akses ${user.email} menjadi ${user.role}`);
  res.json(user);
}));

// ---------- Activity log (Admin) ----------
app.get('/api/activity', auth, hanyaAdmin, wrap(async (req, res) => {
  res.json(await ActivityLog.find().sort({ created_at: -1 }).limit(100));
}));

// ---------- Error handler ----------
app.use('/api', (req, res) => res.status(404).json({ message: 'Endpoint tidak ditemukan.' }));
// Selain /api dan /uploads, kirim index.html milik React.
app.get(/^\/(?!api\/|uploads\/).*/, (req, res, next) => {
  res.sendFile(path.join(DIST, 'index.html'), (err) => {
    if (err) res.status(404).send('Front-end belum di-build. Jalankan: npm run build');
  });
});

app.use((err, req, res, next) => {
  console.error(err);
  if (err instanceof multer.MulterError) {
    return res.status(400).json({ message: err.code === 'LIMIT_FILE_SIZE' ? 'Ukuran foto maksimal 3 MB.' : err.message });
  }
  if (err.name === 'ValidationError') return res.status(400).json({ message: err.message });
  res.status(err.status || 500).json({ message: err.message || 'Terjadi kesalahan pada server.' });
});

mongoose.connect(MONGODB_URI)
  .then(() => {
    console.log('Terhubung ke MongoDB');
    app.listen(PORT, () => console.log(`InvenPro berjalan di http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error('Gagal terhubung ke MongoDB:', err.message);
    process.exit(1);
  });
