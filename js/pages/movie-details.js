import { api } from '../services/api.js';
import { toast } from '../components/toast.js';
import { modal } from '../components/modal.js';
import { router } from '../router.js';
import { AssetType } from '../models/models.js';

export async function MovieDetailsPage(params) {
    const container = document.createElement('div');
    
    let movie = null;
    
    try {
        movie = await api.get(`/movies/${params.id}`);
    } catch (e) {
        router.navigate('/movies');
        return container;
    }

    const render = () => {
        container.innerHTML = `
            <div class="page-actions" style="margin-bottom: 1.5rem;">
                <div style="display: flex; align-items: center; gap: 1rem;">
                    <button class="btn btn-outline btn-sm" id="back-btn">← Back to Catalog</button>
                    <h2 style="font-family: 'Outfit', sans-serif; font-size: 1.8rem; font-weight: 700; margin: 0;">${movie.title}</h2>
                </div>
                <div class="flex gap-2">
                    <button class="btn btn-gradient" id="edit-btn">✏️ Edit Movie</button>
                </div>
            </div>

            <div class="material-card mb-4" style="margin-bottom: 2rem; background: var(--surface); padding: 0; overflow: hidden;">
                ${movie.backdrop_path ? `
                    <div style="width: 100%; height: 220px; position: relative; background: #000;">
                        <img src="${movie.backdrop_path}" alt="Backdrop" style="width: 100%; height: 100%; object-fit: cover; opacity: 0.65;">
                        <div style="position: absolute; inset: 0; background: linear-gradient(to bottom, transparent 30%, var(--surface) 100%);"></div>
                    </div>
                ` : ''}
                <div style="padding: 1.75rem; display: flex; gap: 2rem; flex-wrap: wrap; margin-top: ${movie.backdrop_path ? '-4rem' : '0'}; position: relative; z-index: 2;">
                    <div>
                        ${movie.poster_path 
                            ? `<img src="${movie.poster_path}" alt="Poster" style="width: 220px; border-radius: var(--radius-lg); box-shadow: var(--shadow-lg); border: 2px solid var(--border); display: block;">` 
                            : '<div style="width: 220px; height: 320px; background: var(--surface-card); border-radius: var(--radius-lg); border: 1px dashed var(--border); display: flex; flex-direction: column; align-items: center; justify-content: center; color: var(--text-muted);"><span style="font-size: 2.5rem; margin-bottom: 0.5rem;">🎬</span><span>No Poster</span></div>'}
                    </div>
                    <div style="flex: 1; min-width: 280px; display: flex; flex-direction: column; gap: 0.75rem;">
                        <div style="display: flex; gap: 0.5rem; flex-wrap: wrap; margin-bottom: 0.5rem;">
                            <span class="badge ${movie.is_active ? 'badge-active' : 'badge-inactive'}">${movie.is_active ? 'Active' : 'Inactive'}</span>
                            ${movie.rating ? `<span class="badge badge-gold">⭐ ${movie.rating} / 10</span>` : ''}
                            ${movie.age_rating ? `<span class="badge" style="background: rgba(99, 102, 241, 0.15); color: #818CF8; border: 1px solid rgba(99, 102, 241, 0.3);">${movie.age_rating}</span>` : ''}
                        </div>
                        
                        <p style="font-size: 0.95rem;"><strong>Original Title:</strong> <span style="color: var(--text-muted);">${movie.original_title || '-'}</span></p>
                        <p style="font-size: 0.95rem;"><strong>Release Date:</strong> <span style="color: var(--text-muted);">${movie.release_date || '-'}</span></p>
                        <p style="font-size: 0.95rem;"><strong>Duration:</strong> <span style="color: var(--text-muted);">${movie.duration_minutes ? movie.duration_minutes + ' minutes' : '-'}</span></p>
                        
                        <div>
                            <strong style="display: block; margin-bottom: 0.5rem;">Genres:</strong>
                            <div style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
                                ${movie.genres && movie.genres.length > 0 
                                    ? movie.genres.map(g => `<span class="genre-chip selected" style="font-size: 0.75rem; padding: 0.25rem 0.75rem;">${g.name}</span>`).join('') 
                                    : '<span style="color: var(--text-muted);">No genres assigned</span>'}
                            </div>
                        </div>

                        <div style="margin-top: 0.75rem; padding-top: 1rem; border-top: 1px solid var(--border);">
                            <strong style="display: block; margin-bottom: 0.35rem;">Synopsis / Overview:</strong>
                            <p style="color: var(--text-muted); line-height: 1.6;">${movie.overview || 'No overview available.'}</p>
                        </div>
                    </div>
                </div>
            </div>

            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 1.5rem; margin-bottom: 2rem;">
                <!-- Cast -->
                <div class="material-card">
                    <div class="flex justify-between items-center" style="margin-bottom: 1.25rem;">
                        <h3 style="font-family: 'Outfit', sans-serif; font-size: 1.2rem; color: var(--text-main);">Cast</h3>
                        <button class="btn btn-outline btn-sm" id="add-cast-btn">+ Add Cast</button>
                    </div>
                    <table style="width: 100%; border-collapse: collapse;">
                        <thead><tr><th>Actor</th><th>Character</th></tr></thead>
                        <tbody>
                            ${movie.cast.length === 0 ? '<tr><td colspan="2" class="empty-state">No cast added yet</td></tr>' : ''}
                            ${movie.cast.map(c => `
                                <tr>
                                    <td style="font-weight: 600;">${c.person ? c.person.name : 'Unknown'}</td>
                                    <td style="color: var(--text-muted);">${c.character}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>

                <!-- Crew -->
                <div class="material-card">
                    <div class="flex justify-between items-center" style="margin-bottom: 1.25rem;">
                        <h3 style="font-family: 'Outfit', sans-serif; font-size: 1.2rem; color: var(--text-main);">Crew</h3>
                        <button class="btn btn-outline btn-sm" id="add-crew-btn">+ Add Crew</button>
                    </div>
                    <table style="width: 100%; border-collapse: collapse;">
                        <thead><tr><th>Name</th><th>Job</th><th>Department</th></tr></thead>
                        <tbody>
                            ${movie.crew.length === 0 ? '<tr><td colspan="3" class="empty-state">No crew added yet</td></tr>' : ''}
                            ${movie.crew.map(c => `
                                <tr>
                                    <td style="font-weight: 600;">${c.person ? c.person.name : 'Unknown'}</td>
                                    <td style="color: var(--text-muted);">${c.job}</td>
                                    <td style="color: var(--text-dim); font-size: 0.8rem;">${c.department}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- Media Assets -->
            <div class="material-card">
                <div class="flex justify-between items-center" style="margin-bottom: 1.5rem;">
                    <h3 style="font-family: 'Outfit', sans-serif; font-size: 1.25rem; color: var(--text-main);">Other Media & Video Assets</h3>
                    <button class="btn btn-gradient btn-sm" id="upload-asset-btn">+ Upload Asset</button>
                </div>
                
                ${movie.media_assets.filter(a => a.asset_type !== 'poster' && a.asset_type !== 'backdrop').length === 0 ? '<div class="empty-state">No other media assets uploaded for this movie</div>' : ''}
                
                <div class="asset-grid" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 1.25rem;">
                    ${movie.media_assets.filter(a => a.asset_type !== 'poster' && a.asset_type !== 'backdrop').map(a => `
                        <div class="asset-card" style="border: 1px solid var(--border); border-radius: 0.75rem; overflow: hidden; background: var(--surface-card);">
                            ${a.asset_type === AssetType.TRAILER || a.asset_type === AssetType.VIDEO || a.asset_type === 'clip'
                                ? `<video src="${a.url}" style="width: 100%; height: 160px; object-fit: cover; background: #000;" controls></video>` 
                                : `<img src="${a.url}" style="width: 100%; height: 160px; object-fit: cover; display: block;" alt="${a.asset_type}">`
                            }
                            <div style="padding: 0.85rem; background: var(--surface); display: flex; justify-content: space-between; align-items: center; border-top: 1px solid var(--border);">
                                <span class="badge badge-gold" style="font-size: 0.7rem;">${a.asset_type}</span>
                                <button class="btn-icon delete-asset-btn" data-id="${a.id}" style="color: var(--danger);" title="Delete Asset">🗑️</button>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;

        container.querySelector('#back-btn').addEventListener('click', () => router.navigate('/movies'));
        container.querySelector('#edit-btn').addEventListener('click', () => router.navigate(`/movies/edit/${movie.id}`));

        // Delete asset
        container.querySelectorAll('.delete-asset-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = btn.getAttribute('data-id');
                modal.confirm({
                    title: 'Delete Media Asset',
                    message: 'Are you sure you want to delete this media asset?',
                    onConfirm: async () => {
                        try {
                            await api.delete(`/movies/assets/${id}`);
                            toast.success('Asset deleted successfully');
                            movie = await api.get(`/movies/${params.id}`);
                            render();
                        } catch(e) {}
                    }
                });
            });
        });

        // Add Cast Modal
        container.querySelector('#add-cast-btn').addEventListener('click', () => {
            const formHtml = `
                <form id="cast-form">
                    <div class="form-group">
                        <label>Actor / Person Name *</label>
                        <input type="text" name="person_name" placeholder="e.g. Cillian Murphy, Robert Downey Jr." required>
                    </div>
                    <div class="form-group">
                        <label>Character Role *</label>
                        <input type="text" name="character" placeholder="e.g. J. Robert Oppenheimer, Lewis Strauss" required>
                    </div>
                    <div class="form-group">
                        <label>Billing Order</label>
                        <input type="number" name="order" value="0">
                    </div>
                </form>
            `;
            modal.show({
                title: 'Add Cast Member',
                content: formHtml,
                actions: [
                    { label: 'Cancel', class: 'btn-outline', onClick: close => close() },
                    { label: 'Add Cast', class: 'btn-gradient', onClick: async (close, body) => {
                        const form = body.querySelector('#cast-form');
                        if (!form.checkValidity()) { form.reportValidity(); return; }
                        const fd = new FormData(form);
                        try {
                            const personName = fd.get('person_name').trim();
                            const newPerson = await api.post('/people/', { name: personName });
                            
                            await api.post(`/movies/${movie.id}/cast`, {
                                person_id: newPerson.id,
                                character: fd.get('character').trim(),
                                order: parseInt(fd.get('order')) || 0
                            });
                            toast.success(`Added ${personName} to cast`);
                            close();
                            movie = await api.get(`/movies/${params.id}`);
                            render();
                        } catch(e) {}
                    }}
                ]
            });
        });

        // Add Crew Modal
        container.querySelector('#add-crew-btn').addEventListener('click', () => {
            const formHtml = `
                <form id="crew-form">
                    <div class="form-group">
                        <label>Crew Member Name *</label>
                        <input type="text" name="person_name" placeholder="e.g. Christopher Nolan, Hans Zimmer" required>
                    </div>
                    <div class="form-group">
                        <label>Job Title *</label>
                        <input type="text" name="job" placeholder="e.g. Director, Composer, Producer" required>
                    </div>
                    <div class="form-group">
                        <label>Department *</label>
                        <input type="text" name="department" placeholder="e.g. Directing, Sound, Production" required>
                    </div>
                </form>
            `;
            modal.show({
                title: 'Add Crew Member',
                content: formHtml,
                actions: [
                    { label: 'Cancel', class: 'btn-outline', onClick: close => close() },
                    { label: 'Add Crew', class: 'btn-gradient', onClick: async (close, body) => {
                        const form = body.querySelector('#crew-form');
                        if (!form.checkValidity()) { form.reportValidity(); return; }
                        const fd = new FormData(form);
                        try {
                            const personName = fd.get('person_name').trim();
                            const newPerson = await api.post('/people/', { name: personName });

                            await api.post(`/movies/${movie.id}/crew`, {
                                person_id: newPerson.id,
                                department: fd.get('department').trim(),
                                job: fd.get('job').trim()
                            });
                            toast.success(`Added ${personName} to crew`);
                            close();
                            movie = await api.get(`/movies/${params.id}`);
                            render();
                        } catch(e) {}
                    }}
                ]
            });
        });

        // Upload Asset Modal
        container.querySelector('#upload-asset-btn').addEventListener('click', () => {
            const formHtml = `
                <form id="asset-form">
                    <div class="form-group">
                        <label>Select File</label>
                        <input type="file" name="file" id="modal_file_input" accept="image/*,video/*" required>
                    </div>
                    <div class="form-group">
                        <label>Asset Type</label>
                        <select name="asset_type" id="modal_asset_type" required>
                            <option value="trailer">🎬 Trailer Video</option>
                            <option value="clip">📼 Video Clip</option>
                            <option value="video">🎥 Full Video</option>
                            <option value="poster">🖼️ Poster Image</option>
                            <option value="backdrop">🌄 Backdrop Image</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Title (Optional)</label>
                        <input type="text" name="title" placeholder="e.g. Official Trailer 1">
                    </div>
                </form>
            `;
            const activeModal = modal.show({
                title: 'Upload Media Asset',
                content: formHtml,
                actions: [
                    { label: 'Cancel', class: 'btn-outline', onClick: close => close() },
                    { label: 'Upload', class: 'btn-gradient', onClick: async (close, body) => {
                        const form = body.querySelector('#asset-form');
                        if (!form.checkValidity()) { form.reportValidity(); return; }
                        
                        const fd = new FormData(form);
                        try {
                            await api.postMultipart(`/movies/${movie.id}/assets`, fd);
                            toast.success('Asset uploaded successfully');
                            close();
                            movie = await api.get(`/movies/${params.id}`);
                            render();
                        } catch(e) {}
                    }}
                ]
            });

            if (activeModal && activeModal.bodyEl) {
                const fileIn = activeModal.bodyEl.querySelector('#modal_file_input');
                const selectIn = activeModal.bodyEl.querySelector('#modal_asset_type');
                
                fileIn.addEventListener('change', (e) => {
                    if (e.target.files.length > 0) {
                        const file = e.target.files[0];
                        const isVideo = file.type.startsWith('video/') || /\.(mp4|mkv|webm|avi|mov|m4v|3gp|flv)$/i.test(file.name);
                        
                        if (isVideo) {
                            selectIn.innerHTML = `
                                <option value="trailer">🎬 Trailer Video</option>
                                <option value="clip">📼 Video Clip</option>
                                <option value="video">🎥 Full Video</option>
                            `;
                        } else {
                            selectIn.innerHTML = `
                                <option value="poster">🖼️ Poster Image</option>
                                <option value="backdrop">🌄 Backdrop Image</option>
                                <option value="still">📸 Movie Still</option>
                            `;
                        }
                    }
                });
            }
        });
    };

    render();
    return container;
}

