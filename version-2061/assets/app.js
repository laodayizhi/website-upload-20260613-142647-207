(() => {
    const menuButton = document.querySelector('[data-menu-toggle]');
    const mobileNav = document.querySelector('[data-mobile-nav]');

    if (menuButton && mobileNav) {
        menuButton.addEventListener('click', () => {
            mobileNav.classList.toggle('is-open');
            menuButton.textContent = mobileNav.classList.contains('is-open') ? '×' : '☰';
        });
    }

    const hero = document.querySelector('[data-hero]');

    if (hero) {
        const slides = Array.from(hero.querySelectorAll('[data-hero-slide]'));
        const dots = Array.from(hero.querySelectorAll('[data-hero-dot]'));
        const prev = hero.querySelector('[data-hero-prev]');
        const next = hero.querySelector('[data-hero-next]');
        let active = 0;
        let timer = null;

        const showSlide = (index) => {
            if (!slides.length) {
                return;
            }

            active = (index + slides.length) % slides.length;

            slides.forEach((slide, slideIndex) => {
                slide.classList.toggle('is-active', slideIndex === active);
            });

            dots.forEach((dot, dotIndex) => {
                dot.classList.toggle('is-active', dotIndex === active);
            });
        };

        const startTimer = () => {
            window.clearInterval(timer);
            timer = window.setInterval(() => showSlide(active + 1), 5000);
        };

        if (prev) {
            prev.addEventListener('click', () => {
                showSlide(active - 1);
                startTimer();
            });
        }

        if (next) {
            next.addEventListener('click', () => {
                showSlide(active + 1);
                startTimer();
            });
        }

        dots.forEach((dot, dotIndex) => {
            dot.addEventListener('click', () => {
                showSlide(dotIndex);
                startTimer();
            });
        });

        showSlide(0);
        startTimer();
    }

    document.querySelectorAll('[data-search-area]').forEach((area) => {
        const input = area.querySelector('[data-search-input]');
        const cards = Array.from(area.querySelectorAll('[data-card]'));
        const buttons = Array.from(area.querySelectorAll('[data-filter]'));
        const empty = area.querySelector('[data-empty-state]');
        let filter = 'all';

        const apply = () => {
            const query = input ? input.value.trim().toLowerCase() : '';
            let visible = 0;

            cards.forEach((card) => {
                const haystack = [
                    card.dataset.title,
                    card.dataset.tags,
                    card.dataset.type,
                    card.dataset.year,
                    card.dataset.region
                ].join(' ').toLowerCase();
                const matchQuery = !query || haystack.includes(query);
                const matchFilter = filter === 'all' || haystack.includes(filter.toLowerCase());
                const show = matchQuery && matchFilter;

                card.hidden = !show;
                if (show) {
                    visible += 1;
                }
            });

            if (empty) {
                empty.classList.toggle('is-visible', visible === 0);
            }
        };

        if (input) {
            input.addEventListener('input', apply);
        }

        buttons.forEach((button) => {
            button.addEventListener('click', () => {
                filter = button.dataset.filter || 'all';
                buttons.forEach((item) => item.classList.toggle('is-active', item === button));
                apply();
            });
        });

        apply();
    });

    document.querySelectorAll('[data-player]').forEach((shell) => {
        const video = shell.querySelector('video');
        const overlay = shell.querySelector('.player-overlay');
        const stream = shell.dataset.stream;
        let prepared = false;
        let hls = null;

        const playVideo = () => {
            if (!video || !stream) {
                return;
            }

            if (overlay) {
                overlay.classList.add('is-hidden');
            }

            if (!prepared) {
                prepared = true;

                if (video.canPlayType('application/vnd.apple.mpegurl')) {
                    video.src = stream;
                    video.play().catch(() => {});
                } else if (window.Hls && window.Hls.isSupported()) {
                    hls = new window.Hls();
                    hls.loadSource(stream);
                    hls.attachMedia(video);
                    hls.on(window.Hls.Events.MANIFEST_PARSED, () => {
                        video.play().catch(() => {});
                    });
                } else {
                    video.src = stream;
                    video.play().catch(() => {});
                }
            } else {
                video.play().catch(() => {});
            }
        };

        if (overlay) {
            overlay.addEventListener('click', playVideo);
        }

        if (video) {
            video.addEventListener('click', () => {
                if (video.paused) {
                    playVideo();
                }
            });
        }

        window.addEventListener('pagehide', () => {
            if (hls) {
                hls.destroy();
                hls = null;
            }
        });
    });
})();
