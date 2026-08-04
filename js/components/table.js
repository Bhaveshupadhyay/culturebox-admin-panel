export class Table {
    constructor({ columns, fetchData, onRowClick, actions = [] }) {
        this.columns = columns;
        this.fetchData = fetchData;
        this.onRowClick = onRowClick;
        this.actions = actions; // e.g., [{ label: 'Edit', onClick: (row) => {} }]
        
        this.state = {
            data: [],
            page: 1,
            size: 10,
            search: '',
            hasNext: false,
            loading: false
        };

        this.element = document.createElement('div');
        this.element.className = 'table-container material-card';
        this.renderLayout();
        this.load();
    }

    renderLayout() {
        this.element.innerHTML = `
            <div class="table-controls">
                <div class="search-box">
                    <input type="text" placeholder="Search..." id="table-search" value="${this.state.search}">
                    <button class="btn btn-outline" id="table-search-btn">Search</button>
                </div>
                <button class="btn btn-outline btn-icon" id="table-refresh-btn">↻</button>
            </div>
            <div class="table-wrapper" style="overflow-x: auto;">
                <table>
                    <thead>
                        <tr>
                            ${this.columns.map(c => `<th>${c.label}</th>`).join('')}
                            ${this.actions.length ? '<th>Actions</th>' : ''}
                        </tr>
                    </thead>
                    <tbody id="table-body">
                    </tbody>
                </table>
            </div>
            <div class="pagination">
                <span id="page-info">Page ${this.state.page}</span>
                <div class="pagination-controls">
                    <button class="btn btn-outline" id="page-prev" ${this.state.page <= 1 ? 'disabled' : ''}>Previous</button>
                    <button class="btn btn-outline" id="page-next" ${!this.state.hasNext ? 'disabled' : ''}>Next</button>
                </div>
            </div>
        `;

        this.element.querySelector('#table-search-btn').addEventListener('click', () => {
            this.state.search = this.element.querySelector('#table-search').value;
            this.state.page = 1;
            this.load();
        });

        this.element.querySelector('#table-refresh-btn').addEventListener('click', () => this.load());

        this.element.querySelector('#page-prev').addEventListener('click', () => {
            if (this.state.page > 1) {
                this.state.page--;
                this.load();
            }
        });

        this.element.querySelector('#page-next').addEventListener('click', () => {
            if (this.state.hasNext) {
                this.state.page++;
                this.load();
            }
        });
    }

    async load() {
        const tbody = this.element.querySelector('#table-body');
        tbody.innerHTML = `<tr><td colspan="${this.columns.length + (this.actions.length ? 1 : 0)}" class="empty-state"><div class="skeleton" style="height:40px;width:100%;margin-bottom:10px;"></div><div class="skeleton" style="height:40px;width:100%;"></div></td></tr>`;
        
        try {
            const result = await this.fetchData({
                page: this.state.page,
                size: this.state.size,
                search: this.state.search
            });
            
            this.state.data = result.items || [];
            this.state.hasNext = result.has_next || false;
            
            this.renderRows();
            this.updatePagination();
        } catch (e) {
            tbody.innerHTML = `<tr><td colspan="${this.columns.length + (this.actions.length ? 1 : 0)}" class="empty-state error-msg">Failed to load data</td></tr>`;
        }
    }

    renderRows() {
        const tbody = this.element.querySelector('#table-body');
        tbody.innerHTML = '';
        
        if (this.state.data.length === 0) {
            tbody.innerHTML = `<tr><td colspan="${this.columns.length + (this.actions.length ? 1 : 0)}" class="empty-state">No data found</td></tr>`;
            return;
        }

        this.state.data.forEach(row => {
            const tr = document.createElement('tr');
            if (this.onRowClick) {
                tr.style.cursor = 'pointer';
                tr.addEventListener('click', (e) => {
                    // Prevent triggering if action button was clicked
                    if (!e.target.closest('.action-btn')) {
                        this.onRowClick(row);
                    }
                });
            }

            this.columns.forEach(col => {
                const td = document.createElement('td');
                const val = typeof col.key === 'function' ? col.key(row) : row[col.key];
                if (col.render) {
                    td.innerHTML = col.render(val, row);
                } else {
                    td.textContent = val !== null && val !== undefined ? val : '-';
                }
                tr.appendChild(td);
            });

            if (this.actions.length) {
                const td = document.createElement('td');
                this.actions.forEach(action => {
                    const btn = document.createElement('button');
                    btn.className = `btn action-btn ${action.class || 'btn-outline'}`;
                    btn.textContent = action.label;
                    btn.style.marginRight = '0.5rem';
                    btn.addEventListener('click', () => action.onClick(row));
                    td.appendChild(btn);
                });
                tr.appendChild(td);
            }

            tbody.appendChild(tr);
        });
    }

    updatePagination() {
        this.element.querySelector('#page-info').textContent = `Page ${this.state.page}`;
        this.element.querySelector('#page-prev').disabled = this.state.page <= 1;
        this.element.querySelector('#page-next').disabled = !this.state.hasNext;
    }

    getElement() {
        return this.element;
    }
}
