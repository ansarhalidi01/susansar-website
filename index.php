<?php
// Tanggal mulai pacaran
$startDate = new DateTime('2025-02-09');
$today = new DateTime();
$daysTogether = $today->diff($startDate)->days;

// Cek jika hari ini adalah anniversary
$todayDay = $today->format('d');
$todayMonth = $today->format('m');
$isAnniversary = ($todayDay == 9 && $todayMonth == 2) || ($todayDay == 9);

// URL website untuk share
$websiteUrl = 'http://localhost/susansar-website/index.php';
$shareText = 'Cek website cinta kita SUSANSAR! Ansar Halidi & Susan Hiko sudah bersama selama ' . $daysTogether . ' hari sejak 09 Feb 2025 💕';
$waLink = 'https://wa.me/?text=' . urlencode($shareText . ' ' . $websiteUrl);

// Load data galeri
$galleryFile = 'gallery.json';
$galleryData = [];
if (file_exists($galleryFile)) {
    $galleryData = json_decode(file_get_contents($galleryFile), true) ?? [];
}

// Proses upload foto jika ada
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_FILES['foto'])) {
    $uploadDir = 'uploads/';
    $judul = $_POST['judul'] ?? 'Foto SUSANSAR';
    $deskripsi = $_POST['deskripsi'] ?? 'Kenangan indah kita';
    
    // Buat folder uploads jika belum ada
    if (!is_dir($uploadDir)) {
        mkdir($uploadDir, 0755, true);
    }
    
    $file = $_FILES['foto'];
    $fileName = time() . '_' . basename($file['name']);
    $targetPath = $uploadDir . $fileName;
    
    if (move_uploaded_file($file['tmp_name'], $targetPath)) {
        // Simpan data ke JSON
        $newPhoto = [
            'id' => uniqid(),
            'fileName' => $fileName,
            'judul' => $judul,
            'deskripsi' => $deskripsi,
            'tanggal' => date('Y-m-d H:i:s'),
            'url' => $targetPath
        ];
        
        $galleryData[] = $newPhoto;
        file_put_contents($galleryFile, json_encode($galleryData, JSON_PRETTY_PRINT));
        
        header('Location: ' . $_SERVER['PHP_SELF'] . '#gallery');
        exit;
    }
}

// Proses hapus foto
if (isset($_GET['hapus'])) {
    $idToDelete = $_GET['hapus'];
    $galleryData = array_filter($galleryData, function($foto) use ($idToDelete) {
        if ($foto['id'] === $idToDelete) {
            // Hapus file fisik
            if (file_exists($foto['url'])) {
                unlink($foto['url']);
            }
            return false;
        }
        return true;
    });
    
    file_put_contents($galleryFile, json_encode(array_values($galleryData), JSON_PRETTY_PRINT));
    header('Location: ' . $_SERVER['PHP_SELF'] . '#gallery');
    exit;
}
?>

<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>SUSANSAR - Cerita Cinta Ansar & Susan</title>
    <link rel="stylesheet" href="style.css">
</head>
<body>
    <!-- Musik Background -->
    <audio id="background-music" loop>
        <source src="audio/romantic.mp3" type="audio/mpeg">
        Browser Anda tidak support audio. 😔
    </audio>
    <div class="music-control">
        <button id="music-toggle" onclick="toggleMusic()">▶️ Putar Musik Romantis</button>
    </div>

    <div class="container">
        <!-- Header -->
        <header>
            <h1 class="title">SUSANSAR</h1>
            <p class="subtitle">Ansar Halidi & Susan Hiko</p>
            <div class="hearts-animation"></div>
        </header>

        <!-- Hitungan Hari Pacaran -->
        <section class="counter">
            <h2>Kita Sudah Bersama Selama</h2>
            <div class="days"><?php echo $daysTogether; ?> Hari</div>
            <p>Sejak 09 Februari 2025 💕</p>
        </section>

        <!-- Countdown -->
        <section class="countdown">
            <h2>Sampai Anniversary Berikutnya</h2>
            <div id="countdown-timer">
                <span id="days-left"></span> Hari
                <span id="hours-left"></span> Jam
                <span id="minutes-left"></span> Menit
                <span id="seconds-left"></span> Detik
            </div>
            <p>9 Februari <?php echo ($today->format('Y') + 1); ?> 💖</p>
        </section>

        <!-- FITUR BARU: Form Upload Foto -->
        <section class="upload-section">
            <h2>Tambah Foto Kenangan Baru</h2>
            <form id="upload-form" method="POST" enctype="multipart/form-data" class="upload-form">
                <div class="form-group">
                    <label for="judul">Judul Foto:</label>
                    <input type="text" id="judul" name="judul" placeholder="Misal: Kencan Pertama Kita" required>
                </div>
                <div class="form-group">
                    <label for="deskripsi">Deskripsi:</label>
                    <textarea id="deskripsi" name="deskripsi" placeholder="Ceritakan momen spesial ini..." required></textarea>
                </div>
                <div class="form-group">
                    <label for="foto">Pilih Foto:</label>
                    <input type="file" id="foto" name="foto" accept="image/*" required>
                </div>
                <button type="submit" class="upload-btn">📸 Upload Foto</button>
            </form>
        </section>

        <!-- Galeri Foto Dinamis -->
        <section id="gallery" class="gallery">
            <h2>Galeri Kenangan SUSANSAR</h2>
            <p class="gallery-info"><?php echo count($galleryData); ?> foto kenangan tersimpan</p>
            
            <div class="photo-grid">
                <?php if (empty($galleryData)): ?>
                    <div class="empty-gallery">
                        <p>📷 Belum ada foto. Yuk upload foto pertama!</p>
                    </div>
                <?php else: ?>
                    <?php foreach ($galleryData as $index => $foto): ?>
                        <div class="photo-card" data-index="<?php echo $index; ?>">
                            <img src="<?php echo $foto['url']; ?>" 
                                 alt="<?php echo htmlspecialchars($foto['judul']); ?>"
                                 class="photo">
                            <div class="photo-info">
                                <h4><?php echo htmlspecialchars($foto['judul']); ?></h4>
                                <p><?php echo htmlspecialchars($foto['deskripsi']); ?></p>
                                <small><?php echo date('d M Y', strtotime($foto['tanggal'])); ?></small>
                            </div>
                            <button class="delete-btn" onclick="hapusFoto('<?php echo $foto['id']; ?>')">
                                ❌ Hapus
                            </button>
                        </div>
                    <?php endforeach; ?>
                <?php endif; ?>
            </div>
        </section>

        <!-- Timeline -->
        <section class="timeline">
            <h2>Perjalanan Cinta Kita</h2>
            <div class="timeline-item">
                <span class="date">09 Feb 2025</span>
                <p>Hari pertama kita resmi pacaran! 🌹</p>
            </div>
            <div class="timeline-item">
                <span class="date">Sekarang</span>
                <p>Masih saling mencinta setiap hari ❤️</p>
            </div>
        </section>

        <!-- Guestbook -->
        <section class="guestbook">
            <h2>Pesan Cinta Kita</h2>
            <form id="message-form">
                <input type="text" id="sender-name" placeholder="Nama Kamu (Ansar/Susan)" required>
                <textarea id="message-text" placeholder="Tulis pesan romantis untuk pasanganmu..." required></textarea>
                <button type="submit">Kirim Pesan 💌</button>
            </form>
            <div id="messages-list"></div>
        </section>

        <!-- Footer -->
        <footer>
            <p>Dibuat dengan cinta untuk SUSANSAR &copy; 2025</p>
            <button id="share-wa" onclick="shareToWA()">Bagikan ke WhatsApp 💬</button>
        </footer>
    </div>

    <!-- Popup Anniversary -->
    <?php if ($isAnniversary): ?>
        <div id="anniversary-popup" class="popup">
            <div class="popup-content">
                <h3>Happy Anniversary, Sayang! 🎉</h3>
                <p>Hari ini adalah hari spesial kita. Aku cinta kamu selamanya! 💖</p>
                <button onclick="closePopup()">Tutup</button>
            </div>
        </div>
    <?php endif; ?>

    <!-- Lightbox -->
    <div id="lightbox" class="lightbox">
        <span class="close">&times;</span>
        <img id="lightbox-img" src="" alt="">
        <div class="nav">
            <button id="prev">&lt;</button>
            <button id="next">&gt;</button>
        </div>
    </div>

    <!-- Konfirmasi Hapus -->
    <div id="confirm-popup" class="popup">
        <div class="popup-content">
            <h3>Hapus Foto?</h3>
            <p>Apakah kamu yakin ingin menghapus foto ini?</p>
            <div class="popup-buttons">
                <button onclick="confirmDelete()">Ya, Hapus</button>
                <button onclick="cancelDelete()" class="cancel">Batal</button>
            </div>
        </div>
    </div>

    <script src="script.js"></script>
</body>
</html>