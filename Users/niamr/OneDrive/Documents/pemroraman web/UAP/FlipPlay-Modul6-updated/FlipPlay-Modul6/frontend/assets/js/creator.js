const creatorUser = getCurrentUser();
if (!localStorage.getItem('token') || !creatorUser || creatorUser.role !== 'creator') {
  sessionStorage.setItem('sessionMessage', 'Halaman Creator Studio hanya dapat diakses oleh creator. Silakan masuk dengan akun creator.');
  window.location.replace('login.html');
} else {
  const mediaForm = document.querySelector('#mediaForm');
  const managedGrid = document.querySelector('#managedGrid');
  const managedStatus = document.querySelector('#managedStatus');
  const pageMessage = document.querySelector('#pageMessage');
  const saveButton = document.querySelector('#saveMediaBtn');
  const typeSelect = mediaForm.elements.namedItem('type');
  const durationWrap = document.querySelector('#durationWrap');
  const episodesWrap = document.querySelector('#episodesWrap');
  function esc(value = '') { return String(value).replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[c])); }
  function syncTypeFields() {
    const series = typeSelect.value === 'series';
    durationWrap.classList.toggle('hidden', series);
    episodesWrap.classList.toggle('hidden', !series);
    mediaForm.elements.duration.required = false;
    mediaForm.elements.episodes.required = false;
  }
  typeSelect.addEventListener('change', syncTypeFields); syncTypeFields();
  function card(item) {
    const image = item.thumbnail_url ? `<img src="${esc(item.thumbnail_url)}" alt="Cover ${esc(item.title)}" loading="lazy">` : '<div class="cover-placeholder">FLIP<br>PLAY</div>';
    return `<article class="media-card managed-card"><div class="media-cover">${image}<span class="type-pill">${esc(item.type)}</span></div><div class="media-info"><p class="media-meta">${esc(item.genre)} · ${esc(item.year)}</p><h3>${esc(item.title)}</h3><div class="card-actions"><button class="btn btn-small btn-ghost" data-edit="${item.id}" type="button">Edit</button><button class="btn btn-small btn-danger" data-delete="${item.id}" type="button">Hapus</button></div></div></article>`;
  }
  async function loadManaged() {
    managedStatus.textContent = 'Memuat konten...'; managedGrid.innerHTML = '';
    try {
      const result = await apiFetch('/media');
      const items = Array.isArray(result.data) ? result.data : [];
      managedGrid.innerHTML = items.map(card).join('');
      managedStatus.textContent = items.length ? `${items.length} konten tersedia.` : 'Belum ada konten. Tambahkan konten pertama kamu.';
    } catch (error) { managedStatus.textContent = error.message; }
  }
  function resetEditor() {
    mediaForm.reset(); mediaForm.elements.media_id.value = '';
    document.querySelector('#editorTitle').textContent = 'Tambah konten baru';
    saveButton.textContent = 'Simpan konten';
    document.querySelector('#cancelEditBtn').classList.add('hidden');
    mediaForm.elements.year.value = new Date().getFullYear();
    clearFieldErrors(mediaForm); syncTypeFields();
  }
  managedGrid.addEventListener('click', async (event) => {
    const editButton = event.target.closest('[data-edit]');
    const deleteButton = event.target.closest('[data-delete]');
    if (editButton) {
      try {
        const result = await apiFetch(`/media/${editButton.dataset.edit}`);
        const item = result.data || result;
        mediaForm.elements.media_id.value = item.id;
        for (const field of ['title','type','genre','year','duration','episodes']) mediaForm.elements[field].value = item[field] ?? '';
        document.querySelector('#editorTitle').textContent = 'Edit konten'; saveButton.textContent = 'Simpan perubahan';
        document.querySelector('#cancelEditBtn').classList.remove('hidden'); syncTypeFields();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } catch (error) { showMessage(pageMessage, error.message); }
    }
    if (deleteButton && confirm('Yakin ingin menghapus konten ini? Tindakan ini tidak dapat dibatalkan.')) {
      deleteButton.disabled = true;
      try { await apiFetch(`/media/${deleteButton.dataset.delete}`, { method: 'DELETE' }); showMessage(pageMessage, 'Konten berhasil dihapus.', 'success'); await loadManaged(); }
      catch (error) { showMessage(pageMessage, error.message); deleteButton.disabled = false; }
    }
  });
  mediaForm.addEventListener('submit', async (event) => {
    event.preventDefault(); clearFieldErrors(mediaForm); pageMessage.classList.add('hidden');
    const id = mediaForm.elements.media_id.value;
    const formData = new FormData(mediaForm);
    formData.delete('media_id');
    if (typeSelect.value === 'movie') formData.delete('episodes'); else formData.delete('duration');
    if (!formData.get('thumbnail')?.name) formData.delete('thumbnail');
    if (id) formData.append('_method', 'PATCH');
    saveButton.disabled = true; saveButton.textContent = 'Menyimpan...';
    document.querySelector('#uploadStatus').textContent = 'Mengirim data ke server...';
    try {
      await apiFetch(id ? `/media/${id}` : '/media', { method: 'POST', body: formData });
      showMessage(pageMessage, id ? 'Konten berhasil diperbarui.' : 'Konten berhasil ditambahkan.', 'success');
      resetEditor(); await loadManaged();
    } catch (error) {
      showMessage(pageMessage, error.message);
      if (error.status === 422) showFieldErrors(mediaForm, error.errors);
      else if (error.status === 403) showMessage(pageMessage, 'Akses ditolak. Akun ini tidak memiliki hak creator.');
    } finally {
      saveButton.disabled = false; saveButton.textContent = mediaForm.elements.media_id.value ? 'Simpan perubahan' : 'Simpan konten';
      document.querySelector('#uploadStatus').textContent = '';
    }
  });
  document.querySelector('#cancelEditBtn').addEventListener('click', resetEditor);
  document.querySelector('#refreshBtn').addEventListener('click', loadManaged);
  document.querySelector('#userLabel').textContent = `${creatorUser.name} · creator`;
  resetEditor(); loadManaged();
}
