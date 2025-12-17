/**
 * Gère le profil de l'utilisateur et l'état de ses compétences (AC).
 */
class Profile {

    constructor() {
        // status (0: Non acquis, 1: En cours, 2: Acquis)
        this.data = {};
        this.load();
    }

    /**
     * Charge les données (pour l'instant du localStorage si dispo, ou vide)
     */
    load() {
        const dataSaved = localStorage.getItem('sae303-profile');
        if (dataSaved) {
            try {
                this.data = JSON.parse(dataSaved);
            } catch (e) {
                console.error("Erreur chargement profil", e);
                this.data = {};
            }
        }
    }

    /**
     * Réinitialise toutes les données
     */
    reset() {
        this.data = {};
        this.save();
    }

    /**
     * Sauvegarde les données
     */
    save() {
        localStorage.setItem('sae303-profile', JSON.stringify(this.data));
    }

    /**
     * Récupère le statut d'une AC
     * @param {string} code - Ex: "AC11.01"
     * @returns {number} 0, 1 ou 2
     */
    getStatus(code) {
        return this.data[code] || 0;
    }

    /**
     * Définit le statut d'une AC
     * @param {string} code 
     * @param {number} status 
     */
    setStatus(code, status) {
        this.data[code] = status;
        this.save();
    }

    /**
     * Exporte les données en JSON
     */
    exportData() {
        return JSON.stringify(this.data, null, 2);
    }

    /**
     * Importe les données depuis un JSON string
     */
    importData(jsonString) {
        try {
            const parsed = JSON.parse(jsonString);
            // Validation basique : on vérifie que c'est un objet
            if (typeof parsed === 'object' && parsed !== null) {
                // On pourrait vérifier les clés "AC..." mais on fait confiance pour l'instant
                this.data = parsed;
                this.save();
                return true;
            }
        } catch (e) {
            console.error("Erreur import JSON", e);
        }
        return false;
    }

    /**
     * Calcule les stats par compétence
     * @param {Object} dataAC - Le JSON complet des ACs
     * @returns {Object} - Ex: { "Comprendre": { current: 10, total: 20, percent: 50 }, ... }
     */
    calculateStats(dataAC) {
        if (!dataAC) return {};

        const stats = {};

        for (const key in dataAC) {
            const competData = dataAC[key];

            // Ignorer les clés qui ne sont pas des objets de compétence
            if (!competData || !competData.niveaux) continue;

            const name = competData.nom_court;
            let current = 0;
            let total = 0;

            for (const niveau of competData.niveaux) {
                for (const ac of niveau.acs) {
                    // Chaque AC vaut 2 points (0: Non acquis, 1: En cours, 2: Acquis)
                    total += 2;
                    current += this.getStatus(ac.code);
                }
            }

            const percent = total === 0 ? 0 : Math.round((current / total) * 1000) / 10; // 1 decimal

            stats[name] = {
                current,
                total,
                percent
            };
        }

        return stats;
    }
}

export { Profile };
