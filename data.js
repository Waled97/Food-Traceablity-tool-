/**
 * DATA MODULE
 * Centralized data management with LocalStorage persistence
 * FSSC 22000 v6 Food Traceability Tool
 */

const DataStore = (function() {
    'use strict';

    // Demo data for all modules
    const initialData = {
        // Traceability - Production batches
        batches: [
            { id: 'LOT-2024-001', product: 'Yaourt Nature', quantity: 500, unit: 'pots', date: '2024-01-15', supplierLot: 'LAIT-2024-089', status: 'completed', steps: { reception: true, production: true, qc: true, storage: true, shipping: true } },
            { id: 'LOT-2024-002', product: 'Yaourt Fraise', quantity: 350, unit: 'pots', date: '2024-01-16', supplierLot: 'LAIT-2024-090', status: 'completed', steps: { reception: true, production: true, qc: true, storage: true, shipping: true } },
            { id: 'LOT-2024-003', product: 'Fromage Blanc', quantity: 200, unit: 'barquettes', date: '2024-01-18', supplierLot: 'LAIT-2024-091', status: 'in-progress', steps: { reception: true, production: true, qc: true, storage: true, shipping: false } },
            { id: 'LOT-2024-004', product: 'Crème Fraîche', quantity: 150, unit: 'pots', date: '2024-01-20', supplierLot: 'LAIT-2024-092', status: 'in-progress', steps: { reception: true, production: true, qc: false, storage: false, shipping: false } },
            { id: 'LOT-2024-005', product: 'Beurre Doux', quantity: 100, unit: 'moules', date: '2024-01-22', supplierLot: 'LAIT-2024-093', status: 'qc-failed', steps: { reception: true, production: true, qc: false, storage: false, shipping: false } }
        ],

        // Quality control tests
        qualityTests: [
            { id: 'QC-001', batchId: 'LOT-2024-001', type: 'Microbiologie', parameter: 'E. coli', result: '<10 UFC/g', limit: '<10 UFC/g', status: 'Conforme', date: '2024-01-15', analyst: 'M. Dubois' },
            { id: 'QC-002', batchId: 'LOT-2024-001', type: 'Physico-chimique', parameter: 'pH', result: '4.45', limit: '4.2 - 4.6', status: 'Conforme', date: '2024-01-15', analyst: 'M. Dubois' },
            { id: 'QC-003', batchId: 'LOT-2024-001', type: 'Microbiologie', parameter: 'Listeria', result: 'Absence/25g', limit: 'Absence/25g', status: 'Conforme', date: '2024-01-15', analyst: 'Mme Lefranc' },
            { id: 'QC-004', batchId: 'LOT-2024-002', type: 'Microbiologie', parameter: 'E. coli', result: '<10 UFC/g', limit: '<10 UFC/g', status: 'Conforme', date: '2024-01-16', analyst: 'M. Dubois' },
            { id: 'QC-005', batchId: 'LOT-2024-002', type: 'Physico-chimique', parameter: 'pH', result: '4.55', limit: '4.2 - 4.6', status: 'Conforme', date: '2024-01-16', analyst: 'M. Dubois' },
            { id: 'QC-006', batchId: 'LOT-2024-005', type: 'Microbiologie', parameter: 'E. coli', result: '45 UFC/g', limit: '<10 UFC/g', status: 'Non-conforme', date: '2024-01-22', analyst: 'Mme Lefranc' },
            { id: 'QC-007', batchId: 'LOT-2024-005', type: 'Physico-chimique', parameter: 'pH', result: '4.8', limit: '4.2 - 4.6', status: 'Non-conforme', date: '2024-01-22', analyst: 'M. Dubois' }
        ],

        // HACCP - Critical Control Points
        haccpPoints: [
            { id: 'CCP-01', name: 'Pasteurisation', type: 'CCP', criticalLimit: '72°C / 15s', monitoring: 'Température continue', frequency: 'Chaque lot', responsible: 'Opérateur ligne', lastCheck: '2024-01-22', status: 'Actif' },
            { id: 'CCP-02', name: 'Détection métaux', type: 'CCP', criticalLimit: 'Fe ≥ 2mm, Non-Fe ≥ 2.5mm', monitoring: 'Test avant production', frequency: 'Début de poste', responsible: 'Opérateur emb.', lastCheck: '2024-01-22', status: 'Actif' },
            { id: 'CCP-03', name: 'Refroidissement rapide', type: 'CCP', criticalLimit: 'T° < 4°C en < 4h', monitoring: 'Enregistrement T°', frequency: 'Chaque lot', responsible: 'Opérateur froid', lastCheck: '2024-01-21', status: 'Actif' },
            { id: 'OPRP-01', name: 'Contrôle fournisseurs', type: 'OPRP', criticalLimit: 'Score audit > 80%', monitoring: 'Audit annuel', frequency: 'Annuel', responsible: 'Responsable achats', lastCheck: '2024-01-10', status: 'Actif' },
            { id: 'OPRP-02', name: 'Nettoyage CIP', type: 'OPRP', criticalLimit: 'Conductivité < 50 µS/cm', monitoring: 'Vérification CIP', frequency: 'Après chaque lot', responsible: 'Responsable hygiene', lastCheck: '2024-01-22', status: 'Actif' }
        ],

        haccpLogs: [
            { id: 'LOG-001', ccpId: 'CCP-01', date: '2024-01-22 08:30', value: '72.5°C', result: 'Conforme', action: 'Aucune', operator: 'J. Martin' },
            { id: 'LOG-002', ccpId: 'CCP-01', date: '2024-01-22 10:15', value: '71.8°C', result: 'Conforme', action: 'Aucune', operator: 'J. Martin' },
            { id: 'LOG-003', ccpId: 'CCP-02', date: '2024-01-22 06:00', value: 'Test réussi', result: 'Conforme', action: 'Aucune', operator: 'S. Petit' },
            { id: 'LOG-004', ccpId: 'CCP-03', date: '2024-01-21 14:20', value: '3.8°C / 3h30', result: 'Conforme', action: 'Aucune', operator: 'L. Bernard' },
            { id: 'LOG-005', ccpId: 'CCP-01', date: '2024-01-20 09:00', value: '68.5°C', result: 'Non-conforme', action: 'Arrêt ligne + repro', operator: 'J. Martin' }
        ],

        // Suppliers
        suppliers: [
            { id: 'F-001', name: 'Laiterie du Nord', category: 'Matières premières', riskLevel: 'Faible', status: 'Approuvé', lastAudit: '2024-01-10', score: 92, fraudRisk: 'Faible' },
            { id: 'F-002', name: 'Fruits & Co', category: 'Ingrédients', riskLevel: 'Moyen', status: 'Approuvé', lastAudit: '2023-11-15', score: 85, fraudRisk: 'Moyen' },
            { id: 'F-003', name: 'Emballages Pro', category: 'Emballages', riskLevel: 'Faible', status: 'Approuvé', lastAudit: '2023-12-20', score: 88, fraudRisk: 'Faible' },
            { id: 'F-004', name: 'Additifs SA', category: 'Additifs', riskLevel: 'Élevé', status: 'Sous surveillance', lastAudit: '2023-09-05', score: 72, fraudRisk: 'Élevé' },
            { id: 'F-005', name: 'Transport Froid', category: 'Logistique', riskLevel: 'Moyen', status: 'Approuvé', lastAudit: '2024-01-05', score: 80, fraudRisk: 'Moyen' }
        ],

        // CAPA & Non-conformities
        capa: [
            { id: 'NC-2024-001', date: '2024-01-22', type: 'Microbiologie', description: 'E. coli détecté > limite LOT-2024-005', severity: 'Critique', status: 'Ouvert', rootCause: 'En cours', correctiveAction: 'En cours', dueDate: '2024-02-05', responsible: 'Responsable QC' },
            { id: 'NC-2024-002', date: '2024-01-18', type: 'Documentaire', description: 'Enregistrement CCP incomplet', severity: 'Mineure', status: 'Clôturé', rootCause: 'Oubli opérateur', correctiveAction: 'Réunion + reformation', dueDate: '2024-01-25', responsible: 'Responsable Hygiène' },
            { id: 'NC-2024-003', date: '2024-01-15', type: 'Équipement', description: 'Détecteur métaux dysfonctionnement', severity: 'Majeure', status: 'Clôturé', rootCause: 'Usure capteur', correctiveAction: 'Remplacement + calibrage', dueDate: '2024-01-16', responsible: 'Maintenance' },
            { id: 'NC-2024-004', date: '2024-01-10', type: 'Fournisseur', description: 'Livraison hors température', severity: 'Majeure', status: 'Ouvert', rootCause: 'Panne camion frigo', correctiveAction: 'Nouveau contrat transport', dueDate: '2024-02-01', responsible: 'Responsable Achats' },
            { id: 'NC-2023-015', date: '2023-12-05', type: 'Microbiologie', description: 'TMA dépassement seuil alerte', severity: 'Majeure', status: 'Clôturé', rootCause: 'Dérive pasteurisation', correctiveAction: 'Réglage + validation', dueDate: '2023-12-10', responsible: 'Responsable Prod' }
        ],

        // Training
        trainingRecords: [
            { id: 'FOR-001', employee: 'Jean Martin', role: 'Opérateur ligne', training: 'Hygiène alimentaire - Niveau 1', date: '2024-01-10', expiry: '2025-01-10', status: 'Valide', score: 95 },
            { id: 'FOR-002', employee: 'Sophie Petit', role: 'Opérateur emb.', training: 'Détection métaux & X-ray', date: '2023-06-15', expiry: '2024-06-15', status: 'À renouveler', score: 88 },
            { id: 'FOR-003', employee: 'Luc Bernard', role: 'Opérateur froid', training: 'HACCP - Opérateurs', date: '2024-01-05', expiry: '2025-01-05', status: 'Valide', score: 92 },
            { id: 'FOR-004', employee: 'Marie Dubois', role: 'Responsable QC', training: 'Auditeur interne FSSC 22000', date: '2023-03-20', expiry: '2025-03-20', status: 'Valide', score: 98 },
            { id: 'FOR-005', employee: 'Pierre Lefranc', role: 'Responsable Prod', training: 'Gestion des non-conformités', date: '2023-09-10', expiry: '2024-09-10', status: 'Valide', score: 90 }
        ],

        trainingMatrix: [
            { skill: 'Hygiène N1', employees: ['Jean Martin', 'Sophie Petit', 'Luc Bernard'], completion: 100 },
            { skill: 'HACCP Opérateur', employees: ['Jean Martin', 'Luc Bernard'], completion: 67 },
            { skill: 'Détection Métaux', employees: ['Sophie Petit'], completion: 33 },
            { skill: 'Manipulation Allergènes', employees: ['Jean Martin', 'Sophie Petit'], completion: 67 },
            { skill: 'Gestion Crise Rappel', employees: ['Marie Dubois', 'Pierre Lefranc'], completion: 67 }
        ],

        // Culture survey (simplified)
        cultureScores: {
            engagement: 78,
            communication: 82,
            training: 85,
            reporting: 70,
            leadership: 80,
            year: 2024
        }
    };

    const STORAGE_KEY = 'foodTraceabilityData_v1';

    function init() {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (!stored) {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(initialData));
            return { ...initialData };
        }
        try {
            return JSON.parse(stored);
        } catch (e) {
            console.error('Failed to parse stored data, resetting to initial', e);
            localStorage.setItem(STORAGE_KEY, JSON.stringify(initialData));
            return { ...initialData };
        }
    }

    function getData() {
        return init();
    }

    function saveData(data) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    }

    function resetData() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(initialData));
        return { ...initialData };
    }

    // CRUD helpers
    function getAll(collection) {
        const data = getData();
        return data[collection] || [];
    }

    function getById(collection, id) {
        return getAll(collection).find(item => item.id === id);
    }

    function addItem(collection, item) {
        const data = getData();
        if (!data[collection]) data[collection] = [];
        data[collection].push(item);
        saveData(data);
        return item;
    }

    function updateItem(collection, id, updates) {
        const data = getData();
        const index = data[collection].findIndex(item => item.id === id);
        if (index !== -1) {
            data[collection][index] = { ...data[collection][index], ...updates };
            saveData(data);
            return data[collection][index];
        }
        return null;
    }

    function deleteItem(collection, id) {
        const data = getData();
        const initialLength = data[collection].length;
        data[collection] = data[collection].filter(item => item.id !== id);
        if (data[collection].length !== initialLength) {
            saveData(data);
            return true;
        }
        return false;
    }

    // Export to CSV
    function exportToCSV(collection) {
        const items = getAll(collection);
        if (items.length === 0) return '';

        const headers = Object.keys(items[0]);
        const csvRows = [
            headers.join(';'),
            ...items.map(item => headers.map(h => {
                const val = item[h] ?? '';
                return String(val).includes(';') ? `"${val}"` : val;
            }).join(';'))
        ];
        return '\uFEFF' + csvRows.join('\n');
    }

    function exportAllToCSV() {
        const data = getData();
        let fullCSV = '=== FOOD TRACEABILITY EXPORT ===\n\n';
        for (const [key, items] of Object.entries(data)) {
            if (Array.isArray(items) && items.length > 0) {
                fullCSV += `--- ${key.toUpperCase()} ---\n`;
                fullCSV += exportToCSV(key) + '\n\n';
            }
        }
        return '\uFEFF' + fullCSV;
    }

    function downloadCSV(collection, filename) {
        const csv = collection === 'all' ? exportAllToCSV() : exportToCSV(collection);
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = filename || `${collection}_${new Date().toISOString().slice(0,10)}.csv`;
        link.click();
        URL.revokeObjectURL(link.href);
    }

    // Generate unique IDs
    function generateId(prefix) {
        const now = new Date();
        const dateStr = now.toISOString().slice(0,10).replace(/-/g,'');
        const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
        return `${prefix}-${dateStr}-${random}`;
    }

    return {
        init,
        getData,
        saveData,
        resetData,
        getAll,
        getById,
        addItem,
        updateItem,
        deleteItem,
        exportToCSV,
        exportAllToCSV,
        downloadCSV,
        generateId
    };
})();

// Make available globally
window.DataStore = DataStore;
