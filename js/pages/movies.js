import { api } from '../services/api.js';
import { Table } from '../components/table.js';
import { router } from '../router.js';
import { modal } from '../components/modal.js';
import { toast } from '../components/toast.js';

export async function MoviesPage() {
    const container = document.createElement('div');
    
    // Header
    const header = document.createElement('div');
    header.className = 'page-actions';
    header.innerHTML = `
        <div>
            <h2>Movie Catalog</h2>
            <p style="color: var(--text-muted); font-size: 0.9rem; margin-top: 0.25rem;">Manage movies, metadata, ratings, and video assets</p>
        </div>
        <button class="btn btn-gradient" id="add-movie-btn">+ Add New Movie</button>
    `;
    container.appendChild(header);

    const table = new Table({
        columns: [
            { 
                label: 'Title', 
                key: 'title',
                render: (val, row) => `
                    <div>
                        <div style="font-weight: 700; color: var(--text-main); font-size: 0.95rem;">${val}</div>
                        ${row.original_title ? `<div style="font-size: 0.75rem; color: var(--text-muted);">${row.original_title}</div>` : ''}
                    </div>
                `
            },
            { 
                label: 'Release Date', 
                key: 'release_date',
                render: (val) => val ? `<span style="color: var(--text-muted); font-weight: 600;">${val}</span>` : '-'
            },
            { 
                label: 'Rating', 
                key: 'rating',
                render: (val) => val !== null && val !== undefined ? `<span class="badge badge-gold">⭐ ${val}</span>` : '-'
            },
            { 
                label: 'Status', 
                key: 'is_active',
                render: (val) => `<span class="badge ${val ? 'badge-active' : 'badge-inactive'}">${val ? '● Active' : '○ Inactive'}</span>`
            }
        ],
        fetchData: async (params) => {
            const data = await api.get('/movies/', params);
            return data;
        },
        onRowClick: (row) => {
            router.navigate(`/movies/${row.id}`);
        },
        actions: [
            {
                label: 'Edit',
                class: 'btn-outline btn-sm',
                onClick: (row) => {
                    router.navigate(`/movies/edit/${row.id}`);
                }
            },
            {
                label: 'Delete',
                class: 'btn-danger btn-sm',
                onClick: (row) => {
                    modal.confirm({
                        title: 'Delete Movie',
                        message: `Are you sure you want to delete "${row.title}"?`,
                        onConfirm: async () => {
                            try {
                                await api.delete(`/movies/${row.id}`);
                                toast.success('Movie deleted successfully');
                                table.load();
                            } catch (e) {
                                // Error handled by api
                            }
                        }
                    });
                }
            }
        ]
    });

    container.appendChild(table.getElement());

    // Bind add button
    header.querySelector('#add-movie-btn').addEventListener('click', () => {
        router.navigate('/movies/new');
    });

    return container;
}

