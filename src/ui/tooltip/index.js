import { htmlToDOM } from "@/lib/utils.js";
import template from "./template.html?raw";

export class Tooltip {
    constructor() {
        this.root = htmlToDOM(template);
        this.codeEl = this.root.querySelector('#tooltip-code');
        this.labelEl = this.root.querySelector('#tooltip-label');
    }

    dom() {
        return this.root;
    }

    /**
     * Affiche le tooltip avec les données
     * @param {Object} infos - { code, libelle } 
     * @param {MouseEvent} e 
     */
    show(infos, e) {
        this.codeEl.textContent = infos.code;
        this.labelEl.textContent = infos.libelle;

        this.root.classList.remove('hidden');
        this.move(e);
    }

    hide() {
        this.root.classList.add('hidden');
    }

    /**
     * Déplace le tooltip
     * @param {MouseEvent} e 
     */
    move(e) {
        const x = e.clientX + 15;
        const y = e.clientY + 15;
        this.root.style.left = `${x}px`;
        this.root.style.top = `${y}px`;
    }
}
