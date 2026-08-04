export const modal = {
    show({ title, content, actions = [], size = '' }) {
        const container = document.getElementById('modal-container');
        if (!container) return null;

        const modalEl = document.createElement('div');
        modalEl.className = `modal-content ${size}`;
        
        let actionsHtml = actions.map((action, i) => 
            `<button class="btn ${action.class || 'btn-primary'}" id="modal-btn-${i}">${action.label}</button>`
        ).join('');

        modalEl.innerHTML = `
            <div class="modal-header">
                <h3>${title}</h3>
                <button class="btn-icon" id="modal-close-btn">&times;</button>
            </div>
            <div class="modal-body"></div>
            <div class="modal-footer">
                ${actionsHtml}
            </div>
        `;
        
        const bodyEl = modalEl.querySelector('.modal-body');
        if (typeof content === 'string') {
            bodyEl.innerHTML = content;
        } else {
            bodyEl.appendChild(content);
        }

        container.innerHTML = '';
        container.appendChild(modalEl);
        container.classList.add('active');

        // Event listeners
        const closeBtn = modalEl.querySelector('#modal-close-btn');
        const close = () => {
            container.classList.remove('active');
            container.innerHTML = '';
        };
        closeBtn.addEventListener('click', close);

        actions.forEach((action, i) => {
            const btn = modalEl.querySelector(`#modal-btn-${i}`);
            btn.addEventListener('click', () => {
                if (action.onClick) action.onClick(close, bodyEl);
                else close();
            });
        });

        return { close, bodyEl, modalEl };
    },

    confirm({ title, message, onConfirm }) {
        this.show({
            title: title || 'Confirm Action',
            content: `<p>${message}</p>`,
            actions: [
                { label: 'Cancel', class: 'btn-outline', onClick: (close) => close() },
                { label: 'Confirm', class: 'btn-danger', onClick: (close) => {
                    onConfirm();
                    close();
                }}
            ]
        });
    }
};
