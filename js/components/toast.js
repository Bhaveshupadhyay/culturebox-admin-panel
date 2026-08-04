export const toast = {
    show(message, type = 'info') {
        const container = document.getElementById('toast-container');
        if (!container) return;

        const toastEl = document.createElement('div');
        toastEl.className = `toast ${type}`;
        toastEl.textContent = message;

        container.appendChild(toastEl);

        setTimeout(() => {
            toastEl.style.animation = 'slideIn 0.3s ease-out reverse forwards';
            setTimeout(() => {
                toastEl.remove();
            }, 300);
        }, 3000);
    },
    success(message) { this.show(message, 'success'); },
    error(message) { this.show(message, 'error'); },
    info(message) { this.show(message, 'info'); }
};
