import { api } from '../services/api.js';
import { toast } from '../components/toast.js';
import { modal } from '../components/modal.js';
import { Table } from '../components/table.js';

export async function PeoplePage() {
    const container = document.createElement('div');
    
    const header = document.createElement('div');
    header.className = 'page-actions';
    header.innerHTML = `
        <h2>People (Cast & Crew)</h2>
        <button class="btn btn-primary" id="add-person-btn">Add Person</button>
    `;
    container.appendChild(header);

    const table = new Table({
        columns: [
            { label: 'Name', key: 'name' },
            { label: 'Biography', key: 'biography', render: v => v ? (v.length > 50 ? v.substring(0, 50) + '...' : v) : '-' }
        ],
        fetchData: async (params) => {
            try {
                const data = await api.get('/people/', params);
                if (Array.isArray(data)) {
                    return { items: data, has_next: false, page: 1, size: data.length };
                }
                return data || { items: [], has_next: false, page: 1, size: 0 };
            } catch (e) {
                return { items: [], has_next: false, page: 1, size: 0 };
            }
        }
    });

    container.appendChild(table.getElement());

    header.querySelector('#add-person-btn').addEventListener('click', () => {
        modal.show({
            title: 'Add Person',
            content: `
                <form id="person-form">
                    <div class="form-group">
                        <label>Name</label>
                        <input type="text" name="name" required>
                    </div>
                    <div class="form-group">
                        <label>Biography</label>
                        <textarea name="biography"></textarea>
                    </div>
                    <div class="form-group">
                        <label>Profile Path (Optional URL)</label>
                        <input type="text" name="profile_path">
                    </div>
                </form>
            `,
            actions: [
                { label: 'Cancel', class: 'btn-outline', onClick: c => c() },
                { label: 'Save', class: 'btn-primary', onClick: async (close, body) => {
                    const form = body.querySelector('#person-form');
                    if (!form.checkValidity()) { form.reportValidity(); return; }
                    const fd = new FormData(form);
                    try {
                        await api.post('/people/', {
                            name: fd.get('name'),
                            biography: fd.get('biography') || null,
                            profile_path: fd.get('profile_path') || null
                        });
                        toast.success('Person created');
                        close();
                        table.load();
                    } catch(e) {}
                }}
            ]
        });
    });

    return container;
}
