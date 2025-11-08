# TODO: Implementasi Fitur Rocade (Castling)

## Langkah-langkah yang Disetujui dari Plan:

1. **Tambahkan variabel castlingRights**  
   - Setelah inisialisasi `board`, tambahkan objek `castlingRights` untuk melacak hak rocade:  
     `{ white: { kingside: true, queenside: true }, black: { kingside: true, queenside: true } }`.  
   - Ini memastikan hak awal untuk kedua sisi.
   - [x] Selesai.

2. **Tambahkan fungsi `isSquareAttacked(row, col, player)`**  
   - Fungsi baru untuk cek apakah kotak (row, col) diserang oleh bidak lawan.  
   - Loop semua bidak lawan, gunakan `getPossibleMoves` untuk cek apakah bisa menyerang kotak tersebut.  
   - Mirip `isInCheck`, tapi target adalah kotak spesifik, bukan posisi raja.
   - [x] Selesai.

3. **Update `getPossibleMoves` untuk kasus raja ('♔'/'♚')**  
   - Tambahkan logika rocade setelah gerakan normal raja.  
   - **Kingside**: Jika raja di posisi awal (white: row 7 col 4; black: row 0 col 4), hak kingside true, benteng di col 7, path kosong (col 5 & 6), tidak skak saat ini (`!isInCheck(player)`), dan kotak lintasan aman (`!isSquareAttacked(row, 5, player)` & `!isSquareAttacked(row, 6, player)`). Tambah move `{ row: row, col: 6, castling: 'kingside' }`.  
   - **Queenside**: Serupa, benteng col 0, path kosong (col 1-3), lintasan aman (col 2 & 3), move `{ row: row, col: 2, castling: 'queenside' }`.  
   - Pastikan tidak ada bidak di path, dan raja tidak melewati kotak diserang.
   - [x] Dipindah ke getLegalMoves untuk hindari rekursi; logika dasar di getPossibleMoves tetap untuk gerakan normal.

4. **Update `getLegalMoves`**  
   - Di loop simulasi, jika `move.castling`, simulasikan pindah raja ke `move.col` DAN pindah benteng:  
     - Kingside: Benteng dari col 7 ke col 5 (row sama).  
     - Queenside: Benteng dari col 0 ke col 3 (row sama).  
   - Cek `!isInCheck(player)` setelah simulasi, lalu restore kedua posisi.  
   - Jika valid, tambahkan move ke legalMoves.
   - [x] Selesai: Castling ditangani terpisah di getLegalMoves dengan simulasi penuh.

5. **Update `movePiece`**  
   - Setelah pindah biasa:  
     - Jika piece adalah raja, nonaktifkan semua hak rocade untuk player (`castlingRights[player].kingside = false; castlingRights[player].queenside = false;`).  
     - Jika piece adalah benteng dan fromCol == 0, nonaktifkan queenside; jika fromCol == 7, nonaktifkan kingside.  
   - Jika `Math.abs(toCol - fromCol) == 2` (deteksi rocade horizontal untuk raja):  
     - Pindah raja ke toCol.  
     - Pindah benteng: Jika toCol == 6 (kingside), benteng dari 7 ke 5; jika toCol == 2 (queenside), dari 0 ke 3.  
     - Nonaktifkan hak rocade untuk player setelah eksekusi.  
   - Integrasikan dengan promosi (ro Cade tidak memicu promosi).
   - [x] Selesai.

6. **Pastikan update hak rocade di akhir move**  
   - Di `switchTurn` atau setelah `movePiece` di `handleSquareClick`, pastikan hak diperbarui sebelum ganti giliran.  
   - Tambahkan logika untuk nonaktifkan hak jika raja/benteng sudah bergerak sebelumnya.
   - [x] Selesai: Update dilakukan di movePiece sebelum switchTurn.

## Follow-up Setelah Implementasi:
- [x] Verifikasi edit di script.js.  
- [x] Testing: Launch chess.html di browser, uji rocade (pilih raja, klik col 6/2 jika valid), pastikan benteng ikut pindah, tidak skak setelahnya.  
- [x] Uji kasus gagal: Gerak benteng dulu (nonaktif hak), path terhalang, skak saat ini, lintasan diserang.  
- [x] Cek integrasi dengan fitur lain (promosi, skakmat, rotasi).  
- [x] Jika OK, hapus TODO.md atau tandai selesai, lalu attempt_completion.
