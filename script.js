// ============================================
// FELIX ZANDJI — Portfolio Script
// Dynamic Projects, Contact Form, Navigation
// ============================================

// === Configuration ===
// URL de votre API Django en production (laissez vide pour utiliser les données locales)
const API_URL = "";

// === Données locales des projets ===
const localProjects = [
    {
        title: "Architecture Réseau & Supervision d'Infrastructure",
        description: "Conception et simulation complète d'une infrastructure réseau multi-sites sécurisée. Implémentation de sondes Prometheus et tableaux de bord Grafana pour le monitoring en temps réel.",
        technologies: ["GNS3", "VMware", "Prometheus", "Grafana"],
        github: "#"
    },
    {
        title: "API REST d'Automatisation de Flux de Données",
        description: "Développement d'un backend complet sous Django REST Framework pour la collecte, le traitement et la redistribution automatisée de métriques d'applications.",
        technologies: ["Python", "Django", "PostgreSQL", "Docker"],
        github: "#"
    },
    {
        title: "Application Mobile de Suivi et Notification",
        description: "Interface mobile moderne connectée via des endpoints API sécurisés pour afficher des alertes systèmes et interagir avec les scripts du serveur backend.",
        technologies: ["Flutter", "React Native", "REST API"],
        github: "#"
    }
];

// ============================================
// INITIALIZATION
// ============================================
document.addEventListener("DOMContentLoaded", () => {
    loadProjects();
    setupContactForm();
    setupNavigation();
    setupScrollReveal();
    setupActiveNavHighlight();
});

// ============================================
// MOBILE NAVIGATION
// ============================================
function setupNavigation() {
    const toggle = document.getElementById("menu-toggle");
    const navLinks = document.getElementById("nav-links");
    const overlay = document.getElementById("nav-overlay");
    const navbar = document.getElementById("navbar");

    // Hamburger toggle
    toggle.addEventListener("click", () => {
        toggle.classList.toggle("active");
        navLinks.classList.toggle("open");
        overlay.classList.toggle("active");
        document.body.style.overflow = navLinks.classList.contains("open") ? "hidden" : "";
    });

    // Close on overlay click
    overlay.addEventListener("click", closeMenu);

    // Close on link click
    navLinks.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", closeMenu);
    });

    function closeMenu() {
        toggle.classList.remove("active");
        navLinks.classList.remove("open");
        overlay.classList.remove("active");
        document.body.style.overflow = "";
    }

    // Navbar scroll effect
    let lastScrollY = 0;
    window.addEventListener("scroll", () => {
        const currentScrollY = window.scrollY;
        if (currentScrollY > 50) {
            navbar.classList.add("scrolled");
        } else {
            navbar.classList.remove("scrolled");
        }
        lastScrollY = currentScrollY;
    }, { passive: true });
}

// ============================================
// ACTIVE NAV LINK HIGHLIGHT ON SCROLL
// ============================================
function setupActiveNavHighlight() {
    const sections = document.querySelectorAll("section[id]");
    const navLinks = document.querySelectorAll(".nav-links a");

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const id = entry.target.getAttribute("id");
                navLinks.forEach(link => {
                    link.classList.remove("active");
                    if (link.getAttribute("href") === `#${id}`) {
                        link.classList.add("active");
                    }
                });
            }
        });
    }, {
        threshold: 0.3,
        rootMargin: "-80px 0px -40% 0px"
    });

    sections.forEach(section => observer.observe(section));
}

// ============================================
// SCROLL REVEAL ANIMATION
// ============================================
function setupScrollReveal() {
    const reveals = document.querySelectorAll(".reveal");

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("visible");
                observer.unobserve(entry.target); // Only animate once
            }
        });
    }, {
        threshold: 0.15,
        rootMargin: "0px 0px -40px 0px"
    });

    reveals.forEach(el => observer.observe(el));
}

// ============================================
// DYNAMIC PROJECTS LOADING
// ============================================
async function loadProjects() {
    const container = document.getElementById("projects-container");

    if (API_URL) {
        try {
            const response = await fetch(`${API_URL}/api/projects/`);
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const projects = await response.json();
            renderProjects(projects, container);
        } catch (error) {
            console.warn("Échec du chargement distant, bascule sur données locales.", error);
            renderProjects(localProjects, container);
        }
    } else {
        // Mode développement local
        renderProjects(localProjects, container);
    }
}

function renderProjects(projects, container) {
    container.innerHTML = "";
    projects.forEach((project, index) => {
        const card = document.createElement("div");
        card.className = "project-card reveal";
        card.style.animationDelay = `${index * 0.1}s`;

        // Handle technologies as array or string
        const techs = Array.isArray(project.technologies)
            ? project.technologies
            : project.technologies.split(",").map(t => t.trim());

        const techTags = techs
            .map(tech => `<span class="tech-tag">${tech}</span>`)
            .join("");

        card.innerHTML = `
            <h3>${project.title}</h3>
            <p>${project.description}</p>
            <div class="tech-tags">${techTags}</div>
            <div class="project-links">
                <a href="${project.github || '#'}" target="_blank" rel="noopener">
                    <i class="fa-brands fa-github"></i> Code Source
                </a>
            </div>
        `;

        container.appendChild(card);
    });

    // Re-observe new reveal elements
    setupScrollReveal();
}

// ============================================
// CONTACT FORM
// ============================================
function setupContactForm() {
    const form = document.getElementById("contact-form");
    const feedbackEl = document.getElementById("form-feedback");

    form.addEventListener("submit", async (e) => {
        e.preventDefault();

        const submitBtn = form.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;

        const data = {
            name: document.getElementById("name").value.trim(),
            email: document.getElementById("email").value.trim(),
            subject: document.getElementById("subject").value.trim(),
            message: document.getElementById("message").value.trim()
        };

        // Loading state
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Envoi en cours...';

        if (API_URL) {
            try {
                const response = await fetch(`${API_URL}/api/contact/`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(data)
                });
                if (response.ok) {
                    showFormMessage(feedbackEl, "success", `Merci ${data.name} ! Votre message a été envoyé avec succès.`);
                    form.reset();
                } else {
                    throw new Error("Erreur serveur");
                }
            } catch (err) {
                showFormMessage(feedbackEl, "error", "Erreur lors de l'envoi. Veuillez réessayer.");
            }
        } else {
            // Mode démo
            await new Promise(resolve => setTimeout(resolve, 800)); // Simulate network delay
            showFormMessage(feedbackEl, "success", `Merci ${data.name} ! Votre message a été enregistré (mode démo).`);
            form.reset();
        }

        // Reset button
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
    });
}

function showFormMessage(container, type, message) {
    container.innerHTML = `<div class="form-message ${type}">${message}</div>`;
    setTimeout(() => {
        container.innerHTML = "";
    }, 5000);
}