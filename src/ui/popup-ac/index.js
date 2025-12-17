import { htmlToDOM } from "@/lib/utils.js";
import template from "./template.html?raw";

export class PopupAC {
    constructor() {
        this.root = htmlToDOM(template);
        this.dialog = this.root;

        this.els = {
            code: this.root.querySelector('#ac-code'),
            label: this.root.querySelector('#ac-label'),
            badgeYear: this.root.querySelector('#badge-year'),
            badgeUE: this.root.querySelector('#badge-ue'),
            statusText: this.root.querySelector('#status-text'),
            progressBar: this.root.querySelector('#progress-bar'),
            radios: this.root.querySelectorAll('input[name="ac-status"]'),
            btnCancel: this.root.querySelector('#btn-cancel'),
            btnSave: this.root.querySelector('#btn-save')
        };

        this.onSaveCallback = null;
        this.bindEvents();
    }


    bindEvents() {
        // Prévisualisation instantanée lors du changement de radio
        this.els.radios.forEach(radio => {
            radio.addEventListener('change', () => {
                this.updatePreview(parseInt(radio.value, 10));
            });
        });

        this.els.btnCancel.addEventListener('click', (e) => {
            e.preventDefault();
            this.close();
        });

        // Fermeture sur clic backdrop
        this.dialog.addEventListener('click', (e) => {
            const rect = this.dialog.getBoundingClientRect();
            const isInDialog = (rect.top <= e.clientY && e.clientY <= rect.top + rect.height &&
                rect.left <= e.clientX && e.clientX <= rect.left + rect.width);
            if (!isInDialog) this.close();
        });

        this.els.btnSave.addEventListener('click', (e) => {
            e.preventDefault();
            const selected = Array.from(this.els.radios).find(r => r.checked);
            if (selected && this.onSaveCallback) {
                this.onSaveCallback(parseInt(selected.value, 10));
            }
            this.close();
        });
    }

    dom() {
        return this.root;
    }

    /**
     * @param {Object} context - { ac, niveau, competence }
     * @param {number} currentStatus
     * @param {function} onSave
     */
    open(context, currentStatus, onSave) {
        // Remplir les infos
        const { ac, niveau, competence } = context;

        this.els.code.textContent = ac.code;
        this.els.label.textContent = ac.libelle;

        // Année
        this.els.badgeYear.textContent = niveau.annee;
        this.updateYearStyle(niveau.annee);

        // UE / Compétence
        this.els.badgeUE.textContent = competence.nom_court;

        // Reset inputs
        this.els.radios.forEach(r => {
            r.checked = parseInt(r.value, 10) === currentStatus;
        });

        // Update UI initiale
        this.updatePreview(currentStatus);

        this.onSaveCallback = onSave;

        if (typeof this.dialog.showModal === "function") {
            this.dialog.showModal();
        } else {
            this.dialog.setAttribute("open", "");
        }
    }

    close() {
        if (typeof this.dialog.close === "function") {
            this.dialog.close();
        } else {
            this.dialog.removeAttribute("open");
        }
    }

    updatePreview(status) {
        let text = "Non acquis";
        let progress = "0%";
        // Gradient colors: Red -> Orange -> Emerald
        let colorClass = "from-red-500 to-red-600";

        if (status === 1) {
            text = "En cours d'acquisition";
            progress = "50%";
            colorClass = "from-orange-500 to-orange-600";
        } else if (status === 2) {
            text = "Acquis";
            progress = "100%";
            colorClass = "from-emerald-500 to-emerald-600";
        }

        this.els.statusText.textContent = text;
        this.els.progressBar.style.width = progress;

        // Reset classes
        this.els.progressBar.className = `h-full rounded-full bg-gradient-to-r w-0 transition-all duration-500 ease-out ${colorClass}`;

        // Force reflow pour l'animation (hack)
        setTimeout(() => {
            this.els.progressBar.style.width = progress;
        }, 10);
    }

    updateYearStyle(year) {
        // Simple mapping couleur par année
        let color = "#94A3B8"; // Default slate
        let borderColor = "#475569";

        if (year === "BUT1") {
            color = "#06B6D4"; // Cyan
            borderColor = "rgba(6, 182, 212, 0.5)";
        } else if (year === "BUT2") {
            color = "#A855F7"; // Purple
            borderColor = "rgba(168, 85, 247, 0.5)";
        } else if (year === "BUT3") {
            color = "#EC4899"; // Pink
            borderColor = "rgba(236, 72, 153, 0.5)";
        }

        this.els.badgeYear.style.color = color;
        this.els.badgeYear.style.borderColor = borderColor;
        this.els.code.style.color = color; // Code couleur de l'année aussi
    }
}
