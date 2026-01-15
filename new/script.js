let diskonAktif = 0; // Menyimpan nominal diskon

// --- FITUR LIVE SEARCH ---
function cariMenu() {
    // 1. Ambil apa yang diketik user
    const input = document.getElementById('cari-menu');
    const filter = input.value.toUpperCase();
    
    // 2. Ambil semua kartu menu
    const container = document.getElementById('menu');
    // Ambil semua elemen div di dalam container (pA, pB, mC, dll)
    const cards = container.getElementsByTagName('div');

    // 3. Loop semua kartu untuk dicek satu-satu
    for (let i = 0; i < cards.length; i++) {
        // Cek apakah div ini punya tag <h3> (Judul Menu)
        let h3 = cards[i].getElementsByTagName("h3")[0];
        
        if (h3) {
            let textValue = h3.textContent || h3.innerText;
            
            // Cek apakah teks menu mengandung kata yang diketik
            if (textValue.toUpperCase().indexOf(filter) > -1) {
                cards[i].style.display = ""; // Munculkan
            } else {
                // Jangan sembunyikan tombol notif/filter jika ada di dalam container
                if (!cards[i].classList.contains('notif-toast')) { 
                    cards[i].style.display = "none"; // Sembunyikan
                }
            }
        }
    }
}


// 1. DATA MASTER MENU (Lengkap dengan mA, mB, mC)
const dataMenu = {
    'paketA': { nama: 'Paket A', harga: 23000, qty: 0 },
    'paketB': { nama: 'Paket B', harga: 20000, qty: 0 },
    'paketC': { nama: 'Paket C', harga: 16000, qty: 0 },
    'mA': { nama: 'Menu A', harga: 15000, qty: 0 },
    'mB': { nama: 'Menu B', harga: 18000, qty: 0 },
    'mC': { nama: 'Menu C', harga: 23000, qty: 0 },
    'minumA': { nama: 'Minum A', harga: 5000, qty: 0 },
    'minumB': { nama: 'Minum B', harga: 5000, qty: 0 },
    'minumC': { nama: 'Minum C', harga: 6000, qty: 0 }
};

let totalHargaGlobal = 0;

// 2. FUNGSI UPDATE PORSI
function updatePorsi(id, perubahan) {
    const item = dataMenu[id];
    
    // Cegah angka minus
    if (item.qty + perubahan < 0) return;

    item.qty += perubahan;
    document.getElementById(`qty-${id}`).innerText = item.qty;
    hitungTotalSemua();

    // Notifikasi khusus saat tambah/kurang menu (Tipe: Info)
    if (perubahan !== 0) {
        const soundPop = document.getElementById('audio-pop');
        if (soundPop) {
            soundPop.currentTime = 0; // Reset suara biar bisa dipencet cepat
            soundPop.volume = 0.5;    // Volume 50% biar gak kaget
            soundPop.play(); 
        }
        const status = perubahan > 0 ? "ditambahkan" : "dikurangi";
        const pesanBawah = `Total: Rp ${totalHargaGlobal.toLocaleString('id-ID')}`;
        tampilkanNotif(`${item.nama} ${status}!`, pesanBawah, 'info');
    }
}

// 3. HITUNG TOTAL HARGA
function hitungTotalSemua() {
    // 1. Hitung Total Murni (Harga x Qty)
    let subTotal = 0;
    let totalItem = 0;
    for (let key in dataMenu) {
        subTotal += dataMenu[key].harga * dataMenu[key].qty;
        totalItem += dataMenu[key].qty;
    }

    // 2. Terapkan Diskon (Jika subTotal 0, diskon hangus)
    if (subTotal === 0) {
        diskonAktif = 0;
        document.getElementById('msg-promo').innerText = "";
        document.getElementById('input-promo').value = "";
    }

    // 3. Hitung Total Akhir
    totalHargaGlobal = subTotal - diskonAktif;

    // Pastikan tidak minus
    if (totalHargaGlobal < 0) totalHargaGlobal = 0;

    // 4. Update Tampilan Kasir
    const displayTotal = document.getElementById('display-total-kasir');
    const displayDiskon = document.getElementById('display-diskon');

    if (displayTotal) {
        displayTotal.innerText = `Total: Rp ${totalHargaGlobal.toLocaleString('id-ID')}`;
    }

    // Jika ada diskon, tampilkan tulisan hematnya
    if (diskonAktif > 0) {
        displayDiskon.style.display = "block";
        displayDiskon.innerText = `Hemat: -Rp ${diskonAktif.toLocaleString('id-ID')}`;
        // Coret harga asli kalau mau (opsional)
    } else {
        displayDiskon.style.display = "none";
    }

    // Update Floating Cart
    const floatCart = document.getElementById('float-cart');
    const floatTotal = document.getElementById('float-total');
    const badgeCount = document.getElementById('badge-count');

    if (totalHargaGlobal > 0 || subTotal > 0) {
        floatCart.style.display = "flex";
        floatTotal.innerText = `Rp ${totalHargaGlobal.toLocaleString('id-ID')}`;
        badgeCount.innerText = totalItem;
    } else {
        floatCart.style.display = "none";
    }
}

// --- FITUR KODE PROMO ---
function cekPromo() {
    const inputCode = document.getElementById('input-promo').value;
    const msg = document.getElementById('msg-promo');
    
    // DAFTAR KODE PROMO (Bisa tambah sendiri)
    // Format: 'KODE': Potongan (dalam Persen 0.1 - 0.9 atau Rupiah)
    if (inputCode === "MANTROAA") {
        // Diskon 10%
        if (totalHargaGlobal < 50000) {
            msg.innerText = "Minimal belanja Rp 50.000 untuk kode ini!";
            msg.className = "text-error";
            diskonAktif = 0;
        } else {
            diskonAktif = totalHargaGlobal * 0.10; // 10%
            msg.innerText = "Kode Berhasil! Diskon 10% dipasang.";
            msg.className = "text-success";
        }
    } else if (inputCode === "HEMAT5RB") {
        // Potongan langsung 5000
        diskonAktif = 5000;
        msg.innerText = "Kode Berhasil! Potongan Rp 5.000.";
        msg.className = "text-success";
    } else {
        // Kode Salah
        diskonAktif = 0;
        msg.innerText = "Kode tidak ditemukan!";
        msg.className = "text-error";
    }

    // Update tampilan total
    hitungTotalSemua();
}

// 4. NOTIFIKASI TOAST
function tampilkanNotif(namaMenu, status) {
    const notif = document.getElementById('notif-pesanan');
    const txt = document.getElementById('notif-text');
    const tot = document.getElementById('notif-total');

    // Pastikan elemen ada sebelum diakses
    if (notif && txt && tot) {
        txt.innerText = `${namaMenu} berhasil ${status}!`;
        tot.innerText = `Total: Rp ${totalHargaGlobal.toLocaleString('id-ID')}`;

        notif.classList.add('show');

        // Hilang otomatis setelah 2 detik
        setTimeout(() => {
            notif.classList.remove('show');
        }, 2000);
    }
}

// 5. PROSES BAYAR & CETAK STRUK
function prosesBayar() {
    const btnBayar = document.getElementById('btn-aksi-bayar');

    if (btnBayar.innerText === "PESAN LAGI?") {
        resetForm();
        return;
    }

    const inputBayar = document.getElementById('uang-bayar');
    const bayar = parseInt(inputBayar.value);

    // KASUS 1: BELUM BELANJA
    if (totalHargaGlobal === 0) {
        tampilkanNotif("Maaf, Anda Belum Memilih Menu", "Silahkan Pilih Menu Nya");
        return;
    }

    // KASUS 2: BELUM MASUKKAN UANG / INPUT SALAH
    if (isNaN(bayar) || inputBayar.value === "") {
        tampilkanNotif("Uang Belum Diinput!", "Masukkan nominal uang tunai.", "error");
        return;
    }

    // KASUS 3: UANG KURANG
    if (bayar < totalHargaGlobal) {
        const kurang = totalHargaGlobal - bayar;
        tampilkanNotif("Uang Kurang!", `Kurang Rp ${kurang.toLocaleString('id-ID')} lagi.`, "error");
        return;
    }

    // KASUS 4: SUKSES (Uang Pas/Lebih)
    const kembali = bayar - totalHargaGlobal;

    // Isi Struk
    document.getElementById('tgl-struk').innerText = new Date().toLocaleString('id-ID');
    const containerItem = document.getElementById('rincian-item-struk');
    containerItem.innerHTML = "";

    for (let key in dataMenu) {
        if (dataMenu[key].qty > 0) {
            containerItem.innerHTML += `
                <div class="flex-row">
                    <span>${dataMenu[key].nama}</span>
                    <span>${dataMenu[key].qty}x</span>
                </div>
                <div class="flex-row" style="font-size: 11px; color: #555; margin-bottom: 5px;">
                    <span>@${dataMenu[key].harga.toLocaleString('id-ID')}</span>
                    <span>Rp ${(dataMenu[key].harga * dataMenu[key].qty).toLocaleString('id-ID')}</span>
                </div>
            `;
        }
    }

    // Isi Total, Bayar, Kembali
    document.getElementById('res-total').innerText = "Rp " + totalHargaGlobal.toLocaleString('id-ID');
    document.getElementById('res-bayar').innerText = "Rp " + bayar.toLocaleString('id-ID');
    document.getElementById('res-kembali').innerText = "Rp " + kembali.toLocaleString('id-ID');

    // Tampilkan struk
    document.getElementById('container-struk').style.display = "block";

    const soundPay = document.getElementById('audio-pay');
    if (soundPay) {
        soundPay.volume = 0.8;
        soundPay.play();
    }
    
    const floatCart = document.getElementById('float-cart');
    if (floatCart) {
        floatCart.style.display = "none";
    }
    // Ubah tombol jadi Pesan Lagi
    btnBayar.innerText = "PESAN LAGI?";
    btnBayar.style.background = "#3498db";

    // Scroll otomatis ke struk
    const strukElement = document.getElementById('container-struk');
    strukElement.scrollIntoView({ behavior: 'smooth' });

    tampilkanNotif("Pembayaran Berhasil!", "Terima kasih sudah memesan.", "success");
    // --- BAGIAN ANIMASI ALA GOPAY ---
    // Cek apakah library confetti sudah dimuat
    if (typeof confetti === 'function') {
        
        // Ledakan Utama (Tengah)
        confetti({
            particleCount: 150,    // Jumlah kertas
            spread: 70,            // Seberapa lebar sebarannya
            origin: { y: 0.6 },    // Muncul dari posisi y 0.6 (agak bawah layar)
            colors: ['#FFA500', '#27ae60', '#ffffff'], // Warna: Orange, Hijau, Putih
            zIndex: 9999           // Pastikan muncul di atas struk
        });

        // Ledakan Susulan (Kiri & Kanan - Opsional biar lebih heboh)
        setTimeout(() => {
            confetti({
                particleCount: 50,
                angle: 60,
                spread: 55,
                origin: { x: 0 },
                colors: ['#FFA500', '#27ae60']
            });
            confetti({
                particleCount: 50,
                angle: 120,
                spread: 55,
                origin: { x: 1 },
                colors: ['#FFA500', '#27ae60']
            });
        }, 300); // Muncul 0.3 detik setelah ledakan pertama
    }
    if (diskonAktif > 0) {
        containerItem.innerHTML += `
            <div class="divider-dashed"></div>
            <div class="flex-row">
                <span>Subtotal</span>
                <span>Rp ${(totalHargaGlobal + diskonAktif).toLocaleString('id-ID')}</span>
            </div>
            <div class="flex-row" style="color:red;">
                <span>Diskon (Promo)</span>
                <span>-Rp ${diskonAktif.toLocaleString('id-ID')}</span>
            </div>
        `;
    }


// ... kode confetti ...

    // Buat Pesan WA Otomatis
    let pesanWA = `Halo Depot Mini, saya mau pesan:%0A`;
    for (let key in dataMenu) {
        if (dataMenu[key].qty > 0) {
            pesanWA += `- ${dataMenu[key].nama} (${dataMenu[key].qty}x)%0A`;
        }
    }
    pesanWA += `%0A*Total: Rp ${totalHargaGlobal.toLocaleString('id-ID')}*`;
    pesanWA += `%0A%0A(Mohon diproses, Terima Kasih)`;

    // Tambahkan Tombol WA di bawah tombol cetak (Inject HTML)
    const areaTombol = document.getElementById('container-struk');
    
    // Cek agar tombol tidak double
    if(!document.getElementById('btn-wa')) {
        const tombolWA = document.createElement('a');
        tombolWA.id = 'btn-wa';
        tombolWA.className = 'btn-cetak'; // Pakai style yg sama
        tombolWA.style.background = '#25D366'; // Warna WA
        tombolWA.style.marginTop = '10px';
        tombolWA.style.display = 'block';
        tombolWA.style.textDecoration = 'none';
        tombolWA.style.textAlign = 'center';
        tombolWA.innerHTML = '<i class="fab fa-whatsapp"></i> KIRIM KE WHATSAPP';
        tombolWA.href = `https://wa.me/6285792571057?text=${pesanWA}`; // Ganti nomor HP
        tombolWA.target = "_blank";
        
        areaTombol.appendChild(tombolWA);
    } else {
        // Update Link jika tombol sudah ada
        document.getElementById('btn-wa').href = `https://wa.me/628123456789?text=${pesanWA}`;
    }

}
// 6. RESET FORM
function resetForm() {
    // Reset Data Qty di Object & Tampilan Kartu
    for (let key in dataMenu) {
        dataMenu[key].qty = 0;
        const elemenQty = document.getElementById(`qty-${key}`);
        if (elemenQty) elemenQty.innerText = "0";
    }

    // Reset Input Uang
    document.getElementById('uang-bayar').value = "";
    
    // Hitung ulang total (jadi 0)
    hitungTotalSemua();

    // Sembunyikan Struk
    document.getElementById('container-struk').style.display = "none";
    
    // Kembalikan tombol bayar
    const btnBayar = document.getElementById('btn-aksi-bayar');
    btnBayar.innerText = "PROSES BAYAR";
    btnBayar.style.background = "#27ae60";

    // Scroll kembali ke atas menu
    window.scrollTo({ top: 0, behavior: 'smooth' });
}


// --- FUNGSI POPUP LOKASI ---

function bukaLokasi() {
    const modal = document.getElementById('modal-lokasi');
    modal.style.display = 'flex'; // Munculkan dengan Flexbox agar di tengah
}

function tutupLokasi() {
    const modal = document.getElementById('modal-lokasi');
    modal.style.display = 'none'; // Sembunyikan kembali
}

// Fitur Tambahan: Klik di area gelap untuk menutup
window.onclick = function(event) {
    const modal = document.getElementById('modal-lokasi');
    if (event.target == modal) {
        modal.style.display = "none";
    }
}

window.addEventListener("load", function() {
    const loader = document.getElementById("preloader");
    loader.style.opacity = "0";
    setTimeout(() => {
        loader.style.display = "none";
    }, 500);
});

// --- FITUR DARK MODE ---
function ubahTema() {
    const isChecked = document.getElementById('checkbox').checked;
    
    if (isChecked) {
        document.body.classList.add('dark-mode');
    } else {
        document.body.classList.remove('dark-mode');
    }
}


// --- FITUR LIGHTBOX (ZOOM GAMBAR OTOMATIS) ---

// 1. Ambil elemen lightbox
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightbox-img');

// 2. Tambahkan event listener ke SEMUA gambar di dalam container menu
// Supaya tidak perlu edit HTML satu-satu
document.addEventListener("DOMContentLoaded", function() {
    // Ambil semua gambar di dalam div id="menu"
    const menuImages = document.querySelectorAll('#menu img');

    menuImages.forEach(img => {
        // Ubah kursor jadi pointer biar tau bisa diklik
        img.style.cursor = "zoom-in";
        
        // Saat diklik, jalankan fungsi zoom
        img.addEventListener('click', function() {
            lightbox.style.display = "flex";
            lightboxImg.src = this.src; // Ambil sumber gambar yang diklik
            lightboxImg.className = "lightbox-content";
        });
    });
});

// 3. Fungsi Tutup Zoom
function tutupZoom() {
    lightbox.style.display = "none";
}

// --- FITUR STATUS TOKO OTOMATIS (REAL TIME) ---
function cekStatusToko() {
    const statusEl = document.getElementById('status-toko');
    const now = new Date();
    const jam = now.getHours(); // Ambil jam sekarang (0 - 23)
    
    // ATURAN JAM BUKA: Jam 09.00 sampai 22.00
    // (Ubah angka 9 dan 22 sesuai keinginan)
    const jamBuka = 9;  
    const jamTutup = 22;

    if (jam >= jamBuka && jam < jamTutup) {
        // KONDISI BUKA
        statusEl.innerHTML = "● SEDANG BUKA";
        statusEl.className = "badge-status status-open";
    } else {
        // KONDISI TUTUP
        statusEl.innerHTML = "● TUTUP (Buka jam 09.00)";
        statusEl.className = "badge-status status-closed";
    }
}

// Jalankan fungsi saat web dimuat
cekStatusToko();

// Cek ulang setiap 1 menit (supaya kalau ganti jam, status berubah sendiri tanpa refresh)
setInterval(cekStatusToko, 60000);


// --- FITUR EFEK MENGETIK (TYPED.JS) ---
// Pastikan library typed.js sudah dimuat di HTML
if (document.querySelector('.auto-type')) {
    var typed = new Typed('.auto-type', {
        strings: ["Solusinya!", "Paling Murah!", "Rasanya Juara!", "Free Wifi!", "Pasti Kenyang!"],
        typeSpeed: 100,  // Kecepatan ngetik (makin kecil makin ngebut)
        backSpeed: 50,   // Kecepatan hapus
        backDelay: 2000, // Jeda diam sebelum dihapus (2 detik)
        loop: true       // Ulangi terus menerus
    });
}

// --- FITUR SCROLL SPY (NAVBAR NYALA OTOMATIS) ---
const sections = document.querySelectorAll('section, div#menu, div.main-wrapper, footer');
const navLi = document.querySelectorAll('nav ul li a');

window.addEventListener('scroll', () => {
    let current = '';

    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        // Jika scroll sudah masuk area section ini (-150px biar pas di tengah)
        if (pageYOffset >= (sectionTop - 150)) {
            current = section.getAttribute('id');
            // Koreksi khusus untuk Footer (karena id-nya bukan section utama)
            if(section.classList.contains('main-footer')) current = 'kontak';
            if(section.classList.contains('main-wrapper')) current = 'pesan';
        }
    });

    navLi.forEach(a => {
        a.classList.remove('active-link');
        // Jika href link cocok dengan id section saat ini
        if (a.getAttribute('href').includes(current)) {
            a.classList.add('active-link');
        }
    });
});


// --- FITUR RESPONSIVE NAVBAR (HAMBURGER MENU) ---
function toggleMenu() {
    const navList = document.getElementById('nav-list');
    
    // Tambah/Hapus class 'active' pada ul
    if (navList.classList.contains('active')) {
        navList.classList.remove('active');
    } else {
        navList.classList.add('active');
    }
}