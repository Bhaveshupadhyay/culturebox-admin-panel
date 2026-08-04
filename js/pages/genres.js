import { api } from '../services/api.js';
import { toast } from '../components/toast.js';
import { modal } from '../components/modal.js';

export async function GenresPage() {
    const container = document.createElement('div');
    
    // Header
    const header = document.createElement('div');
    header.className = 'page-actions';
    header.innerHTML = `
        <div>
            <h2>Movie Genres Catalog</h2>
            <p style="color: var(--text-muted); font-size: 0.9rem; margin-top: 0.25rem;">Organize and manage catalog genre categories</p>
        </div>
        <button class="btn btn-gradient" id="add-genre-btn">+ Add New Genre</button>
    `;
    container.appendChild(header);

    const contentDiv = document.createElement('div');
    container.appendChild(contentDiv);

    async function loadGenres() {
        contentDiv.innerHTML = `<div class="skeleton" style="height: 120px; width: 100%;"></div>`;
        try {
            const res = await api.get('/genres/');
            const genresList = Array.isArray(res) ? res : (res.items || []);

            if (genresList.length === 0) {
                contentDiv.innerHTML = `
                    <div class="material-card empty-state">
                        <h3>No Genres Found</h3>
                        <p style="margin-top: 0.5rem; color: var(--text-muted);">Get started by creating your first movie genre!</p>
                    </div>
                `;
                return;
            }

            // Render modern grid of genre cards
            contentDiv.innerHTML = `
                <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 1.5rem;">
                    ${genresList.map(g => `
                        <div class="material-card" style="display: flex; flex-direction: column; justify-content: space-between; gap: 1rem; position: relative; overflow: hidden;">
                            <div style="position: absolute; top: -15px; right: -15px; width: 70px; height: 70px; background: var(--primary-gradient); opacity: 0.15; border-radius: 50%; blur: 10px;"></div>
                            <div>
                                <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.5rem;">
                                    <span class="badge badge-gold">Genre</span>
                                    <span style="font-size: 0.75rem; color: var(--text-dim); font-family: monospace;">ID: ${g.id ? g.id.substring(0, 8) + '...' : '-'}</span>
                                </div>
                                <h3 style="font-family: 'Outfit', sans-serif; font-size: 1.4rem; color: var(--text-main);">${g.name}</h3>
                            </div>
                            <div style="display: flex; justify-content: flex-end; pt-2; border-top: 1px solid var(--border-light);">
                                <span style="font-size: 0.8rem; color: var(--text-muted);">Category Active</span>
                            </div>
                        </div>
                    `).join('')}
                </div>
            `;
        } catch (e) {
            contentDiv.innerHTML = `<div class="material-card empty-state error-msg">Failed to load genres</div>`;
        }
    }

    // Modal creation binding
    header.querySelector('#add-genre-btn').addEventListener('click', () => {
        modal.show({
            title: 'Create New Genre',
            content: `
                <form id="genre-form">
                    <div class="form-group">
                        <label>Genre Name *</label>
                        <input type="text" name="name" placeholder="e.g. Science Fiction, Action, Thriller" required>
                    </div>
                </form>
            `,
            actions: [
                { label: 'Cancel', class: 'btn-outline', onClick: c => c() },
                { 
                    label: 'Create Genre', 
                    class: 'btn-gradient', 
                    onClick: async (close, body) => {
                        const form = body.querySelector('#genre-form');
                        if (!form.checkValidity()) { form.reportValidity(); return; }
                        const name = new FormData(form).get('name');
                        try {
                            await api.post('/genres/', { name });
                            toast.success(`Genre "${name}" created successfully`);
                            close();
                            loadGenres();
                        } catch(e) {}
                    }
                }
            ]
        });
    });

    loadGenres();
    return container;
}

