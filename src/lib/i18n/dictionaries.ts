// Lightweight, dependency-free i18n. Flat dotted keys keep lookups and
// interpolation identical on the server and client. To add a locale, add an
// entry to `dictionaries` with the same keys as `en`.

export const LOCALES = ["en", "id"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "id";

export const LOCALE_LABELS: Record<Locale, string> = {
  en: "English",
  id: "Bahasa Indonesia",
};

const en = {
  // Navigation
  "nav.dashboard": "Dashboard",
  "nav.savings": "Savings",
  "nav.newEntry": "New entry",
  "nav.users": "Users",

  // Header / settings
  "header.settings": "Settings",
  "header.signOut": "Sign out",
  "settings.title": "Settings",
  "settings.language": "Language",
  "settings.languageHelp": "Choose the language for the app interface.",
  "settings.account": "Account",
  "settings.changePassword": "Change password",
  "settings.changePasswordHelp": "Update the password you sign in with.",
  "settings.close": "Close",

  // Roles
  "role.superadmin": "Superadmin",
  "role.admin": "Admin",
  "role.member": "Member",

  // Payment methods
  "via.cash": "Cash",
  "via.transfer": "Transfer",
  "via.transferLong": "Bank transfer",
  "via.ewallet": "E-wallet",

  // Dashboard
  "dashboard.groupLedger": "Group ledger",
  "dashboard.hi": "Hi, {name}",
  "dashboard.adminSubtitle": "Everything the group has saved, at a glance.",
  "dashboard.memberSubtitle": "Your savings with the group so far.",
  "dashboard.saveAsImage": "Save as image",
  "dashboard.groupTotalLabel": "Group total balance",
  "dashboard.summary": "{deposits} deposits · {members} members",
  "dashboard.perMember": "Per member",
  "dashboard.noMembers":
    "No members yet. Add members from the Users page, then record the first deposit.",
  "dashboard.memberLine": "{count} deposits · last {date}",
  "dashboard.inactive": "inactive",

  // Member detail
  "member.subtitle": "Every deposit recorded for {name}.",
  "member.totalLabel": "Total saved",
  "member.noDeposits": "No deposits recorded yet.",
  "member.back": "Back to dashboard",

  // Savings list
  "savings.title": "Savings",
  "savings.adminSubtitle": "Every deposit recorded for the group.",
  "savings.memberSubtitle": "Your recorded deposits.",
  "savings.import": "Import",
  "savings.recordDeposit": "Record deposit",

  // Savings table
  "table.searchPlaceholder": "Search member, note, amount…",
  "table.search": "Search",
  "table.filterByMember": "Filter by member",
  "table.filterByMethod": "Filter by payment method",
  "table.allMembers": "All members",
  "table.allMethods": "All methods",
  "table.fromDate": "From date",
  "table.toDate": "To date",
  "table.colMember": "Member",
  "table.colAmount": "Amount",
  "table.colDate": "Date",
  "table.colVia": "Via",
  "table.colNote": "Note",
  "table.summary": "{shown} of {total} entries",
  "table.excel": "Excel",
  "table.pdf": "PDF",
  "table.image": "Image",
  "table.noMatch":
    "No deposits match these filters. Clear a filter or record the first deposit.",
  "table.total": "Total",
  "table.edit": "Edit",
  "table.delete": "Delete",
  "table.deleteConfirm": "Delete this deposit? This can't be undone.",

  // Saving form
  "form.member": "Member",
  "form.chooseMember": "Choose a member…",
  "form.searchMember": "Search member…",
  "form.noMemberFound": "No member found",
  "form.amountIDR": "Amount (IDR)",
  "form.date": "Date",
  "form.receivedVia": "Received via",
  "form.noteOptional": "Note (optional)",
  "form.notePlaceholder": "e.g. arisan minggu ke-3",
  "form.saving": "Saving…",
  "form.saveChanges": "Save changes",
  "form.recordDeposit": "Record deposit",
  "form.cancel": "Cancel",

  // Record / edit / import pages
  "new.title": "Record deposit",
  "new.subtitle":
    "Log money received from a member - cash, transfer, or e-wallet.",
  "edit.title": "Edit deposit",
  "edit.subtitle": "Fix the amount, date, method, or member for this entry.",
  "import.title": "Import from Google Sheets",
  "import.subtitle": "Bulk-add deposits from a shared Google Sheet.",

  // Import form
  "importForm.sheetLink": "Google Sheets link",
  "importForm.urlHelpPre":
    "Paste the full URL from your browser. The tab currently open in the link (its ",
  "importForm.urlHelpPost": ") is the one imported.",
  "importForm.imported": "Imported {imported} of {total} rows.",
  "importForm.skippedHeader": "{count} row(s) skipped:",
  "importForm.row": "Row {n}",
  "importForm.importing": "Importing…",
  "importForm.importDeposits": "Import deposits",
  "importForm.backToList": "Back to list",
  "importForm.sheetFormat": "Sheet format",
  "importForm.formatIntro":
    "The first row must be headers. Required columns (any of these names work):",
  "importForm.colMember": "- username or full name (also: name, nama, username)",
  "importForm.colAmount": "- numbers only, e.g. 50000 (also: nominal, jumlah)",
  "importForm.colDate": "- yyyy-mm-dd or dd/mm/yyyy (also: tanggal, tgl)",
  "importForm.colVia": "- cash / transfer / ewallet (also: tunai, tf, dompet)",
  "importForm.colNote": "- optional (also: catatan, keterangan)",
  "importForm.makeReadable": "Make the sheet readable first",
  "importForm.makeReadableHelp":
    "In Google Sheets: Share → General access → “Anyone with the link” → Viewer.",

  // Users
  "users.title": "Users",
  "users.subtitle": "Add group members and control who can record deposits.",
  "users.colName": "Name",
  "users.colUsername": "Username",
  "users.colEmail": "Email",
  "users.colRole": "Role",
  "users.colStatus": "Status",
  "users.you": "(you)",
  "users.active": "Active",
  "users.inactive": "Inactive",
  "users.edit": "Edit",
  "users.delete": "Delete",
  "users.close": "Close",
  "users.deleteConfirm": "Delete {name}? This removes their login.",
  "users.addUser": "Add user",
  "users.fullName": "Full name",
  "users.username": "Username",
  "users.emailOptional": "Email (optional)",
  "users.emailHelp":
    "The member signs in with their username, not email. Leave blank and we’ll generate a placeholder - password resets are done here, not by email.",
  "users.password": "Password",
  "users.passwordMin": "At least 6 characters",
  "users.role": "Role",
  "users.roleMemberOpt": "Member - sees only their own savings",
  "users.roleAdminOpt": "Admin - records deposits for everyone",
  "users.roleSuperadminOpt": "Superadmin - admin + manages users",
  "users.created": "User created. Share the username and password with them.",
  "users.credentialsTitle": "User created",
  "users.copyBoth": "Copy username & password",
  "users.copied": "Copied!",
  "users.regenerate": "New password",
  "users.credentialsNote": "The password is only shown now. Copy it before closing.",
  "users.creating": "Creating…",
  "users.createUser": "Create user",
  "users.editUser": "Edit {name}",
  "users.newPasswordOptional": "New password (optional)",
  "users.keepCurrent": "Leave blank to keep current",
  "users.activeCanSignIn": "Active - can sign in",
  "users.saving": "Saving…",
  "users.saveChanges": "Save changes",

  // Account
  "account.title": "Account",
  "account.signedInPre": "Signed in as",
  "account.signedInPost":
    ". You sign in with your username - this only changes your password.",

  // Change password
  "pw.title": "Change password",
  "pw.current": "Current password",
  "pw.new": "New password",
  "pw.confirm": "Confirm new password",
  "pw.min": "At least 6 characters",
  "pw.updated": "Password updated. Use it next time you sign in.",
  "pw.updating": "Updating…",
  "pw.update": "Update password",

  // Login
  "login.title": "Group Savings",
  "login.subtitle": "Sign in to record and track deposits",
  "login.username": "Username",
  "login.password": "Password",
  "login.signingIn": "Signing in…",
  "login.signIn": "Sign in",
  "login.noAccount": "No account? Ask your group admin to add you.",

  // Login failures. Only `credentials` is deliberately vague - the rest name
  // the real cause so nobody retypes a correct password at a down database.
  "login.error.missingFields": "Enter your username and password.",
  "login.error.credentials":
    "Username or password doesn't match. Check both and try again.",
  "login.error.deactivated":
    "This account has been deactivated. Ask your group admin to reactivate it.",
  "login.error.unconfirmed":
    "This account's email hasn't been confirmed yet. Ask your group admin to confirm it.",
  "login.error.rateLimited":
    "Too many sign-in attempts. Wait a minute and try again.",
  "login.error.unavailable":
    "Can't reach the server right now. Check your connection and try again in a moment.",
  "login.error.serverError":
    "The sign-in service returned an error. It's not your password - try again shortly.",
  "login.error.misconfigured":
    "The app isn't configured correctly (missing Supabase keys). Contact your administrator.",
  "login.error.unexpected":
    "Something went wrong while signing in. Try again, and tell your admin if it keeps happening.",
} as const;

export type TranslationKey = keyof typeof en;
type Dict = Record<TranslationKey, string>;

const id: Dict = {
  // Navigation
  "nav.dashboard": "Beranda",
  "nav.savings": "Simpanan",
  "nav.newEntry": "Entri baru",
  "nav.users": "Pengguna",

  // Header / settings
  "header.settings": "Pengaturan",
  "header.signOut": "Keluar",
  "settings.title": "Pengaturan",
  "settings.language": "Bahasa",
  "settings.languageHelp": "Pilih bahasa untuk antarmuka aplikasi.",
  "settings.account": "Akun",
  "settings.changePassword": "Ubah kata sandi",
  "settings.changePasswordHelp": "Perbarui kata sandi yang Anda gunakan untuk masuk.",
  "settings.close": "Tutup",

  // Roles
  "role.superadmin": "Superadmin",
  "role.admin": "Admin",
  "role.member": "Anggota",

  // Payment methods
  "via.cash": "Tunai",
  "via.transfer": "Transfer",
  "via.transferLong": "Transfer bank",
  "via.ewallet": "Dompet digital",

  // Dashboard
  "dashboard.groupLedger": "Buku kas kelompok",
  "dashboard.hi": "Halo, {name}",
  "dashboard.adminSubtitle": "Semua tabungan kelompok dalam satu tampilan.",
  "dashboard.memberSubtitle": "Simpanan Anda bersama kelompok sejauh ini.",
  "dashboard.saveAsImage": "Simpan sebagai gambar",
  "dashboard.groupTotalLabel": "Total saldo kelompok",
  "dashboard.summary": "{deposits} setoran · {members} anggota",
  "dashboard.perMember": "Per anggota",
  "dashboard.noMembers":
    "Belum ada anggota. Tambahkan anggota dari halaman Pengguna, lalu catat setoran pertama.",
  "dashboard.memberLine": "{count} setoran · terakhir {date}",
  "dashboard.inactive": "nonaktif",

  // Member detail
  "member.subtitle": "Setiap setoran yang tercatat untuk {name}.",
  "member.totalLabel": "Total simpanan",
  "member.noDeposits": "Belum ada setoran yang tercatat.",
  "member.back": "Kembali ke beranda",

  // Savings list
  "savings.title": "Simpanan",
  "savings.adminSubtitle": "Setiap setoran yang tercatat untuk kelompok.",
  "savings.memberSubtitle": "Setoran yang Anda catat.",
  "savings.import": "Impor",
  "savings.recordDeposit": "Catat setoran",

  // Savings table
  "table.searchPlaceholder": "Cari anggota, catatan, jumlah…",
  "table.search": "Cari",
  "table.filterByMember": "Saring berdasarkan anggota",
  "table.filterByMethod": "Saring berdasarkan metode pembayaran",
  "table.allMembers": "Semua anggota",
  "table.allMethods": "Semua metode",
  "table.fromDate": "Dari tanggal",
  "table.toDate": "Sampai tanggal",
  "table.colMember": "Anggota",
  "table.colAmount": "Jumlah",
  "table.colDate": "Tanggal",
  "table.colVia": "Metode",
  "table.colNote": "Catatan",
  "table.summary": "{shown} dari {total} entri",
  "table.excel": "Excel",
  "table.pdf": "PDF",
  "table.image": "Gambar",
  "table.noMatch":
    "Tidak ada setoran yang cocok dengan saringan ini. Hapus saringan atau catat setoran pertama.",
  "table.total": "Total",
  "table.edit": "Ubah",
  "table.delete": "Hapus",
  "table.deleteConfirm": "Hapus setoran ini? Tindakan ini tidak dapat dibatalkan.",

  // Saving form
  "form.member": "Anggota",
  "form.chooseMember": "Pilih anggota…",
  "form.searchMember": "Cari anggota…",
  "form.noMemberFound": "Anggota tidak ditemukan",
  "form.amountIDR": "Jumlah (IDR)",
  "form.date": "Tanggal",
  "form.receivedVia": "Diterima melalui",
  "form.noteOptional": "Catatan (opsional)",
  "form.notePlaceholder": "mis. arisan minggu ke-3",
  "form.saving": "Menyimpan…",
  "form.saveChanges": "Simpan perubahan",
  "form.recordDeposit": "Catat setoran",
  "form.cancel": "Batal",

  // Record / edit / import pages
  "new.title": "Catat setoran",
  "new.subtitle":
    "Catat uang yang diterima dari anggota - tunai, transfer, atau dompet digital.",
  "edit.title": "Ubah setoran",
  "edit.subtitle": "Perbaiki jumlah, tanggal, metode, atau anggota untuk entri ini.",
  "import.title": "Impor dari Google Sheets",
  "import.subtitle": "Tambahkan setoran secara massal dari Google Sheet bersama.",

  // Import form
  "importForm.sheetLink": "Tautan Google Sheets",
  "importForm.urlHelpPre":
    "Tempel URL lengkap dari peramban Anda. Tab yang sedang terbuka pada tautan (yaitu ",
  "importForm.urlHelpPost": ") yang akan diimpor.",
  "importForm.imported": "Mengimpor {imported} dari {total} baris.",
  "importForm.skippedHeader": "{count} baris dilewati:",
  "importForm.row": "Baris {n}",
  "importForm.importing": "Mengimpor…",
  "importForm.importDeposits": "Impor setoran",
  "importForm.backToList": "Kembali ke daftar",
  "importForm.sheetFormat": "Format lembar",
  "importForm.formatIntro":
    "Baris pertama harus berupa judul kolom. Kolom yang diperlukan (nama mana pun berikut berlaku):",
  "importForm.colMember":
    "- nama pengguna atau nama lengkap (juga: name, nama, username)",
  "importForm.colAmount": "- angka saja, mis. 50000 (juga: nominal, jumlah)",
  "importForm.colDate": "- yyyy-mm-dd atau dd/mm/yyyy (juga: tanggal, tgl)",
  "importForm.colVia": "- cash / transfer / ewallet (juga: tunai, tf, dompet)",
  "importForm.colNote": "- opsional (juga: catatan, keterangan)",
  "importForm.makeReadable": "Buat lembar dapat dibaca terlebih dahulu",
  "importForm.makeReadableHelp":
    "Di Google Sheets: Bagikan → Akses umum → “Siapa saja yang memiliki link” → Pelihat.",

  // Users
  "users.title": "Pengguna",
  "users.subtitle": "Tambahkan anggota kelompok dan atur siapa yang dapat mencatat setoran.",
  "users.colName": "Nama",
  "users.colUsername": "Nama pengguna",
  "users.colEmail": "Email",
  "users.colRole": "Peran",
  "users.colStatus": "Status",
  "users.you": "(Anda)",
  "users.active": "Aktif",
  "users.inactive": "Nonaktif",
  "users.edit": "Ubah",
  "users.delete": "Hapus",
  "users.close": "Tutup",
  "users.deleteConfirm": "Hapus {name}? Ini menghapus akses masuk mereka.",
  "users.addUser": "Tambah pengguna",
  "users.fullName": "Nama lengkap",
  "users.username": "Nama pengguna",
  "users.emailOptional": "Email (opsional)",
  "users.emailHelp":
    "Anggota masuk dengan nama pengguna, bukan email. Biarkan kosong dan kami akan membuat placeholder - atur ulang kata sandi dilakukan di sini, bukan lewat email.",
  "users.password": "Kata sandi",
  "users.passwordMin": "Minimal 6 karakter",
  "users.role": "Peran",
  "users.roleMemberOpt": "Anggota - hanya melihat simpanannya sendiri",
  "users.roleAdminOpt": "Admin - mencatat setoran untuk semua orang",
  "users.roleSuperadminOpt": "Superadmin - admin + mengelola pengguna",
  "users.created": "Pengguna dibuat. Bagikan nama pengguna dan kata sandi kepada mereka.",
  "users.credentialsTitle": "Pengguna dibuat",
  "users.copyBoth": "Salin nama pengguna & kata sandi",
  "users.copied": "Tersalin!",
  "users.regenerate": "Sandi baru",
  "users.credentialsNote": "Kata sandi hanya ditampilkan sekarang. Salin sebelum menutup.",
  "users.creating": "Membuat…",
  "users.createUser": "Buat pengguna",
  "users.editUser": "Ubah {name}",
  "users.newPasswordOptional": "Kata sandi baru (opsional)",
  "users.keepCurrent": "Biarkan kosong untuk tetap sama",
  "users.activeCanSignIn": "Aktif - dapat masuk",
  "users.saving": "Menyimpan…",
  "users.saveChanges": "Simpan perubahan",

  // Account
  "account.title": "Akun",
  "account.signedInPre": "Masuk sebagai",
  "account.signedInPost":
    ". Anda masuk dengan nama pengguna - ini hanya mengubah kata sandi Anda.",

  // Change password
  "pw.title": "Ubah kata sandi",
  "pw.current": "Kata sandi saat ini",
  "pw.new": "Kata sandi baru",
  "pw.confirm": "Konfirmasi kata sandi baru",
  "pw.min": "Minimal 6 karakter",
  "pw.updated": "Kata sandi diperbarui. Gunakan saat Anda masuk berikutnya.",
  "pw.updating": "Memperbarui…",
  "pw.update": "Perbarui kata sandi",

  // Login
  "login.title": "Simpanan Kelompok",
  "login.subtitle": "Masuk untuk mencatat dan memantau setoran",
  "login.username": "Nama pengguna",
  "login.password": "Kata sandi",
  "login.signingIn": "Sedang masuk…",
  "login.signIn": "Masuk",
  "login.noAccount": "Belum punya akun? Minta admin kelompok Anda menambahkan Anda.",

  "login.error.missingFields": "Masukkan nama pengguna dan kata sandi Anda.",
  "login.error.credentials":
    "Nama pengguna atau kata sandi tidak cocok. Periksa keduanya lalu coba lagi.",
  "login.error.deactivated":
    "Akun ini telah dinonaktifkan. Minta admin kelompok Anda mengaktifkannya kembali.",
  "login.error.unconfirmed":
    "Email akun ini belum dikonfirmasi. Minta admin kelompok Anda mengonfirmasinya.",
  "login.error.rateLimited":
    "Terlalu banyak percobaan masuk. Tunggu sebentar lalu coba lagi.",
  "login.error.unavailable":
    "Server tidak dapat dihubungi saat ini. Periksa koneksi Anda dan coba lagi sebentar lagi.",
  "login.error.serverError":
    "Layanan masuk mengembalikan kesalahan. Ini bukan soal kata sandi Anda - coba lagi sebentar lagi.",
  "login.error.misconfigured":
    "Aplikasi belum dikonfigurasi dengan benar (kunci Supabase tidak ada). Hubungi administrator Anda.",
  "login.error.unexpected":
    "Terjadi kesalahan saat masuk. Coba lagi, dan beri tahu admin Anda jika terus terjadi.",
};

export const dictionaries: Record<Locale, Dict> = { en, id };

export type TranslateParams = Record<string, string | number>;

export function translate(
  dict: Dict,
  key: TranslationKey,
  params?: TranslateParams
): string {
  let out: string = dict[key] ?? en[key] ?? key;
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      out = out.split(`{${k}}`).join(String(v));
    }
  }
  return out;
}

export type TFunction = (key: TranslationKey, params?: TranslateParams) => string;
