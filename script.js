// Event listener utama: Hanya SATU DOMContentLoaded untuk semua inisialisasi
document.addEventListener('DOMContentLoaded', function() {
    // Popup anniversary (dari PHP detect)
    const popup = document.getElementById('anniversary-popup');
    if (popup) {
        popup.style.display = 'flex';
        // Request browser notification jika diizinkan
        if (Notification.permission === 'granted') {
            new Notification('Happy Anniversary SUSANSAR! 💕', {
                body: 'Hari ini spesial untuk kita. Aku sayang kamu!',
                icon: 'images/foto1.jpg' // Ganti dengan icon hati jika ada
            });
        } else if (Notification.permission !== 'denied') {
            Notification.requestPermission().then(permission => {
                if (permission === 'granted') {
                    new Notification('Happy Anniversary SUSANSAR! 💕', {
                        body: 'Hari ini spesial untuk kita. Aku sayang kamu!',
                        icon: 'images/foto1.jpg'
                    });
                }
            });
        }
    }

    // Efek hati berterbangan on load
    createFloatingHearts();

    // FITUR BARU: Countdown ke Anniversary Berikutnya
    startCountdown();

    // FITUR BARU: Guestbook
    loadMessages();
    const messageForm = document.getElementById('message-form');
    if (messageForm) {
        messageForm.addEventListener('submit', addMessage);
    }

    // FITUR BARU: Lightbox Galeri (ganti interaksi lama sepenuhnya)
    initLightbox();

    // Cek tanggal bulanan untuk notif (di sini agar aman setelah DOM load)
    checkMonthlyAnniversary();
});

// Fungsi closePopup (lengkap)
function closePopup() {
    const popup = document.getElementById('anniversary-popup');
    if (popup) {
        popup.style.display = 'none';
    }
}

// Fungsi buat hati berterbangan
function createFloatingHearts() {
    const heartsContainer = document.querySelector('.hearts-animation');
    if (!heartsContainer) return; // Safety check
    for (let i = 0; i < 10; i++) {
        const heart = document.createElement('div');
        heart.innerHTML = '💖';
        heart.style.position = 'absolute';
        heart.style.left = Math.random() * 100 + '%';
        heart.style.animation = `float ${Math.random() * 3 + 3}s ease-in-out infinite`;
        heart.style.fontSize = Math.random() * 20 + 20 + 'px';
        heart.style.animationDelay = Math.random() * 2 + 's';
        heart.style.opacity = Math.random() * 0.5 + 0.5; // Tambah variasi opacity
        heartsContainer.appendChild(heart);
    }
}

// Cek tanggal bulanan untuk notif
function checkMonthlyAnniversary() {
    const today = new Date();
    if (today.getDate() === 9) { // Setiap tanggal 9 sebagai "bulanan"
        // Tampilkan notif sederhana jika bukan anniversary utama (PHP popup)
        const popup = document.getElementById('anniversary-popup');
        if (!popup || popup.style.display === 'none') {
            // Gunakan confirm atau custom popup sederhana, bukan alert untuk lebih menarik
            if (confirm('Hari ke-9 bulan ini! Rayakan kecil-kecilan yuk? 💕\n(Klik OK untuk lanjut, Cancel untuk tutup)')) {
                // Bisa tambah aksi, misalnya scroll ke guestbook
                document.querySelector('.guestbook').scrollIntoView({ behavior: 'smooth' });
            }
        }
    }
}

// FITUR BARU: Countdown ke Anniversary Berikutnya
function startCountdown() {
    const nextAnniversary = new Date();
    nextAnniversary.setFullYear(nextAnniversary.getFullYear() + 1); // Tahun depan
    nextAnniversary.setMonth(1); // Februari (0-indexed: 1)
    nextAnniversary.setDate(9);
    nextAnniversary.setHours(0, 0, 0, 0);

    function updateCountdown() {
        const now = new Date().getTime();
        const distance = nextAnniversary.getTime() - now;

        if (distance < 0) {
            // Jika sudah lewat, set ke tahun berikutnya lagi
            nextAnniversary.setFullYear(nextAnniversary.getFullYear() + 1);
            updateCountdown(); // Rekursif sekali
            return;
        }

        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);

        const daysEl = document.getElementById('days-left');
        const hoursEl = document.getElementById('hours-left');
        const minutesEl = document.getElementById('minutes-left');
        const secondsEl = document.getElementById('seconds-left');

        if (daysEl) daysEl.textContent = days;
        if (hoursEl) hoursEl.textContent = hours;
        if (minutesEl) minutesEl.textContent = minutes;
        if (secondsEl) secondsEl.textContent = seconds;
    }

    updateCountdown();
    setInterval(updateCountdown, 1000); // Update setiap detik
}

// FITUR BARU: Guestbook Functions
function addMessage(e) {
    e.preventDefault();
    const senderInput = document.getElementById('sender-name');
    const messageInput = document.getElementById('message-text');
    if (!senderInput || !messageInput) return;

    const sender = senderInput.value.trim();
    const message = messageInput.value.trim();
    if (!sender || !message) return; // Validasi sederhana

    const messages = JSON.parse(localStorage.getItem('susansarMessages')) || [];
    messages.unshift({ sender, message, date: new Date().toLocaleDateString('id-ID') }); // Tambah di atas
    localStorage.setItem('susansarMessages', JSON.stringify(messages.slice(0, 50))); // Batasi 50 pesan agar tidak overload
    e.target.reset(); // Reset form
    loadMessages();
}

function loadMessages() {
    const messages = JSON.parse(localStorage.getItem('susansarMessages')) || [];
    const list = document.getElementById('messages-list');
    if (!list) return;
    list.innerHTML = messages.map(msg => `
        <div class="message-item">
            <div class="message-sender">${msg.sender} - ${msg.date}</div>
            <p>${msg.message}</p>
        </div>
    `).join('');
}

// FITUR BARU: Lightbox Galeri (inisialisasi terpisah untuk modularitas)
function initLightbox() {
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const closeBtn = document.querySelector('.close');
    const prevBtn = document.getElementById('prev');
    const nextBtn = document.getElementById('next');
    const photos = document.querySelectorAll('.photo');

    if (!lightbox || photos.length === 0) return; // Safety jika elemen tidak ada

    let currentIndex = 0;

    // Event listener untuk setiap foto
    photos.forEach((photo, index) => {
        photo.addEventListener('click', () => openLightbox(index));
    });

    // Event listener untuk navigasi
    if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
    if (prevBtn) prevBtn.addEventListener('click', () => changeImage(-1));
    if (nextBtn) nextBtn.addEventListener('click', () => changeImage(1));

    // Close on outside click
    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) closeLightbox();
    });

    // Keyboard support (bonus: ESC untuk close, arrow keys untuk nav)
    document.addEventListener('keydown', (e) => {
        if (lightbox.style.display === 'flex') {
            if (e.key === 'Escape') closeLightbox();
            else if (e.key === 'ArrowLeft') changeImage(-1);
            else if (e.key === 'ArrowRight') changeImage(1);
        }
    });

    function openLightbox(index) {
        currentIndex = index;
        if (lightboxImg && photos[index]) {
            lightboxImg.src = photos[index].src;
            lightboxImg.alt = photos[index].alt;
        }
        lightbox.style.display = 'flex';
        document.body.style.overflow = 'hidden'; // Prevent scroll saat lightbox open
    }

    function closeLightbox() {
        lightbox.style.display = 'none';
        document.body.style.overflow = ''; // Restore scroll
    }

    function changeImage(direction) {
        currentIndex = (currentIndex + direction + photos.length) % photos.length;
        if (lightboxImg && photos[currentIndex]) {
            lightboxImg.src = photos[currentIndex].src;
            lightboxImg.alt = photos[currentIndex].alt;
        }
    }
    // ... (Kode script.js lama tetap sama, tambahkan ini di akhir sebelum </script> atau integrasikan)

// FITUR BARU: Kontrol Musik Background
function toggleMusic() {
    const audio = document.getElementById('background-music');
    const button = document.getElementById('music-toggle');
    if (!audio || !button) return;

    if (audio.paused) {
        audio.volume = 0.3; // Volume 30%
        audio.play().then(() => {
            button.textContent = '⏸️ Pause Musik';
            button.classList.add('playing');
        }).catch(err => {
            console.log('Autoplay diblok: User harus interact manual.', err);
            alert('Klik play lagi untuk mulai musik! (Browser block autoplay)');
        });
    } else {
        audio.pause();
        button.textContent = '▶️ Putar Musik Romantis';
        button.classList.remove('playing');
    }
}

// FITUR BARU: Share ke WhatsApp
function shareToWA() {
    // Ambil data dinamis dari PHP (tapi karena JS, gunakan hardcoded atau fetch jika perlu)
    const waUrl = '<?php echo $waLink; ?>'; // PHP inject link ke JS
    window.open(waUrl, '_blank'); // Buka di tab baru
}

// ... (Sisanya sama, termasuk DOMContentLoaded)
// Tambahkan fungsi ini ke script.js yang sudah ada

// Variabel global untuk hapus foto
let fotoIdToDelete = null;

// Fungsi hapus foto dengan konfirmasi
function hapusFoto(id) {
    fotoIdToDelete = id;
    document.getElementById('confirm-popup').style.display = 'flex';
}

function confirmDelete() {
    if (fotoIdToDelete) {
        window.location.href = '?hapus=' + fotoIdToDelete;
    }
    cancelDelete();
}

function cancelDelete() {
    fotoIdToDelete = null;
    document.getElementById('confirm-popup').style.display = 'none';
}

// Lightbox untuk galeri dinamis
function initLightbox() {
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const closeBtn = document.querySelector('.close');
    const prevBtn = document.getElementById('prev');
    const nextBtn = document.getElementById('next');
    const photoCards = document.querySelectorAll('.photo-card');

    if (!lightbox || photoCards.length === 0) return;

    let currentIndex = 0;

    // Event listener untuk setiap foto card
    photoCards.forEach((card, index) => {
        const photo = card.querySelector('.photo');
        if (photo) {
            photo.addEventListener('click', () => openLightbox(index));
        }
    });

    // Event listener untuk navigasi (sama seperti sebelumnya)
    if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
    if (prevBtn) prevBtn.addEventListener('click', () => changeImage(-1));
    if (nextBtn) nextBtn.addEventListener('click', () => changeImage(1));

    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) closeLightbox();
    });

    document.addEventListener('keydown', (e) => {
        if (lightbox.style.display === 'flex') {
            if (e.key === 'Escape') closeLightbox();
            else if (e.key === 'ArrowLeft') changeImage(-1);
            else if (e.key === 'ArrowRight') changeImage(1);
        }
    });

    function openLightbox(index) {
        currentIndex = index;
        const photo = photoCards[index].querySelector('.photo');
        if (lightboxImg && photo) {
            lightboxImg.src = photo.src;
            lightboxImg.alt = photo.alt;
        }
        lightbox.style.display = 'flex';
        document.body.style.overflow = 'hidden';
    }

    function closeLightbox() {
        lightbox.style.display = 'none';
        document.body.style.overflow = '';
    }

    function changeImage(direction) {
        currentIndex = (currentIndex + direction + photoCards.length) % photoCards.length;
        const photo = photoCards[currentIndex].querySelector('.photo');
        if (lightboxImg && photo) {
            lightboxImg.src = photo.src;
            lightboxImg.alt = photo.alt;
        }
    }
}

// Event listener utama
document.addEventListener('DOMContentLoaded', function() {
    // ... (kode yang sudah ada)
    
    // Inisialisasi lightbox untuk galeri
    initLightbox();
    
    // Validasi form upload
    const uploadForm = document.getElementById('upload-form');
    if (uploadForm) {
        uploadForm.addEventListener('submit', function(e) {
            const fileInput = document.getElementById('foto');
            if (fileInput.files.length === 0) {
                e.preventDefault();
                alert('Pilih foto terlebih dahulu!');
                return;
            }
            
            const file = fileInput.files[0];
            const maxSize = 5 * 1024 * 1024; // 5MB
            if (file.size > maxSize) {
                e.preventDefault();
                alert('Ukuran foto maksimal 5MB!');
                return;
            }
        });
    }
});
}