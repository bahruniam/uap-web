const mediaGrid = document.querySelector('#mediaGrid');
const catalogStatus = document.querySelector('#catalogStatus');
const searchForm = document.querySelector('#searchForm');
const searchInput = document.querySelector('#searchInput');
const collectionGrid = document.querySelector('#collectionGrid');
const collectionStatus = document.querySelector('#collectionStatus');
const collectionStatusFilter = document.querySelector('#collectionStatusFilter');

let allMedia = [];
let collectionItems = [];
let activeFilter = 'all';
let collectionIds = new Set();

const VALID_STATUSES = ['planned', 'in_progress', 'completed'];

const STATUS_LABELS = {
    planned: 'Planned',
    in_progress: 'In Progress',
    completed: 'Completed'
};

// Mencegah HTML berbahaya masuk ke tampilan
function escapeHtml(value = '') {
    return String(value).replace(/[&<>"']/g, (char) => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    }[char]));
}

// Membuat kartu media
function mediaCard(item, inCollection = false) {
    const image = item.thumbnail_url
        ? `<img src="${escapeHtml(item.thumbnail_url)}"
             alt="Cover ${escapeHtml(item.title)}"
             loading="lazy">`
        : '<div class="cover-placeholder">FLIP<br>PLAY</div>';

    const detail = item.type === 'movie'
        ? `${item.duration || '—'} menit`
        : `${item.episodes || '—'} episode`;

    const saved = collectionIds.has(Number(item.id));

    let action = '';

    if (!getCurrentUser()) {
        action = `
            <a class="btn btn-small btn-ghost card-action"
               href="login.html">
                Masuk untuk simpan
            </a>`;
    } else if (inCollection) {
        const currentStatus = VALID_STATUSES.includes(item.collection_status)
            ? item.collection_status
            : 'planned';

        action = `
            <div class="collection-status-control">
                <label for="status-${Number(item.id)}">
                    Status:
                </label>

                <select
                    id="status-${Number(item.id)}"
                    class="collection-item-status"
                    data-update-status="${Number(item.id)}"
                    aria-label="Ubah status ${escapeHtml(item.title)}"
                >
                    <option value="planned"
                        ${currentStatus === 'planned' ? 'selected' : ''}>
                        Planned
                    </option>

                    <option value="in_progress"
                        ${currentStatus === 'in_progress' ? 'selected' : ''}>
                        In Progress
                    </option>

                    <option value="completed"
                        ${currentStatus === 'completed' ? 'selected' : ''}>
                        Completed
                    </option>
                </select>
            </div>

            <button
                class="btn btn-small btn-danger card-action"
                data-remove-collection="${Number(item.id)}"
                type="button">
                Hapus dari Collection
            </button>
        `;
    } else {
        action = `
            <button
                class="btn btn-small ${saved ? 'btn-saved' : 'btn-ghost'} card-action"
                data-save-collection="${Number(item.id)}"
                type="button"
                ${saved ? 'disabled' : ''}>
                ${saved ? 'Tersimpan ✓' : '+ Collection'}
            </button>
        `;
    }

    const statusBadge = inCollection
        ? `<span class="type-pill">${STATUS_LABELS[item.collection_status] || 'Planned'}</span>`
        : '';

    return `
        <article class="media-card">
            <div class="media-cover">
                ${image}
                <span class="type-pill">${escapeHtml(item.type)}</span>
                ${statusBadge}
            </div>

            <div class="media-info">
                <p class="media-meta">
                    ${escapeHtml(item.genre)} · ${escapeHtml(item.year)}
                </p>

                <h3>${escapeHtml(item.title)}</h3>

                <p class="muted">${escapeHtml(detail)}</p>

                ${action}
            </div>
        </article>
    `;
}

// Menampilkan katalog
function renderCatalog() {
    const term = searchInput.value.trim().toLowerCase();

    const filtered = allMedia.filter((item) => {
        const matchesType =
            activeFilter === 'all' || item.type === activeFilter;

        const matchesText =
            !term || `${item.title} ${item.genre}`.toLowerCase().includes(term);

        return matchesType && matchesText;
    });

    mediaGrid.innerHTML = filtered.length
        ? filtered.map(item => mediaCard(item)).join('')
        : '<div class="empty-state">Tidak ada konten yang cocok dengan pencarianmu.</div>';

    catalogStatus.textContent = `${filtered.length} konten ditampilkan.`;
}

// Mengambil katalog dari API
async function loadMedia() {
    catalogStatus.textContent = 'Memuat katalog...';
    mediaGrid.innerHTML = '<div class="loading-card">Memuat konten FlipPlay...</div>';

    try {
        const result = await apiFetch('/media');

        allMedia = Array.isArray(result.data)
            ? result.data
            : [];

        renderCatalog();
    } catch (error) {
        catalogStatus.textContent = error.message;

        mediaGrid.innerHTML = `
            <div class="empty-state">
                Katalog belum dapat dimuat. Pastikan server Laravel berjalan.
            </div>
        `;
    }
}

// Menampilkan Collection sesuai filter
function renderCollection() {
    const selectedStatus = collectionStatusFilter
        ? collectionStatusFilter.value
        : 'all';

    const filteredItems = selectedStatus === 'all'
        ? collectionItems
        : collectionItems.filter(item =>
            item.collection_status === selectedStatus
        );

    collectionGrid.innerHTML = filteredItems.length
        ? filteredItems.map(item => mediaCard(item, true)).join('')
        : '<div class="empty-state">Tidak ada media dengan status tersebut.</div>';

    collectionStatus.textContent =
        `${filteredItems.length} media ditampilkan dari Collection.`;
}

// Mengambil Collection dari API
async function loadCollection() {
    const user = getCurrentUser();

    collectionGrid.innerHTML = '';

    if (!user || !localStorage.getItem('token')) {
        collectionItems = [];
        collectionIds = new Set();

        collectionStatus.textContent =
            'Masuk ke akunmu untuk melihat Collection.';

        collectionGrid.innerHTML = `
            <div class="empty-state">
                <a class="inline-link" href="login.html">
                    Masuk ke FlipPlay
                </a>
                untuk mulai membuat koleksi pribadimu.
            </div>
        `;

        renderCatalog();
        return;
    }

    collectionStatus.textContent = 'Memuat Collection...';

    try {
        const result = await apiFetch(`/users/${user.id}`);

        collectionItems =
            result.data?.collection ||
            result.collection ||
            [];

        // Menyesuaikan jika status dikirim dalam bentuk pivot
        collectionItems = collectionItems.map(item => ({
            ...item,
            collection_status:
                item.collection_status ||
                item.pivot?.status ||
                'planned'
        }));

        collectionIds = new Set(
            collectionItems.map(item => Number(item.id))
        );

        renderCollection();
        renderCatalog();

    } catch (error) {
        collectionStatus.textContent = error.status === 403
            ? 'Kamu tidak memiliki akses ke Collection ini.'
            : error.message;

        collectionGrid.innerHTML = `
            <div class="empty-state">
                Collection belum dapat dimuat. Coba muat ulang halaman.
            </div>
        `;
    }
}

// Menambahkan media ke Collection
async function addToCollection(mediaId, button) {
    const user = getCurrentUser();

    if (!user) {
        window.location.href = 'login.html';
        return;
    }

    button.disabled = true;
    const oldText = button.textContent;
    button.textContent = 'Menyimpan...';

    try {
        await apiFetch(`/users/${user.id}/collection`, {
            method: 'POST',
            body: JSON.stringify({
                media_id: mediaId
            })
        });

        // Backend menentukan status awal planned
        await loadCollection();

        button.textContent = 'Tersimpan ✓';

    } catch (error) {
        alert(
            error.status === 409
                ? 'Konten ini sudah ada di Collection.'
                : error.message
        );

        button.disabled = false;
        button.textContent = oldText;
    }
}

// Mengubah status media dalam Collection
async function updateCollectionStatus(mediaId, status, select) {
    const user = getCurrentUser();

    if (!user) {
        window.location.href = 'login.html';
        return;
    }

    if (!VALID_STATUSES.includes(status)) {
        alert('Status Collection tidak valid.');
        return;
    }

    const oldStatus = collectionItems.find(
        item => Number(item.id) === Number(mediaId)
    )?.collection_status;

    select.disabled = true;

    try {
        await apiFetch(
            `/users/${user.id}/collection/${mediaId}`,
            {
                method: 'PATCH',
                body: JSON.stringify({ status })
            }
        );

        const item = collectionItems.find(
            item => Number(item.id) === Number(mediaId)
        );

        if (item) {
            item.collection_status = status;
        }

        renderCollection();

    } catch (error) {
        alert(error.message || 'Gagal mengubah status.');

        select.value = oldStatus || 'planned';
    } finally {
        select.disabled = false;
    }
}

// Menghapus media dari Collection
async function removeFromCollection(mediaId, button) {
    const user = getCurrentUser();

    if (!user) return;

    button.disabled = true;
    button.textContent = 'Menghapus...';

    try {
        await apiFetch(
            `/users/${user.id}/collection/${mediaId}`,
            {
                method: 'DELETE'
            }
        );

        await loadCollection();

    } catch (error) {
        alert(error.message);

        button.disabled = false;
        button.textContent = 'Hapus dari Collection';
    }
}

// Pencarian katalog
searchForm.addEventListener('submit', (event) => {
    event.preventDefault();
    renderCatalog();
});

searchInput.addEventListener('input', renderCatalog);

// Filter Movie dan Series
document.querySelectorAll('[data-filter]').forEach(button => {
    button.addEventListener('click', () => {
        activeFilter = button.dataset.filter;

        document.querySelectorAll('[data-filter]').forEach(chip => {
            chip.classList.toggle('active', chip === button);
        });

        renderCatalog();
    });
});

// Reset filter katalog
document.querySelector('#clearSearchBtn').addEventListener('click', () => {
    searchInput.value = '';
    activeFilter = 'all';

    document.querySelectorAll('[data-filter]').forEach(chip => {
        chip.classList.toggle('active', chip.dataset.filter === 'all');
    });

    renderCatalog();
});

// Filter status Collection
if (collectionStatusFilter) {
    collectionStatusFilter.addEventListener('change', renderCollection);
}

// Event untuk tombol tambah, hapus, dan dropdown status
document.addEventListener('click', (event) => {
    const addButton = event.target.closest('[data-save-collection]');
    const removeButton = event.target.closest('[data-remove-collection]');

    if (addButton) {
        addToCollection(
            Number(addButton.dataset.saveCollection),
            addButton
        );
    }

    if (removeButton) {
        removeFromCollection(
            Number(removeButton.dataset.removeCollection),
            removeButton
        );
    }
});

// Event perubahan status
document.addEventListener('change', (event) => {
    const select = event.target.closest('[data-update-status]');

    if (select) {
        updateCollectionStatus(
            Number(select.dataset.updateStatus),
            select.value,
            select
        );
    }
});

// Jalankan saat halaman dibuka
loadMedia();
loadCollection();
