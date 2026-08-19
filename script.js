// =========================================
// 1. DEKLARASI VARIABEL GLOBAL & SELEKTOR
// =========================================
const taskInput = document.getElementById("taskInput");
const taskList = document.getElementById("taskList");

// Ambil data dari LocalStorage, jika belum ada ganti dengan array kosong []
let todos = JSON.parse(localStorage.getItem("todos")) || [];

// Variabel bantu untuk fitur Kategori (Filter) dan Pencarian (Search)
let currentFilter = 'all'; // Nilai default: menampilkan semua tugas
let searchQuery = "";      // Nilai default: pencarian kosong


// =========================================
// 2. FUNGSI UTAMA: READ (MENAMPILKAN DATA)
// =========================================
function renderTodos() {
    taskList.innerHTML = ""; // Bersihkan daftar sebelum digambar ulang

    todos.forEach((todo, index) => {

        // --- LOGIKA PENYARINGAN (FILTER) ---
        // Jika filter 'active' tapi tugas sudah selesai, lewati (skip)
        if (currentFilter === 'active' && todo.completed) return;
        // Jika filter 'completed' tapi tugas belum selesai, lewati (skip)
        if (currentFilter === 'completed' && !todo.completed) return;

        // --- LOGIKA PENCARIAN (SEARCH) ---
        // Jika ada kata kunci pencarian, dan teks tugas tidak cocok, lewati (skip)
        if (searchQuery && !todo.text.toLowerCase().includes(searchQuery)) return;

        // --- KODE BARU ---
        const li = document.createElement("li");

        // 1. Buat tombol centang khusus (Check/Uncheck)
        const checkBtn = document.createElement("button");
        checkBtn.textContent = todo.completed ? "✅" : "☐"; // Simbol centang atau kotak kosong
        checkBtn.style.background = "none";
        checkBtn.style.border = "none";
        checkBtn.style.cursor = "pointer";
        checkBtn.style.fontSize = "16px";

        // Jalankan fungsi selesai/belum saat tombol kotak/centang ini diklik
        checkBtn.addEventListener("click", () => toggleComplete(index));
        li.appendChild(checkBtn);

        // 2. Elemen penampung teks tugas
        const textSpan = document.createElement("span");
        textSpan.textContent = todo.text;
        textSpan.style.flex = "1"; // Agar teks mengambil ruang sisa di tengah
        textSpan.style.marginLeft = "10px";

        if (todo.completed) {
            textSpan.style.textDecoration = "line-through";
            textSpan.style.color = "#aaa";
        }
        li.appendChild(textSpan);

        // Wadah tombol aksi (Edit & Hapus) agar rapi berdampingan
        const actionContainer = document.createElement("div");
        actionContainer.style.display = "flex";
        actionContainer.style.gap = "5px";

        // Event klik pada baris tugas (Toggle Selesai/Belum)
        li.addEventListener("click", function(e) {
            if (e.target.tagName !== "BUTTON") {
                toggleComplete(index);
            }
        });

        // Tombol Edit (Update)
        const editBtn = document.createElement("button");
        editBtn.textContent = "Edit";
        editBtn.style.backgroundColor = "#f39c12";
        editBtn.addEventListener("click", () => editTask(index));

        // Tombol Hapus (Delete)
        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Hapus";
        deleteBtn.className = "delete-btn";
        deleteBtn.addEventListener("click", () => deleteTask(index));

        // Satukan semua tombol ke dalam baris tugas
        actionContainer.appendChild(editBtn);
        actionContainer.appendChild(deleteBtn);
        li.appendChild(actionContainer);
        taskList.appendChild(li);
    });

    // --- LOGIKA PENCOUNTER (HITUNG SISA TUGAS) ---
    const pendingTodos = todos.filter(todo => !todo.completed).length;
    const pendingCountElem = document.getElementById("pendingCount");
    if (pendingCountElem) {
        pendingCountElem.textContent = `Kamu punya ${pendingTodos} tugas tersisa`;
    }
}


// =========================================
// 3. FUNGSI CRUD & FITUR TAMBAHAN
// =========================================

// --- CREATE: Menambah Tugas Baru ---
function addTask() {
    const taskText = taskInput.value.trim();

    if (taskText === "") {
        alert("Silakan isi tugas terlebih dahulu!");
        return;
    }

    todos.push({
        text: taskText,
        completed: false
    });

    saveAndRender();
    taskInput.value = ""; // Kosongkan input setelah menambah
}

// --- UPDATE: Mengubah Status Selesai/Belum ---
function toggleComplete(index) {
    todos[index].completed = !todos[index].completed;
    saveAndRender();
}

// --- UPDATE: Mengubah Isi Teks Tugas ---
function editTask(index) {
    const currentText = todos[index].text;
    const newText = prompt("Ubah tugasmu:", currentText);

    if (newText === null) return; // Jika klik batal
    if (newText.trim() === "") {
        alert("Tugas tidak boleh kosong!");
        return;
    }

    todos[index].text = newText.trim();
    saveAndRender();
}

// --- DELETE: Menghapus Satu Tugas ---
function deleteTask(index) {
    if (confirm("Apakah kamu yakin ingin menghapus tugas ini?")) {
        todos.splice(index, 1);
        saveAndRender();
    }
}

// --- FITUR FILTER: Menyaring Tampilan ---
function filterTasks(filterType) {
    currentFilter = filterType;

    // Mengatur class active tombol filter secara visual
    document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove(/* TERPOTONG DI FOTO */));
    event.target.classList.add('active');

    renderTodos();
}

// --- FITUR SEARCH: Mencari Kata Kunci ---
function searchTask() {
    searchQuery = document.getElementById("searchInput").value.toLowerCase();
    renderTodos();
}

// --- FITUR DELETE ALL: Hapus Semua Tugas ---
function clearAll() {
    if (confirm("Hapus semua tugas?")) {
        todos = [];
        saveAndRender();
    }
}

// --- FITUR DARK MODE: Mengubah Tema ---
function toggleTheme() {
    const body = document.body;
    body.classList.toggle("dark-theme");

    const isDark = body.classList.contains("dark-theme");
    localStorage.setItem("theme", isDark ? "dark" : "light");

    document.getElementById("themeToggle").textContent = isDark ? "🌞 Mode Terang" : "🌙 Mode Gelap"; 
}

// ==================================================
// 4. PENYIMPANAN DATA & EVENT LISTENER
// ==================================================

// Fungsi pembantu untuk simpan ke LocalStorage dan gambar ulang UI
function saveAndRender() {
    localStorage.setItem("todos", JSON.stringify(todos));
    renderTodos();
}

// Menjalankan pengecekan tema gelap saat pertama kali halaman dimuat
if (localStorage.getItem("theme") === "dark") {
    document.body.classList.add("dark-theme");
    const themeToggleBtn = document.getElementById("themeToggle");
    if (themeToggleBtn) themeToggleBtn.textContent = "🌼 Mode Terang";
}

// Jalankan fungsi membaca data (Read) pertama kali saat web dibuka
renderTodos();

// Listener tambahan: Tekan tombol 'Enter' di keyboard untuk menambah tugas
taskInput.addEventListener("keypress", function(event) {
    if (event.key === "Enter") {
        addTask();
    }
});
