// Rosado Forense & Cibersegurança | Navegação e Micro-interações Sutis
document.addEventListener('DOMContentLoaded', () => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const hasFinePointer = window.matchMedia('(pointer: fine)').matches;
    const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

    // 1. Header adaptativo + barra de progresso de leitura
    const header = document.getElementById('header');
    const progressBar = document.getElementById('scrollProgress');
    let scrollTicking = false;

    const updateScrollUI = () => {
        const scrollY = window.scrollY;
        if (header) {
            header.classList.toggle('scrolled', scrollY > 24);
        }
        if (progressBar) {
            const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
            const ratio = maxScroll > 0 ? Math.min(Math.max(scrollY / maxScroll, 0), 1) : 0;
            progressBar.style.transform = `scaleX(${ratio})`;
        }
        if (scrollY < 160) {
            document.querySelectorAll('.nav-links a.active').forEach(link => link.classList.remove('active'));
        }
        scrollTicking = false;
    };

    window.addEventListener('scroll', () => {
        if (!scrollTicking) {
            requestAnimationFrame(updateScrollUI);
            scrollTicking = true;
        }
    }, { passive: true });
    updateScrollUI();

    // 2. Menu Mobile
    const mobileBtn = document.getElementById('mobileMenuBtn');
    const navLinks = document.getElementById('navLinks');
    if (mobileBtn && navLinks) {
        const closeMenu = () => {
            navLinks.classList.remove('open');
            mobileBtn.setAttribute('aria-expanded', 'false');
        };
        mobileBtn.addEventListener('click', () => {
            const isOpen = navLinks.classList.toggle('open');
            mobileBtn.setAttribute('aria-expanded', String(isOpen));
        });
        navLinks.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && navLinks.classList.contains('open')) closeMenu();
        });
    }

    // 3. Scroll Spy (destaque do link ativo na navegação)
    const navItems = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
    const sections = navItems
        .map(link => document.querySelector(link.getAttribute('href')))
        .filter(Boolean);

    if ('IntersectionObserver' in window && sections.length) {
        const spyObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                const id = `#${entry.target.id}`;
                navItems.forEach(link => {
                    link.classList.toggle('active', link.getAttribute('href') === id);
                });
            });
        }, { rootMargin: '-35% 0px -55% 0px', threshold: 0 });

        sections.forEach(sec => spyObserver.observe(sec));
    }

    // 4. Smooth Scroll para âncoras internas + destaque breve no card alvo
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const targetId = this.getAttribute('href');
            if (!targetId || targetId.length <= 1) return;
            const targetEl = document.querySelector(targetId);
            if (!targetEl) return;
            e.preventDefault();
            targetEl.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });

            if (targetEl.classList.contains('card')) {
                document.querySelectorAll('.card.is-targeted').forEach(c => c.classList.remove('is-targeted'));
                targetEl.classList.add('is-targeted');
                setTimeout(() => targetEl.classList.remove('is-targeted'), 1600);
            }
        });
    });

    // 5. Spotlight radial discreto acompanhando o cursor (apenas desktop/mouse)
    if (hasFinePointer && !prefersReducedMotion) {
        document.querySelectorAll('[data-spotlight]').forEach(el => {
            el.addEventListener('pointermove', (e) => {
                const rect = el.getBoundingClientRect();
                el.style.setProperty('--mx', `${e.clientX - rect.left}px`);
                el.style.setProperty('--my', `${e.clientY - rect.top}px`);
            });
        });

        // Seguidor de mouse global (aura difusa + anel de precisão)
        const cursorGlow = document.getElementById('cursorGlow');
        const cursorRing = document.getElementById('cursorRing');
        const interactiveSelector = 'a, button, summary, .card, .dossier-card';

        if (cursorGlow || cursorRing) {
            let mouseX = 0, mouseY = 0;
            let ringX = 0, ringY = 0;
            let auraX = 0, auraY = 0;
            let initialized = false;
            let rafId = null;

            const renderPointer = () => {
                ringX += (mouseX - ringX) * 0.2;
                ringY += (mouseY - ringY) * 0.2;
                auraX += (mouseX - auraX) * 0.08;
                auraY += (mouseY - auraY) * 0.08;

                if (cursorRing) {
                    cursorRing.style.transform = `translate3d(${ringX.toFixed(2)}px, ${ringY.toFixed(2)}px, 0)`;
                }
                if (cursorGlow) {
                    cursorGlow.style.transform = `translate3d(${(auraX - 220).toFixed(2)}px, ${(auraY - 220).toFixed(2)}px, 0)`;
                }

                const moving =
                    Math.abs(mouseX - ringX) > 0.1 || Math.abs(mouseY - ringY) > 0.1 ||
                    Math.abs(mouseX - auraX) > 0.15 || Math.abs(mouseY - auraY) > 0.15;

                if (moving) {
                    rafId = requestAnimationFrame(renderPointer);
                } else {
                    rafId = null;
                }
            };

            const setVisible = (visible) => {
                if (cursorGlow) cursorGlow.classList.toggle('is-visible', visible);
                if (cursorRing) cursorRing.classList.toggle('is-visible', visible);
            };

            window.addEventListener('pointermove', (e) => {
                if (e.pointerType !== 'mouse') return;
                mouseX = e.clientX;
                mouseY = e.clientY;

                if (!initialized) {
                    ringX = auraX = mouseX;
                    ringY = auraY = mouseY;
                    initialized = true;
                    setVisible(true);
                }

                if (cursorRing) {
                    const overInteractive = Boolean(e.target && e.target.closest && e.target.closest(interactiveSelector));
                    cursorRing.classList.toggle('is-hover', overInteractive);
                }

                if (!rafId) rafId = requestAnimationFrame(renderPointer);
            }, { passive: true });

            document.addEventListener('pointerdown', (e) => {
                if (e.pointerType === 'mouse' && cursorRing) cursorRing.classList.add('is-pressed');
            }, { passive: true });

            document.addEventListener('pointerup', () => {
                if (cursorRing) cursorRing.classList.remove('is-pressed');
            }, { passive: true });

            document.documentElement.addEventListener('pointerleave', () => setVisible(false));
            document.documentElement.addEventListener('pointerenter', () => {
                if (initialized) setVisible(true);
            });
            window.addEventListener('blur', () => {
                setVisible(false);
                if (cursorRing) cursorRing.classList.remove('is-pressed', 'is-hover');
            });
        }
    }

    // 6. Accordions suaves para <details> (FAQ e gaveta técnica)
    if (!prefersReducedMotion && 'animate' in Element.prototype) {
        document.querySelectorAll('details.faq-item, details.tech-drawer').forEach(details => {
            const summary = details.querySelector('summary');
            const content = summary ? summary.nextElementSibling : null;
            if (!summary || !content) return;

            let animation = null;
            let contentAnim = null;
            let isClosing = false;
            let isExpanding = false;

            const getBorderY = () => {
                const cs = getComputedStyle(details);
                return parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth);
            };

            const finish = (open) => {
                details.open = open;
                details.classList.remove('is-closing');
                animation = null;
                contentAnim = null;
                isClosing = false;
                isExpanding = false;
                details.style.height = '';
                details.style.overflow = '';
            };

            const shrink = () => {
                isClosing = true;
                details.classList.add('is-closing');
                const startHeight = `${details.offsetHeight}px`;
                const endHeight = `${summary.offsetHeight + getBorderY()}px`;

                if (animation) animation.cancel();
                if (contentAnim) contentAnim.cancel();

                details.style.overflow = 'hidden';
                contentAnim = content.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, easing: EASE });
                animation = details.animate({ height: [startHeight, endHeight] }, { duration: 260, easing: EASE });
                animation.onfinish = () => finish(false);
                animation.oncancel = () => { isClosing = false; };
            };

            const expand = () => {
                isExpanding = true;
                details.classList.remove('is-closing');
                const startHeight = `${details.offsetHeight}px`;

                if (animation) animation.cancel();
                if (contentAnim) contentAnim.cancel();

                details.style.height = 'auto';
                const endHeight = `${details.offsetHeight}px`;
                details.style.height = startHeight;

                contentAnim = content.animate(
                    [
                        { opacity: 0, transform: 'translateY(-4px)' },
                        { opacity: 1, transform: 'translateY(0)' }
                    ],
                    { duration: 280, easing: EASE }
                );
                animation = details.animate({ height: [startHeight, endHeight] }, { duration: 300, easing: EASE });
                animation.onfinish = () => finish(true);
                animation.oncancel = () => { isExpanding = false; };
            };

            summary.addEventListener('click', (e) => {
                e.preventDefault();
                details.style.overflow = 'hidden';
                if (isClosing || !details.open) {
                    details.style.height = `${details.offsetHeight}px`;
                    details.open = true;
                    requestAnimationFrame(expand);
                } else if (isExpanding || details.open) {
                    shrink();
                }
            });
        });
    }

    // 7. Revelação suave ao rolar a página
    const revealEls = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -24px 0px' });

        revealEls.forEach(el => observer.observe(el));
    } else {
        revealEls.forEach(el => el.classList.add('is-visible'));
    }
});
