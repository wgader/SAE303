
import { gsap } from "gsap";

export const Animation = {
  /**
   * Affiche ou cache les bulles "AC" avec une animation.
   * @param {NodeList|Array} elements - Les bulles AC à animer.
   * @param {boolean} show - Vrai pour afficher, Faux pour cacher.
   */
  showBubbles: (elements, show = true) => {
    // On arrête les animations en cours sur ces éléments
    gsap.killTweensOf(elements);

    if (show) {
      // Animation d'apparition (Pop)
      gsap.to(elements, {
        autoAlpha: 1, // Devient visible (opacity + visibility)
        scale: 1,     // Taille normale
        duration: 0.5,
        stagger: 0.1, // Décalage entre chaque bulle
        ease: "back.out(1.7)", // Effet de rebond
        transformOrigin: "center center",
        overwrite: "auto"
      });
    } else {
      // Animation de disparition
      gsap.to(elements, {
        autoAlpha: 0, // Devient invisible
        scale: 0,     // Rétrécit
        duration: 0.3,
        stagger: {
          each: 0.05,
          from: "end" // Disparaît dans l'ordre inverse
        },
        ease: "power2.in",
        transformOrigin: "center center",
        overwrite: "auto"
      });
    }
  },

  /**
   * Anime la galaxie (les étoiles) avec une rotation et un effet de respiration.
   * @param {Element} element - Le groupe contenant les étoiles.
   */
  animateGalaxy: (element) => {
    if (!element) return;

    // Rotation continue très lente
    gsap.to(element, {
      rotation: 360,
      duration: 120,
      repeat: -1, // Infini
      ease: "linear",
      transformOrigin: "center center"
    });

    gsap.fromTo(element,
      { scale: 0.95 },
      {
        scale: 1.05,
        duration: 10,
        yoyo: true, // Revient en arrière
        repeat: -1, // Infini
        ease: "sine.inOut",
        transformOrigin: "center center"
      }
    );
  },

  /**
   * Ajoute un effet de flottement (lévitation) à un élément.
   * @param {Element|NodeList} elements - Les éléments à faire flotter.
   * @param {number} distance - La distance du mouvement en pixels.
   * @param {number} duration - La durée d'un cycle.
   */
  floatElement: (elements, distance = 10, duration = 3) => {
    if (!elements) return;

    // Utilisation de .to avec yoyo pour faire un va-et-vient
    // On utilise une boucle pour randomiser un peu le départ si c'est une liste
    const targets = elements.length ? elements : [elements];

    targets.forEach((el) => {
      // Délai aléatoire pour que tout ne bouge pas en même temps
      const delay = Math.random() * 2;
      const randomDuration = duration + (Math.random() - 0.5); // Variation de durée

      gsap.to(el, {
        y: `+=${distance}`, // Monte et descend
        duration: randomDuration,
        yoyo: true,
        repeat: -1,
        ease: "sine.inOut",
        delay: delay,
        transformOrigin: "center center"
      });
    });
  },

  // PARTIE SOLEIL

  /**
   * Ajoute un effet de pulsation à un élément.
   * @param {Element|NodeList} elements - Les éléments à animer.
   * @param {number} scaleMin - L'échelle minimale (ex: 0.9).
   * @param {number} scaleMax - L'échelle maximale (ex: 1.1).
   * @param {number} duration - La durée d'un cycle.
   */
  pulseElement: (elements, scaleMin = 0.9, scaleMax = 1.1, duration = 2) => {
    if (!elements) return;

    const targets = elements.length ? elements : [elements];

    targets.forEach((el) => {
      // Délai et durée aléatoires pour un effet organique
      const delay = Math.random() * 2;
      const randomDuration = duration + (Math.random() * 0.5);

      gsap.fromTo(el,
        { scale: scaleMin },
        {
          scale: scaleMax,
          duration: randomDuration,
          yoyo: true,
          repeat: -1,
          ease: "sine.inOut",
          delay: delay,
          transformOrigin: "center center"
        }
      );
    });
  },

  /**
     * Déplace les éléments aléatoirement (soleil).
     * @param {Element|NodeList} elements - Les éléments à déplacer.
     * @param {number} distance - La distance max (rayon).
     * @param {number} duration - La durée moyenne d'un déplacement.
     */
  wanderElement: (elements, distance = 20, duration = 3) => {
    if (!elements) return;

    const targets = elements.length ? elements : [elements];

    targets.forEach((el) => {
      // Fonction récursive pour bouger vers un nouveau point aléatoire
      const move = () => {
        const x = (Math.random() - 0.5) * distance * 2;
        const y = (Math.random() - 0.5) * distance * 2;
        const randomDuration = duration + (Math.random() - 0.5);

        gsap.to(el, {
          x: x,
          y: y,
          duration: randomDuration,
          ease: "sine.inOut",
          onComplete: move, // On relance à la fin
          overwrite: "auto"
        });
      };
      move();
    });
  },
  /**
   * Anime le changement de style d'une bulle AC.
   * @param {Element} bubble - L'élément SVG à animer.
   * @param {number} status - Le statut (0, 1, 2).
   */
  updateBubbleStyle: (bubble, status) => {
    // On cherche le cercle à l'intérieur du groupe
    const circle = bubble.querySelector('circle') || bubble.querySelector('path');
    if (!circle) return;

    let color = '#1E293B';
    let opacity = '0.4';

    if (status === 1) {
      color = '#F59E0B'; // En cours
      opacity = '0.9';
    } else if (status === 2) {
      color = '#10B981'; // Acquis
      opacity = '0.9';
    }

    gsap.to(circle, {
      fill: color,
      fillOpacity: opacity,
      duration: 0.3,
      overwrite: "auto"
    });
  },

  /**
   * Anime le survol d'un élément.
   * @param {Element} element - L'élément à animer.
   * @param {boolean} enter - True pour mouseenter, False pour mouseleave.
   */
  animateHover: (element, enter) => {
    if (enter) {
      gsap.to(element, { scale: 1.1, duration: 0.2, transformOrigin: "center center", overwrite: "auto" });
    } else {
      gsap.to(element, { scale: 1, duration: 0.2, transformOrigin: "center center", overwrite: "auto" });
    }
  }
};


