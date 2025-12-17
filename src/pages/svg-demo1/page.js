import gsap from "gsap";
import { PlaneteView } from "@/ui/planete";
import { htmlToDOM } from "@/lib/utils.js";
import template from "./template.html?raw";
import { Animation } from "@/lib/animation.js";
import { ButtonsView } from "@/ui/buttons/index.js";
import { StatsView } from "@/ui/stats/index.js";
import { PopupAC } from "@/ui/popup-ac/index.js";
import { Tooltip } from "@/ui/tooltip/index.js";
import { Profile } from "@/model/profile.js";
import { pn } from "@/model/programme.js";

// --- MODEL ---
let M = {
    dataAC: null,
    profile: null,

    init: async function () {
        this.profile = new Profile();
        // Le programme "pn" est déjà chargé via l'import
    },

    /**
     * Trouve les infos d'une AC par son code (ex: "AC11.01")
     * Retourne l'objet AC ainsi que son contexte (Niveau, Compétence)
     */
    getInfosAC: function (code) {
        return pn.getInfos(code);
    }
};

// --- CONTROLLER ---
let C = {};

C.init = async function () {
    await M.init();
    return V.init();
}

/**
 * Gère le clic sur une planète (ouvrir/fermer bulles)
 */
C.handleClickPlanet = function (planet, bubbles) {
    const isOpen = planet.dataset.opened === "true";
    const shouldOpen = !isOpen;
    Animation.showBubbles(bubbles, shouldOpen);
    planet.dataset.opened = shouldOpen;
};

/**
 * Gère le clic sur une bulle AC
 */
C.handleClickAC = function (acElement) {
    const id = acElement.id;
    const match = id.match(/ac(\d{2})-(\d{2})/i);

    if (match) {
        const code = `AC${match[1]}.${match[2]}`;
        console.log("Clic AC:", code);

        const context = M.getInfosAC(code);
        if (context) {
            const currentStatus = M.profile.getStatus(code);

            V.popupAC.open(context, currentStatus, (newStatus) => {
                // Save
                M.profile.setStatus(code, newStatus);
                // Visual update
                V.updateBubbleStyle(acElement, newStatus);
                // Stats update
                V.updateStats();
            });
        }
    } else {
        console.warn("Impossible d'extraire le code AC de l'ID:", id);
    }
};




/**
 * Gère le survol d'une AC (Tooltip)
 */
C.handleHoverAC = function (acElement, event) {
    const id = acElement.id;
    const match = id.match(/ac(\d{2})-(\d{2})/i);
    if (match) {
        const code = `AC${match[1]}.${match[2]}`;
        const context = M.getInfosAC(code);
        if (context) {
            V.tooltip.show(context.ac, event);
        }
    }
};


// --- VIEW ---
let V = {
    rootPage: null,
    planete: null,
    tooltip: null,
    popupAC: null,

    init: function () {
        this.build();
        this.animate();
        this.interactions();
        this.ui();
        return this.rootPage;
    },

    build: function () {
        this.rootPage = htmlToDOM(template);
        this.planete = new PlaneteView();
        this.rootPage.querySelector('slot[name="svg"]').replaceWith(this.planete.dom());
    },

    animate: function () {
        // Galaxie
        Animation.animateGalaxy(this.planete.getGalaxy());

        // Soleil
        const sun = this.planete.getSun();
        Animation.floatElement(sun, 25, 4);

        // Bulles Soleil
        const sunBubbles = this.planete.getSunBubbles();
        Animation.pulseElement(sunBubbles, 0.8, 1.2, 2);
        Animation.wanderElement(sunBubbles, 30, 4);

        // Planètes
        const planetGroups = this.planete.getPlanetGroups();
        Animation.floatElement(planetGroups, 20, 3);
    },

    interactions: function () {
        // 1. Planètes (pour ouvrir les bulles)
        const interactions = this.planete.getInteractions();
        interactions.forEach(({ planet, bubbles }) => {
            gsap.set(bubbles, { autoAlpha: 0, scale: 0, transformOrigin: "center center" });

            planet.style.cursor = "pointer";
            planet.dataset.opened = "false";
            planet.addEventListener("click", (e) => {
                e.stopPropagation();
                C.handleClickPlanet(planet, bubbles);
            });
        });

        // 2. Clic sur les bulles AC (Planètes + Soleil)
        // Les IDs dans le SVG sont formatés comme "bulle_ac11-01"
        const acBubbles = this.rootPage.querySelectorAll('[id^="bulle_ac"]');

        acBubbles.forEach(bubble => {
            bubble.style.cursor = "pointer";
            // Forcer les événements de pointeur au cas où
            bubble.style.pointerEvents = "bounding-box";

            bubble.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                C.handleClickAC(bubble);
            });

            // Effet de survol
            bubble.addEventListener('mouseenter', (e) => {
                Animation.animateHover(bubble, true);
                C.handleHoverAC(bubble, e);
            });
            bubble.addEventListener('mouseleave', () => {
                Animation.animateHover(bubble, false);
                V.tooltip.hide();
            });
            // Suivre la souris
            bubble.addEventListener('mousemove', (e) => {
                V.tooltip.move(e);
            });
        });
    },

    ui: function () {
        const buttons = new ButtonsView();
        this.statsView = new StatsView();
        this.tooltip = new Tooltip();
        this.popupAC = new PopupAC();

        this.rootPage.appendChild(buttons.dom());
        this.rootPage.appendChild(this.statsView.dom());
        this.rootPage.appendChild(this.tooltip.dom());
        this.rootPage.appendChild(this.popupAC.dom());

        buttons.onClickStats(() => {
            this.statsView.toggle();
        });

        this.statsView.onReset(() => {
            M.profile.reset();
            this.updateBubblesState();
            this.updateStats();
        });



        this.updateBubblesState();
        this.updateStats();
    },

    /**
     * Recalcule et affiche les stats
     */
    updateStats: function () {
        const stats = M.profile.calculateStats(pn);
        this.statsView.update(stats);
    },

    /**
     * Met à jour l'apparence de toutes les bulles selon le profil
     */
    updateBubblesState: function () {
        const acBubbles = this.rootPage.querySelectorAll('[id^="bulle_ac"]');
        acBubbles.forEach(bubble => {
            const id = bubble.id;
            const match = id.match(/ac(\d{2})-(\d{2})/i);
            if (match) {
                const code = `AC${match[1]}.${match[2]}`;
                const status = M.profile.getStatus(code);
                this.updateBubbleStyle(bubble, status);
            }
        });
    },


    /**
     * Met à jour le style d'une bulle spécifique
     */
    updateBubbleStyle: function (bubble, status) {
        Animation.updateBubbleStyle(bubble, status);
    }
};

export function SvgDemo1Page() {
    return C.init();
}
