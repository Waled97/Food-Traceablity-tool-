/**
 * APP MODULE
 * Main application controller
 * FSSC 22000 v6 Food Traceability Tool
 */

const app = (function() {
    'use strict';

    // View registry
    const views = {};

    let currentView = null;

    function init() {
        setupNavigation();
        setupMobileMenu();
        updateCurrentDate();
        setupModalOverlay();

        // Register all view modules
        registerView('dashboard', DashboardView);
        registerView('traceability', TraceabilityView);
        registerView('quality', QualityView);
        registerView('haccp', HaccpView);
        registerView('suppliers', SuppliersView);
        registerView('capa', CapaView);
        registerView('training', TrainingView);

        // Load default view
        loadView('dashboard');

        showToast('Application chargée avec succès', 'success');
    }

    function registerView(name, viewModule) {
        views[name] = viewModule;
    }

    function loadView(viewName) {
        if (!views[viewName]) {
            console.error(`View "${viewName}" not registered`);
            return;
        }

        currentView = viewName;

        // Update sidebar active state
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.toggle('active', link.dataset.view === viewName);
        });

        // Close mobile sidebar
        document.getElementById('sidebar').classList.remove('open');

        // Render view
        const contentArea = document.getElementById('contentArea');
        contentArea.innerHTML = views[viewName].render();

        // Initialize view events and logic
        if (typeof views[viewName].init === 'function') {
            views[viewName].init();
        }

        // Scroll to top
        contentArea.scrollTop = 0;
    }

    function setupNavigation() {
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const viewName = link.dataset.view;
                if (viewName) loadView(viewName);
            });
        });
    }

    function setupMobileMenu() {
        const menuToggle = document.getElementById('menuToggle');
        const sidebar = document.getElementById('sidebar');

        if (menuToggle) {
            menuToggle.addEventListener('click', () => {
                sidebar.classList.toggle('open');
            });
        }

        // Close sidebar when clicking outside on mobile
        document.addEventListener('click', (e) => {
            if (window.innerWidth <= 768) {
                if (!sidebar.contains(e.target) && !menuToggle.contains(e.target)) {
                    sidebar.classList.remove('open');
                }
            }
        });
    }

    function updateCurrentDate() {
        const dateEl = document.getElementById('currentDate');
        if (dateEl) {
            const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
            dateEl.textContent = new Date().toLocaleDateString('fr-FR', options);
        }
    }

    // ==================== MODAL SYSTEM ====================

    function openModal(title, contentHtml, onConfirm) {
        const modalTitle = document.getElementById('modalTitle');
        const modalBody = document.getElementById('modalBody');
        const overlay = document.getElementById('modalOverlay');

        modalTitle.textContent = title;
        modalBody.innerHTML = contentHtml;

        if (onConfirm) {
            const confirmBtn = document.createElement('button');
            confirmBtn.className = 'btn btn-primary mt-2';
            confirmBtn.textContent = 'Enregistrer';
            confirmBtn.onclick = () => {
                const result = onConfirm();
                if (result !== false) closeModal();
            };
            modalBody.appendChild(confirmBtn);
        }

        overlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeModal() {
        const overlay = document.getElementById('modalOverlay');
        overlay.classList.remove('active');
        document.body.style.overflow = '';
    }

    function setupModalOverlay() {
        const overlay = document.getElementById('modalOverlay');
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) closeModal();
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') closeModal();
        });
    }

    // ==================== TOAST NOTIFICATIONS ====================

    function showToast(message, type = 'info', duration = 3000) {
        const container = document.getElementById('toastContainer');
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;

        const icons = {
            success: 'fa-check-circle',
            error: 'fa-times-circle',
            warning: 'fa-exclamation-triangle',
            info: 'fa-info-circle'
        };

        toast.innerHTML = `
            <i class="fas ${icons[type] || icons.info}"></i>
            <span>${message}</span>
        `;

        container.appendChild(toast);

        // Auto remove
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateX(100%)';
            setTimeout(() => toast.remove(), 300);
        }, duration);
    }

    // ==================== DATA ACTIONS ====================

    function exportAllData() {
        try {
            DataStore.downloadCSV('all', `traceabilite_export_${new Date().toISOString().slice(0,10)}.csv`);
            showToast('Export CSV réussi', 'success');
        } catch (e) {
            showToast('Erreur lors de l\'export', 'error');
            console.error(e);
        }
    }

    function resetData() {
        if (confirm('Êtes-vous sûr de vouloir réinitialiser toutes les données aux valeurs de démonstration ?')) {
            DataStore.resetData();
            loadView(currentView); // reload current view
            showToast('Données réinitialisées', 'warning');
        }
    }

    // ==================== HELPERS ====================

    function formatDate(dateStr) {
        if (!dateStr) return '-';
        const d = new Date(dateStr);
        if (isNaN(d)) return dateStr;
        return d.toLocaleDateString('fr-FR');
    }

    function formatDateTime(dateTimeStr) {
        if (!dateTimeStr) return '-';
        const d = new Date(dateTimeStr);
        if (isNaN(d)) return dateTimeStr;
        return d.toLocaleString('fr-FR');
    }

    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    function getStatusBadge(status) {
        const map = {
            'Conforme': 'badge-success',
            'Non-conforme': 'badge-danger',
            'Critique': 'badge-danger',
            'Majeure': 'badge-warning',
            'Mineure': 'badge-info',
            'Ouvert': 'badge-warning',
            'Clôturé': 'badge-success',
            'Actif': 'badge-success',
            'Inactif': 'badge-secondary',
            'Approuvé': 'badge-success',
            'Sous surveillance': 'badge-warning',
            'Refusé': 'badge-danger',
            'Valide': 'badge-success',
            'À renouveler': 'badge-warning',
            'Expiré': 'badge-danger',
            'completed': 'badge-success',
            'in-progress': 'badge-info',
            'qc-failed': 'badge-danger'
        };
        const cls = map[status] || 'badge-secondary';
        return `<span class=\"badge ${cls}\">${status}</span>`;
    }

    // Public API
    return {
        init,
        loadView,
        openModal,
        closeModal,
        showToast,
        exportAllData,
        resetData,
        formatDate,
        formatDateTime,
        escapeHtml,
        getStatusBadge
    };
})();

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', app.init);
