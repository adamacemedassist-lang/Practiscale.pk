// =========================================================
// PRACTISCALE CAREERS — Interactions & Scroll Animations
// =========================================================

(() => {
    'use strict';

    // ---- Navigation scroll effect ----
    const nav = document.querySelector('.nav');
    if (nav) {
        const onScroll = () => {
            nav.classList.toggle('scrolled', window.scrollY > 30);
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();
    }

    // ---- Mobile nav toggle ----
    const navToggle = document.querySelector('.nav-toggle');
    const navLinks = document.querySelector('.nav-links');
    if (navToggle && navLinks) {
        navToggle.addEventListener('click', () => {
            navLinks.classList.toggle('open');
            navToggle.textContent = navLinks.classList.contains('open') ? '✕' : '☰';
        });
        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                navLinks.classList.remove('open');
                navToggle.textContent = '☰';
            });
        });
    }

    // ---- Scroll reveal (IntersectionObserver) ----
    const reveals = document.querySelectorAll('.reveal');
    if (reveals.length && 'IntersectionObserver' in window) {
        const io = new IntersectionObserver((entries) => {
            entries.forEach((e, i) => {
                if (e.isIntersecting) {
                    setTimeout(() => e.target.classList.add('visible'), i * 80);
                    io.unobserve(e.target);
                }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

        reveals.forEach(el => io.observe(el));
    }

    // ---- Animated number counters ----
    const counters = document.querySelectorAll('[data-count]');
    if (counters.length && 'IntersectionObserver' in window) {
        const formatNum = (n, suffix = '', isDecimal = false) => {
            if (isDecimal) return n.toFixed(1) + suffix;
            return Math.floor(n) + suffix;
        };

        const animateCount = (el) => {
            const target = parseFloat(el.dataset.count);
            const suffix = el.dataset.suffix || '';
            const isDecimal = !Number.isInteger(target);
            const duration = 1800;
            const start = performance.now();
            const ease = (t) => 1 - Math.pow(1 - t, 3);

            const tick = (now) => {
                const progress = Math.min((now - start) / duration, 1);
                const value = ease(progress) * target;
                el.textContent = formatNum(value, suffix, isDecimal);
                if (progress < 1) requestAnimationFrame(tick);
                else el.textContent = formatNum(target, suffix, isDecimal);
            };
            requestAnimationFrame(tick);
        };

        const countIO = new IntersectionObserver((entries) => {
            entries.forEach(e => {
                if (e.isIntersecting) {
                    animateCount(e.target);
                    countIO.unobserve(e.target);
                }
            });
        }, { threshold: 0.5 });

        counters.forEach(c => countIO.observe(c));
    }

    // ---- Parallax for hero scroll indicator ----
    // (subtle background drift on scroll)
    const hero = document.querySelector('.hero');
    if (hero) {
        window.addEventListener('scroll', () => {
            const y = window.scrollY;
            if (y < window.innerHeight) {
                hero.style.transform = `translateY(${y * 0.15}px)`;
                hero.style.opacity = String(1 - y / (window.innerHeight * 0.8));
            }
        }, { passive: true });
    }

    // ---- Smooth scroll for anchor links ----
    document.querySelectorAll('a[href^="#"]').forEach(link => {
        link.addEventListener('click', (e) => {
            const href = link.getAttribute('href');
            if (href === '#' || href.length < 2) return;
            const target = document.querySelector(href);
            if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });

    // ---- Magnetic effect for primary buttons (subtle hover lift) ----
    document.querySelectorAll('.btn-primary, .nav-cta').forEach(btn => {
        btn.addEventListener('mousemove', (e) => {
            const rect = btn.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;
            btn.style.transform = `translate(${x * 0.15}px, ${y * 0.15 - 3}px)`;
        });
        btn.addEventListener('mouseleave', () => {
            btn.style.transform = '';
        });
    });

})();
