const mongoose = require('mongoose');
const { Schema } = mongoose;

// Ubah _id -> id dan hapus __v supaya bentuk data sama seperti sebelumnya (Supabase)
const opsi = {
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  toJSON: {
    virtuals: true,
    versionKey: false,
    transform(doc, ret) {
      ret.id = String(ret._id);
      delete ret._id;
      return ret;
    }
  }
};

const User = mongoose.model('User', new Schema({
  nama: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },
  role: { type: String, enum: ['admin', 'petugas'], default: 'petugas' }
}, {
  ...opsi,
  toJSON: {
    ...opsi.toJSON,
    transform(doc, ret) {
      ret.id = String(ret._id);
      delete ret._id;
      delete ret.password;
      return ret;
    }
  }
}));

const Barang = mongoose.model('Barang', new Schema({
  kode_barang: { type: String, required: true, unique: true },
  nama: { type: String, required: true, trim: true, maxlength: 100 },
  kategori: { type: String, required: true, enum: ['Elektronik', 'ATK', 'Furnitur'] },
  stok: { type: Number, required: true, min: 0 },
  harga: { type: Number, default: 0, min: 0 },
  lokasi: { type: String, default: '', maxlength: 120 },
  tanggal_masuk: { type: String, default: '' },
  kondisi: { type: String, enum: ['Baik', 'Perlu Perbaikan', 'Rusak'], default: 'Baik' },
  foto_url: { type: String, default: null }
}, opsi));

const Transaksi = mongoose.model('Transaksi', new Schema({
  barang_id: { type: Schema.Types.ObjectId, ref: 'Barang', default: null },
  nama_barang: { type: String, default: '' },
  jenis: { type: String, enum: ['masuk', 'keluar'], required: true },
  jumlah: { type: Number, required: true, min: 1 },
  keterangan: { type: String, default: null, maxlength: 250 },
  kondisi_barang: { type: String, enum: ['Baik', 'Perlu Perbaikan', 'Rusak'], default: 'Baik' },
  distributor_id: { type: Schema.Types.ObjectId, ref: 'Distributor', default: null },
  distributor_nama: { type: String, default: '' },
  user_id: { type: Schema.Types.ObjectId, ref: 'User' }
}, opsi));

const Distributor = mongoose.model('Distributor', new Schema({
  nama: { type: String, required: true, trim: true, maxlength: 120 },
  kontak: { type: String, default: '', trim: true, maxlength: 80 },
  email: { type: String, default: '', trim: true, lowercase: true },
  alamat: { type: String, default: '', trim: true, maxlength: 300 },
  catatan: { type: String, default: '', trim: true, maxlength: 500 },
  aktif: { type: Boolean, default: true }
}, opsi));

const Peminjaman = mongoose.model('Peminjaman', new Schema({
  barang_id: { type: Schema.Types.ObjectId, ref: 'Barang', required: true },
  nama_barang: { type: String, required: true },
  kode_barang: { type: String, default: '' },
  jumlah: { type: Number, required: true, min: 1 },
  jumlah_kembali: { type: Number, default: 0, min: 0 },
  nama_peminjam: { type: String, required: true, trim: true, maxlength: 120 },
  identitas_peminjam: { type: String, default: '', trim: true, maxlength: 80 },
  unit_peminjam: { type: String, default: '', trim: true, maxlength: 120 },
  lokasi_peminjaman: { type: String, required: true, trim: true, maxlength: 160 },
  tanggal_pinjam: { type: Date, default: Date.now },
  tanggal_jatuh_tempo: { type: Date, default: null },
  status: { type: String, enum: ['Dipinjam', 'Dikembalikan Sebagian', 'Selesai'], default: 'Dipinjam' },
  riwayat_pengembalian: [{
    jumlah: { type: Number, min: 1 },
    kondisi: { type: String, enum: ['Baik', 'Perlu Perbaikan', 'Rusak'] },
    catatan: { type: String, default: '' },
    tanggal_kembali: { type: Date, default: Date.now },
    petugas_id: { type: Schema.Types.ObjectId, ref: 'User' },
    nama_petugas: { type: String, default: '' }
  }],
  user_id: { type: Schema.Types.ObjectId, ref: 'User' }
}, opsi));

const ActivityLog = mongoose.model('ActivityLog', new Schema({
  user_id: { type: Schema.Types.ObjectId, ref: 'User' },
  nama_pengguna: { type: String, default: 'Pengguna' },
  aktivitas: { type: String, required: true },
  detail: { type: String, default: '' }
}, opsi));

module.exports = { User, Barang, Transaksi, Distributor, Peminjaman, ActivityLog };
