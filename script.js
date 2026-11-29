/* ==========================================================================
   HEMACHANDRA PORTFOLIO — INTERACTION & MOTION ENGINE (2026)
   ========================================================================== */

'use strict';

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isTouchDevice = window.matchMedia('(pointer: coarse)').matches;

/* ==========================================================================
   1. FOOTER YEAR
   ========================================================================== */
const yearEl = document.getElementById('currentYear');
if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
}

/* ==========================================================================
   2. CINEMATIC PRELOADER & HERO ENTRANCE
   ========================================================================== */
function runHeroEntrance() {
    if (reduceMotion || typeof gsap === 'undefined') return;

    gsap.from('.hero-anim', {
        y: 28,
        opacity: 0,
        duration: 0.85,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform,opacity'
    });
}

document.addEventListener('DOMContentLoaded', () => {
    const preloader = document.getElementById('preloader');
    const bar = document.getElementById('preloaderBar');
    const percentEl = document.getElementById('preloaderPercent');
    const textEl = document.getElementById('preloaderText');

    if (!preloader) {
        runHeroEntrance();
        return;
    }

    if (reduceMotion) {
        preloader.classList.add('is-done');
        setTimeout(() => preloader.remove(), 100);
        return;
    }

    const stages = [
        'Initializing experience...',
        'Loading AI & operations profile...',
        'Preparing 7 project showcases...',
        'Ready.'
    ];

    let progress = 0;
    const timer = setInterval(() => {
        progress += 4;
        if (progress > 100) progress = 100;

        if (bar) bar.style.width = `${progress}%`;
        if (percentEl) percentEl.textContent = `${String(progress).padStart(2, '0')}%`;

        if (textEl) {
            const stageIndex = Math.min(stages.length - 1, Math.floor(progress / 30));
            textEl.textContent = stages[stageIndex];
        }

        if (progress >= 100) {
            clearInterval(timer);
            preloader.classList.add('is-done');
            runHeroEntrance();
            setTimeout(() => preloader.remove(), 600);
        }
    }, 28);
});

/* ==========================================================================
   3. HERO PARTICLE CANVAS (PAUSES WHEN OFFSCREEN)
   ========================================================================== */
(() => {
    const canvas = document.getElementById('heroParticles');
    if (!canvas || reduceMotion) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let particles = [];
    let rafId = null;
    let isHeroVisible = true;
    const pointer = { x: null, y: null };

    const count = window.innerWidth < 768 ? 36 : 75;

    function resize() {
        width = canvas.width = canvas.offsetWidth;
        height = canvas.height = canvas.offsetHeight;
        particles = Array.from({ length: count }, () => ({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.35,
            vy: (Math.random() - 0.5) * 0.35,
            r: Math.random() * 1.6 + 0.6,
            alpha: Math.random() * 0.5 + 0.2
        }));
    }

    function tick() {
        if (!isHeroVisible) {
            rafId = null;
            return;
        }
        ctx.clearRect(0, 0, width, height);

        for (let i = 0; i < particles.length; i++) {
            const p = particles[i];
            p.x += p.vx;
            p.y += p.vy;

            if (p.x < 0) p.x = width;
            if (p.x > width) p.x = 0;
            if (p.y < 0) p.y = height;
            if (p.y > height) p.y = 0;

            if (pointer.x !== null && !isTouchDevice) {
                const dx = p.x - pointer.x;
                const dy = p.y - pointer.y;
                const dist = Math.hypot(dx, dy);
                if (dist < 110 && dist > 0) {
                    p.x += (dx / dist) * 0.75;
                    p.y += (dy / dist) * 0.75;
                }
            }

            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(245, 245, 245, ${p.alpha})`;
            ctx.fill();
        }

        rafId = requestAnimationFrame(tick);
    }

    const heroSection = document.getElementById('home');
    if (heroSection && 'IntersectionObserver' in window) {
        const io = new IntersectionObserver((entries) => {
            isHeroVisible = entries[0].isIntersecting;
            if (isHeroVisible && !rafId) {
                rafId = requestAnimationFrame(tick);
            }
        }, { threshold: 0.05 });
        io.observe(heroSection);
    }

    window.addEventListener('resize', resize);
    if (!isTouchDevice) {
        window.addEventListener('pointermove', (e) => {
            pointer.x = e.clientX;
            pointer.y = e.clientY;
        }, { passive: true });
    }

    resize();
    rafId = requestAnimationFrame(tick);
})();

/* ==========================================================================
   4. TYPING ROLE EFFECT
   ========================================================================== */
(() => {
    const typingEl = document.getElementById('typing');
    if (!typingEl) return;

    const roles = [
        'Technology & Management Professional',
        'Operations & Technology',
        'AI Governance Enthusiast',
        'Business & Product Operations',
        'Technology Strategy & Innovation'
    ];

    if (reduceMotion) {
        typingEl.textContent = roles[0];
        return;
    }

    let roleIndex = 0;
    let charIndex = roles[0].length;
    let deleting = true;

    function loop() {
        const current = roles[roleIndex];
        if (!deleting) {
            typingEl.textContent = current.substring(0, charIndex++);
        } else {
            typingEl.textContent = current.substring(0, charIndex--);
        }

        let delay = deleting ? 40 : 75;
        if (!deleting && charIndex === current.length + 1) {
            delay = 1700;
            deleting = true;
        } else if (deleting && charIndex < 0) {
            deleting = false;
            charIndex = 0;
            roleIndex = (roleIndex + 1) % roles.length;
            delay = 350;
        }
        setTimeout(loop, delay);
    }

    setTimeout(loop, 1800);
})();

/* ==========================================================================
   5. NAVIGATION, MOBILE DRAWER & SCROLL PROGRESS
   ========================================================================== */
const mainNav = document.getElementById('mainNav');
const scrollProgress = document.getElementById('scrollProgress');
const scrollToTopBtn = document.getElementById('scrollToTop');
const mobileMenuToggle = document.getElementById('mobileMenuToggle');
const mobileCloseBtn = document.getElementById('mobileCloseBtn');
const mobileNav = document.getElementById('mobileNav');
const mobileOverlay = document.getElementById('mobileOverlay');

function openMobileMenu() {
    if (!mobileNav) return;
    mobileMenuToggle?.classList.add('active');
    mobileMenuToggle?.setAttribute('aria-expanded', 'true');
    mobileNav.classList.add('active');
    mobileOverlay?.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeMobileMenu() {
    if (!mobileNav) return;
    mobileMenuToggle?.classList.remove('active');
    mobileMenuToggle?.setAttribute('aria-expanded', 'false');
    mobileNav.classList.remove('active');
    mobileOverlay?.classList.remove('active');
    document.body.style.overflow = '';
}

mobileMenuToggle?.addEventListener('click', () => {
    if (mobileNav?.classList.contains('active')) closeMobileMenu();
    else openMobileMenu();
});
mobileCloseBtn?.addEventListener('click', closeMobileMenu);
mobileOverlay?.addEventListener('click', closeMobileMenu);
document.querySelectorAll('.mobile-link').forEach(link => {
    link.addEventListener('click', closeMobileMenu);
});

// Scroll state + progress bar + timeline spine fill
const timelineSection = document.getElementById('experience');
const timelineFill = document.getElementById('timelineProgress');

let scrollTicking = false;
function onScroll() {
    const y = window.scrollY;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;

    if (scrollProgress && maxScroll > 0) {
        scrollProgress.style.transform = `scaleX(${Math.min(1, y / maxScroll)})`;
    }

    if (mainNav) {
        mainNav.classList.toggle('scrolled', y > 40);
    }

    if (scrollToTopBtn) {
        scrollToTopBtn.classList.toggle('visible', y > 400);
    }

    if (timelineSection && timelineFill) {
        const rect = timelineSection.getBoundingClientRect();
        const vh = window.innerHeight;
        const progress = Math.max(0, Math.min(1, (vh * 0.65 - rect.top) / (rect.height * 0.8)));
        timelineFill.style.height = `${progress * 100}%`;
    }

    scrollTicking = false;
}

window.addEventListener('scroll', () => {
    if (!scrollTicking) {
        requestAnimationFrame(onScroll);
        scrollTicking = true;
    }
}, { passive: true });
onScroll();

scrollToTopBtn?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
});

// Active nav highlighting
const sections = document.querySelectorAll('main > section[id]');
const navAnchors = document.querySelectorAll('.desktop-nav .nav-link, .mobile-link');

if ('IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            const id = entry.target.getAttribute('id');
            navAnchors.forEach(a => {
                a.classList.toggle('active', a.getAttribute('href') === `#${id}`);
            });
        });
    }, { rootMargin: '-35% 0px -55% 0px' });

    sections.forEach(sec => sectionObserver.observe(sec));
}

// Smooth anchor scrolling with header offset
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (!href || href === '#') return;
        const target = document.querySelector(href);
        if (!target) return;

        e.preventDefault();
        closeMobileMenu();
        const offset = mainNav ? mainNav.offsetHeight : 0;
        const top = target.getBoundingClientRect().top + window.scrollY - offset + 8;
        window.scrollTo({ top, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
});

/* ==========================================================================
   6. CUSTOM CURSOR & MAGNETIC BUTTONS (DESKTOP ONLY)
   ========================================================================== */
if (!isTouchDevice && !reduceMotion) {
    const ring = document.getElementById('cursorRing');
    const dot = document.getElementById('cursorDot');

    if (ring && dot) {
        let mx = 0, my = 0, rx = 0, ry = 0;

        window.addEventListener('pointermove', (e) => {
            mx = e.clientX;
            my = e.clientY;
            document.body.classList.add('cursor-active');
            dot.style.left = `${mx}px`;
            dot.style.top = `${my}px`;
        }, { passive: true });

        document.addEventListener('pointerleave', () => {
            document.body.classList.remove('cursor-active');
        });

        function followRing() {
            rx += (mx - rx) * 0.18;
            ry += (my - ry) * 0.18;
            ring.style.left = `${rx}px`;
            ring.style.top = `${ry}px`;
            requestAnimationFrame(followRing);
        }
        requestAnimationFrame(followRing);

        document.querySelectorAll('a, button, .project-showcase-card, .editorial-pillar').forEach(el => {
            el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
            el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
        });
    }

    document.querySelectorAll('.magnetic').forEach(btn => {
        btn.addEventListener('pointermove', (e) => {
            const rect = btn.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;
            btn.style.transform = `translate(${x * 0.18}px, ${y * 0.18}px)`;
        });
        btn.addEventListener('pointerleave', () => {
            btn.style.transform = '';
        });
    });
}

/* ==========================================================================
   7. PROJECT VIDEO PREVIEW TOGGLE
   ========================================================================== */
document.querySelectorAll('.project-showcase-card').forEach(card => {
    const btn = card.querySelector('.video-toggle-btn');
    const video = card.querySelector('.project-video-layer');
    if (!btn || !video) return;

    btn.addEventListener('click', () => {
        const isPlaying = card.classList.contains('video-playing');

        // Pause any other playing project videos
        document.querySelectorAll('.project-showcase-card.video-playing').forEach(other => {
            if (other !== card) {
                other.classList.remove('video-playing');
                const otherVid = other.querySelector('.project-video-layer');
                const otherBtn = other.querySelector('.video-toggle-btn');
                otherVid?.pause();
                if (otherBtn) otherBtn.innerHTML = '<i class="fas fa-play"></i> <span>Preview Reel</span>';
            }
        });

        if (isPlaying) {
            card.classList.remove('video-playing');
            video.pause();
            btn.innerHTML = '<i class="fas fa-play"></i> <span>Preview Reel</span>';
        } else {
            card.classList.add('video-playing');
            video.play().catch(() => {});
            btn.innerHTML = '<i class="fas fa-pause"></i> <span>Interactive UI</span>';
        }
    });
});

/* ==========================================================================
   8. GSAP SCROLL CHOREOGRAPHY
   ========================================================================== */
window.addEventListener('load', () => {
    if (reduceMotion || typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

    gsap.registerPlugin(ScrollTrigger);

    gsap.utils.toArray('.reveal-block').forEach(el => {
        gsap.from(el, {
            y: 34,
            opacity: 0,
            duration: 0.75,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
                trigger: el,
                start: 'top 86%',
                once: true
            }
        });
    });

    gsap.utils.toArray('.reveal-card').forEach(card => {
        gsap.from(card, {
            y: 36,
            opacity: 0,
            duration: 0.75,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
                trigger: card,
                start: 'top 88%',
                once: true
            }
        });
    });

    gsap.utils.toArray('.reveal-timeline').forEach(entry => {
        gsap.from(entry, {
            x: -24,
            opacity: 0,
            duration: 0.65,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
                trigger: entry,
                start: 'top 86%',
                once: true
            }
        });
    });
});

/* ==========================================================================
   9. PROJECT CASE STUDY DATA & MODAL
   ========================================================================== */
const projects = {
    malware: {
        title: 'Android Malware Detection Using Static & Dynamic Analysis',
        overview: 'A research-based Android malware detection system that combines Machine Learning and Deep Learning techniques to identify malicious Android applications using both static and dynamic analysis.',
        problem: 'Traditional signature-based malware detection struggles to identify newly emerging malware variants, making Android devices vulnerable to modern threats.',
        solution: 'Designed a hybrid malware detection pipeline that extracts application features, preprocesses the dataset, trains multiple machine learning models, and compares their performance for effective malware classification.',
        features: [
            'Static & Dynamic Analysis',
            'Feature Extraction',
            'Machine Learning Models',
            '1D-CNN Deep Learning Model',
            'Research Publication (ICICST 2026, NIT Jalandhar)'
        ],
        technologies: ['Python', 'Scikit-learn', 'TensorFlow', 'Pandas', 'NumPy', '1D-CNN'],
        workflow: ['Dataset Collection', 'Feature Extraction', 'Data Preprocessing', 'Model Training', 'Prediction & Classification'],
        outcome: 'Successfully developed an Android malware detection system demonstrating how Machine Learning and Deep Learning techniques can improve malware identification.',
        learnings: ['Cyber Security', 'Machine Learning', 'Deep Learning', 'Feature Engineering', 'Research Methodology'],
        github: 'https://github.com/Hemachandra-P/Android-malware-Detection-using-Static-and-Dynamic-Analysis',
        demo: 'https://android-malware-detection-using-static-ruxt.onrender.com/'
    },
    orvenChatbot: {
        title: 'ORVEN AI Chatbot',
        overview: 'A full-stack AI workspace built for intelligent conversations, research, coding, image generation, web exploration, memory, and everyday productivity.',
        problem: 'AI tools are often fragmented across separate interfaces for chat, research, coding, image generation, and productivity. ORVEN brings these workflows together in one interactive workspace.',
        solution: 'Developed a modern Next.js AI workspace powered by Cloudflare Workers AI, with tool-based workflows, web research, image generation, memory, usage tracking, voice input, and an interactive 3D robot experience.',
        features: [
            'General AI Conversations',
            'Web Search & Page Browsing',
            'AI Image Generation',
            'Image Understanding',
            'Code Generation & Review',
            'AI Memory',
            'Voice Input',
            'Interactive 3D Robot'
        ],
        technologies: ['Next.js', 'React', 'TypeScript', 'Cloudflare Workers AI', 'Cloudflare KV', 'Three.js', 'OpenNext'],
        workflow: ['User Prompt', 'Intent & Tool Selection', 'AI Model Processing', 'Tool Execution', 'Response Generation', 'Memory & Usage Tracking'],
        outcome: 'Successfully built and deployed ORVEN AI as a full-stack AI workspace on Cloudflare Workers, integrating AI inference, tools, memory, usage limits, and an interactive user experience.',
        learnings: ['Full-Stack AI Development', 'AI Agent Workflows', 'Cloudflare Workers AI', 'Next.js API Architecture', 'Three.js Interaction', 'Cloud Deployment'],
        github: 'https://github.com/Hemachandra-P/ORVEN-AI-CHATBOT',
        demo: 'https://orven-ai.hemachandrajoy176.workers.dev'
    },
    fakeNews: {
        title: 'Fake News Detection Using Machine Learning',
        overview: 'A machine learning-based fake news detection system designed to classify news articles as genuine or fake by analyzing textual content through Natural Language Processing (NLP) techniques.',
        problem: 'The rapid spread of misinformation across digital platforms makes it difficult for users to distinguish credible news from fake content, leading to misinformation and public confusion.',
        solution: 'Developed an end-to-end text classification pipeline involving data preprocessing, TF-IDF vectorization, model training, and comparative evaluation of multiple machine learning algorithms to identify fake news articles.',
        features: [
            'Text Preprocessing',
            'TF-IDF Feature Extraction',
            'Multiple ML Model Comparison',
            'Real-time News Classification',
            'NLP-based Text Analysis'
        ],
        technologies: ['Python', 'Scikit-learn', 'Pandas', 'NumPy', 'NLTK', 'TF-IDF Vectorizer', 'XGBoost'],
        workflow: ['Dataset Collection', 'Text Cleaning & Preprocessing', 'TF-IDF Vectorization', 'Model Training', 'Prediction & Classification'],
        outcome: 'Successfully developed a fake news detection system capable of analyzing textual information and distinguishing between genuine and fake news articles using multiple machine learning models.',
        learnings: ['Natural Language Processing', 'Text Feature Engineering', 'Machine Learning Model Comparison', 'Model Evaluation', 'Data Preprocessing'],
        github: 'https://github.com/Hemachandra-P/Fake-news-detection'
    },
    waterQuality: {
        title: 'AI-Powered Ganga Water Quality Assessment System',
        overview: 'An academic research project focused on developing an AI-powered system for assessing Ganga River water quality using historical environmental datasets. The project investigates how machine learning can assist environmental monitoring by analyzing multiple water quality parameters and generating predictive insights.',
        problem: 'Traditional water quality assessment relies on laboratory testing and manual analysis, making continuous environmental monitoring time-consuming and resource-intensive. This research explores how machine learning can assist in predicting water quality using historical environmental data.',
        solution: 'Designed and developed a machine learning pipeline that preprocesses environmental datasets, performs feature engineering, trains predictive models, and generates water quality assessments to support environmental research and decision-making.',
        features: [
            'Academic Research Project',
            'Ganga River Water Quality Assessment',
            'Machine Learning Prediction',
            'Environmental Data Analysis',
            'Feature Engineering',
            'Predictive Analytics'
        ],
        technologies: ['Python', 'Scikit-learn', 'Pandas', 'NumPy', 'Matplotlib', 'Jupyter Notebook'],
        workflow: ['Historical Dataset Collection', 'Data Preprocessing', 'Exploratory Data Analysis', 'Feature Engineering', 'Model Training', 'Model Evaluation', 'Water Quality Prediction'],
        outcome: 'Successfully developed a machine learning-based environmental assessment system capable of analyzing historical Ganga River water quality data and generating predictive insights for academic research and environmental monitoring.',
        learnings: ['Environmental AI', 'Machine Learning', 'Predictive Analytics', 'Feature Engineering', 'Environmental Data Science', 'Research Methodology'],
        github: 'https://github.com/Hemachandra-P/Water_qualty_Prediction',
        demo: 'https://water-probability-prediction-system-mft5.onrender.com/'
    },
    healthDiagnosis: {
        title: 'Web-Based Health Diagnosis System',
        overview: 'An academic research project exploring the application of Convolutional Neural Networks (CNN) and Machine Learning algorithms for intelligent healthcare diagnosis. The system integrates deep learning with a web-based platform to support preliminary disease prediction and demonstrate the potential of AI in healthcare decision support.',
        problem: 'Early disease diagnosis is critical for effective treatment, but timely medical assessment is not always accessible. This research investigates how CNN-based deep learning models can assist in preliminary disease prediction using medical data within an intelligent web application.',
        solution: 'Designed and developed a CNN-based healthcare diagnosis system by training deep learning and machine learning models on medical datasets and integrating them into a web application that provides preliminary diagnostic predictions through an intuitive user interface.',
        features: [
            'Academic Research Project',
            'CNN-Based Disease Prediction',
            'Machine Learning Classification',
            'Healthcare Decision Support',
            'Interactive Web Application',
            'Responsive User Interface'
        ],
        technologies: ['Java', 'MySQL', 'CNN', 'Ontology', 'Python', 'TensorFlow', 'Keras'],
        workflow: ['Medical Dataset Collection', 'Data Preprocessing', 'Feature Engineering', 'CNN Model Training', 'Model Evaluation', 'Disease Prediction', 'Web Application Integration'],
        outcome: 'Successfully demonstrated how Convolutional Neural Networks (CNN) and Machine Learning techniques can be applied within an academic research project to support preliminary healthcare diagnosis through an integrated web-based application.',
        learnings: ['Deep Learning', 'Convolutional Neural Networks', 'Healthcare AI', 'Machine Learning', 'Model Training & Evaluation', 'Research Methodology'],
        github: 'https://github.com/Hemachandra-P/Web-based-Health-Diagnosis-System',
        demo: 'https://web-based-health-diagnosis-system-rohan.onrender.com/'
    },
    photography: {
        title: 'Photography Portfolio Website',
        overview: 'A modern photography portfolio website developed to showcase 170+ photographs through a responsive, visually appealing gallery with category-based organization, cloud-based image storage, and an admin dashboard for gallery management.',
        problem: 'Traditional photo galleries often lack responsiveness, organization, and an engaging user experience for showcasing photography collections.',
        solution: 'Designed and developed a responsive portfolio website featuring categorized galleries, dynamic image management, cloud storage, and an optimized viewing experience across multiple devices.',
        features: [
            'Responsive Gallery (170+ Photographs)',
            'Category Filtering',
            'Lightbox Image Viewer',
            'Admin Dashboard for Gallery Management',
            'Cloud-Based Image Storage'
        ],
        technologies: ['Flask', 'Python', 'Supabase', 'PostgreSQL', 'HTML', 'CSS', 'JavaScript', 'Vercel'],
        workflow: ['Photo Upload', 'Category Management', 'Gallery Rendering', 'User Interaction', 'Responsive Display'],
        outcome: 'Successfully built a fully functional photography portfolio that provides an engaging browsing experience while efficiently managing and presenting photographic collections.',
        learnings: ['Full-Stack Web Development', 'Responsive Design', 'Frontend Optimization', 'Media Management', 'UI/UX Design'],
        github: 'https://github.com/Hemachandra-P/photography-website_joy',
        demo: 'https://photography-website-joy.vercel.app/'
    },
    geniAIQA: {
        title: 'ORVEN – Enterprise AI Validation Platform',
        overview: 'An enterprise AI Quality Assurance platform designed to streamline AI governance, model evaluation, Retrieval-Augmented Generation (RAG), and intelligent document interactions through a secure and scalable architecture.',
        problem: 'Organizations require a centralized platform to govern AI systems, evaluate model performance, manage AI assets, and securely interact with enterprise knowledge while ensuring responsible AI practices.',
        solution: 'Developed a full-stack AI QA platform that integrates AI governance, document-based RAG, semantic search, AI model evaluation, analytics dashboards, and secure authentication into a unified enterprise solution.',
        features: [
            'AI Governance Dashboard',
            'AI Asset Management',
            'Document Upload & Knowledge Base',
            'RAG-Powered AI Chat',
            'AI Model Evaluation',
            'Analytics Dashboard',
            'JWT Authentication',
            'Semantic Search with pgvector',
            'RESTful API Integration'
        ],
        technologies: ['React', 'Tailwind CSS', 'FastAPI', 'Python', 'PostgreSQL', 'pgvector', 'Vite', 'LLMs', 'RAG'],
        workflow: ['User Authentication', 'Document Upload', 'Embedding Generation', 'Vector Storage (pgvector)', 'Semantic Retrieval', 'AI Response Generation', 'Model Evaluation', 'Analytics & Governance'],
        outcome: 'Successfully built and deployed an enterprise AI Quality Assurance platform that combines AI governance, Retrieval-Augmented Generation (RAG), model evaluation, and analytics into a scalable cloud-based application.',
        learnings: ['Enterprise AI Architecture', 'Retrieval-Augmented Generation (RAG)', 'Vector Databases (pgvector)', 'FastAPI Backend Development', 'React & Tailwind CSS', 'JWT Authentication', 'Cloud Deployment', 'AI Governance & Evaluation'],
        github: 'https://github.com/Hemachandra-P/ORVEN-platform',
        demo: 'https://orven-platform.vercel.app/'
    }
};

function openProject(key) {
    const p = projects[key];
    if (!p) return;

    const demoBtn = p.demo
        ? `<a class="project-link secondary" href="${p.demo}" target="_blank" rel="noopener noreferrer"><i class="fas fa-up-right-from-square"></i> Live Demo</a>`
        : '';

    document.getElementById('modalContent').innerHTML = `
        <h2 id="modalProjectTitle">${p.title}</h2>
        <div class="modal-section">
            <h3>Overview</h3>
            <p>${p.overview}</p>
        </div>
        <div class="modal-section">
            <h3>Problem Statement</h3>
            <p>${p.problem}</p>
        </div>
        <div class="modal-section">
            <h3>Solution</h3>
            <p>${p.solution}</p>
        </div>
        <div class="modal-section">
            <h3>Key Features</h3>
            <ul>${p.features.map(f => `<li>${f}</li>`).join('')}</ul>
        </div>
        <div class="modal-section">
            <h3>Technologies Used</h3>
            <p>${p.technologies.join(' &bull; ')}</p>
        </div>
        <div class="modal-section">
            <h3>Workflow</h3>
            <ul>${p.workflow.map(w => `<li>${w}</li>`).join('')}</ul>
        </div>
        <div class="modal-section">
            <h3>Project Outcome</h3>
            <p>${p.outcome}</p>
        </div>
        <div class="modal-section">
            <h3>Key Learnings</h3>
            <ul>${p.learnings.map(l => `<li>${l}</li>`).join('')}</ul>
        </div>
        <div class="modal-actions">
            <a class="project-link" href="${p.github}" target="_blank" rel="noopener noreferrer">
                <i class="fab fa-github"></i> GitHub Repository
            </a>
            ${demoBtn}
        </div>
    `;

    document.getElementById('projectModal')?.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeProject() {
    document.getElementById('projectModal')?.classList.remove('active');
    document.body.style.overflow = '';
}

/* ==========================================================================
   10. CERTIFICATE MODAL
   ========================================================================== */
function openCertificate(file, title) {
    const viewer = document.getElementById('certificateViewer');
    const titleEl = document.getElementById('certificateTitle');
    if (!viewer || !titleEl) return;

    titleEl.textContent = title;
    viewer.innerHTML = '';

    if (file.toLowerCase().endsWith('.pdf')) {
        const actions = document.createElement('div');
        actions.className = 'cert-actions-bar';
        actions.innerHTML = `
            <a class="project-link" href="${file}" target="_blank" rel="noopener noreferrer">
                <i class="fas fa-up-right-from-square"></i> Open PDF in New Tab
            </a>
            <a class="project-link secondary" href="${file}" download>
                <i class="fas fa-download"></i> Download Certificate
            </a>
        `;
        viewer.appendChild(actions);

        const iframe = document.createElement('iframe');
        iframe.src = `${file}#view=FitH`;
        iframe.title = title;
        iframe.style.width = '100%';
        iframe.style.height = '65vh';
        iframe.style.border = 'none';
        iframe.style.borderRadius = '10px';
        iframe.style.background = '#ffffff';
        viewer.appendChild(iframe);
    } else {
        const img = document.createElement('img');
        img.src = file;
        img.alt = title;
        img.style.maxWidth = '100%';
        img.style.maxHeight = '72vh';
        img.style.margin = '0 auto';
        img.style.borderRadius = '10px';
        viewer.appendChild(img);
    }

    document.getElementById('certificateModal')?.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeCertificate() {
    const modal = document.getElementById('certificateModal');
    const viewer = document.getElementById('certificateViewer');
    modal?.classList.remove('active');
    if (viewer) viewer.innerHTML = '';
    document.body.style.overflow = '';
}

// Close modals on backdrop click or Escape key
document.getElementById('projectModal')?.addEventListener('click', (e) => {
    if (e.target.id === 'projectModal') closeProject();
});
document.getElementById('certificateModal')?.addEventListener('click', (e) => {
    if (e.target.id === 'certificateModal') closeCertificate();
});
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeProject();
        closeCertificate();
        closeMobileMenu();
    }
});
