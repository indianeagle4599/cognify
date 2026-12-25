(function () {
    var STORAGE_KEY = 'cognify-theme';
    var ICON_DARK = '/cognify/media/icon.webp';
    var ICON_LIGHT = '/cognify/media/icon-light.webp';
    var ICON_WELL_DARK = '#070812';
    var ICON_WELL_LIGHT = '#f5f5f7';
    var BATTLESHIP_GRID = [12, 31, 50, 69, 88];
    var GAME_HOLD_MS = 2200;
    var GAME_FADE_MS = 400;
    var CAROUSEL_MS = 8400;
    var CAROUSEL_TRANSITION_MS = 820;

    var GAMES = [
        { id: 'sudoku', name: 'Sudoku', accent: { light: '#1C478F', dark: '#7AA0FF' } },
        { id: 'mastermind', name: 'Mastermind', accent: { light: '#884227', dark: '#E08A5E' } },
        { id: 'memorify', name: 'Memorify', accent: { light: '#17683F', dark: '#4ECF88' } },
        { id: 'battleship', name: 'Battleship', accent: { light: '#4E4E53', dark: '#B4B4BC' } }
    ];

    var SCREENS = [
        {
            title: 'Sudoku',
            caption: 'Every number has its place.',
            srcDark: '/cognify/media/19-sudoku-9x9-dark.webp',
            srcLight: '/cognify/media/19-sudoku-9x9-light.webp'
        },
        {
            title: 'Mastermind',
            caption: 'The right colours are only half the puzzle.',
            srcDark: '/cognify/media/20-mastermind-mid-dark.webp',
            srcLight: '/cognify/media/20-mastermind-mid-light.webp'
        },
        {
            title: 'Memorify',
            caption: 'Pairs are just the beginning.',
            srcDark: '/cognify/media/21-memorify-early-dark.webp',
            srcLight: '/cognify/media/21-memorify-early-light.webp'
        },
        {
            title: 'Battleship',
            caption: 'Take on the AI or pass the phone.',
            srcDark: '/cognify/media/23-battleship-mid-dark.webp',
            srcLight: '/cognify/media/23-battleship-mid-light.webp'
        },
        {
            title: 'Pursuit',
            caption: 'Twelve leagues across four realms.',
            srcDark: '/cognify/media/25-pursuit-iron-dark.webp',
            srcLight: '/cognify/media/25-pursuit-iron-light.webp'
        },
        {
            title: 'Missions',
            caption: 'A different goal each day.',
            srcDark: '/cognify/media/24-missions-mixed-dark.webp',
            srcLight: '/cognify/media/24-missions-mixed-light.webp'
        },
        {
            title: 'Hall of Fame',
            caption: 'The Hall of Fame awaits.',
            srcDark: '/cognify/media/27-pursuit-hof-dark.webp',
            srcLight: '/cognify/media/27-pursuit-hof-light.webp'
        }
    ];

    var meta = document.querySelector('meta[name="theme-color"]');
    var cognifyLenis = null;
    var gameShowTimer = null;
    var gameShowIndex = 0;
    var openScreenLightbox = null;
    var refreshOpenLightbox = null;
    var lightboxOpenIndex = 0;
    function prefersReducedMotion() {
        return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }

    function pageTheme() {
        return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    }

    function preferredTheme() {
        var stored = null;
        try { stored = localStorage.getItem(STORAGE_KEY); } catch (error) {}
        if (stored === 'light' || stored === 'dark') return stored;
        var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
        return prefersDark ? 'dark' : 'light';
    }

    function iconForTheme(theme) {
        return theme === 'light' ? ICON_LIGHT : ICON_DARK;
    }

    function gameAccent(game, appearance) {
        return game.accent[appearance] || game.accent.dark;
    }

    function screenSrc(screen, theme) {
        var pick = theme === 'light' ? screen.srcLight : screen.srcDark;
        if (pick) return pick;
        return screen.srcDark || screen.srcLight || '';
    }

    function screenPayload(screen, theme) {
        return {
            title: screen.title,
            caption: screen.caption,
            src: screenSrc(screen, theme)
        };
    }

    function iconWellColor(appearance) {
        return appearance === 'light' ? ICON_WELL_LIGHT : ICON_WELL_DARK;
    }

    function iconInnerRimOpacity(appearance) {
        return appearance === 'light' ? 0.26 : 0.14;
    }

    function iconMutedStrokeOpacity(appearance) {
        return appearance === 'light' ? 0.82 : 0.55;
    }

    function iconFrameSvg(wellColor, accent, appearance, inner) {
        var rim = iconInnerRimOpacity(appearance);
        return ''
            + '<rect width="100" height="100" fill="' + wellColor + '"/>'
            + '<rect x="0.5" y="0.5" width="99" height="99" rx="2" ry="2" fill="none" stroke="' + accent + '" stroke-opacity="' + rim + '" stroke-width="1"/>'
            + inner;
    }

    function sudokuInner(accent) {
        var w = 4;
        return ''
            + '<line x1="36" y1="10" x2="36" y2="90" stroke="' + accent + '" stroke-width="' + w + '" stroke-linecap="round"/>'
            + '<line x1="64" y1="10" x2="64" y2="90" stroke="' + accent + '" stroke-width="' + w + '" stroke-linecap="round"/>'
            + '<line x1="10" y1="36" x2="90" y2="36" stroke="' + accent + '" stroke-width="' + w + '" stroke-linecap="round"/>'
            + '<line x1="10" y1="64" x2="90" y2="64" stroke="' + accent + '" stroke-width="' + w + '" stroke-linecap="round"/>'
            + '<text x="23" y="23" fill="' + accent + '" font-size="18" font-weight="900" text-anchor="middle" dominant-baseline="central" font-family="Avenir Next, Segoe UI, Helvetica Neue, Helvetica, sans-serif">9</text>';
    }

    function mastermindInner(accent) {
        var parts = [14, 38, 86].map(function (cx) {
            return '<circle cx="' + cx + '" cy="50" r="10" fill="none" stroke="' + accent + '" stroke-width="3"/>';
        }).join('');
        return parts + '<circle cx="62" cy="50" r="10" fill="' + accent + '"/>';
    }

    function memorifyInner(accent) {
        return ''
            + '<rect x="10" y="22" width="36" height="56" rx="6" fill="' + accent + '"/>'
            + '<rect x="54" y="22" width="36" height="56" rx="6" fill="none" stroke="' + accent + '" stroke-width="3"/>'
            + '<polygon points="72,38 82,50 72,62 62,50" fill="' + accent + '"/>';
    }

    function battleshipInner(accent, appearance) {
        var muted = iconMutedStrokeOpacity(appearance);
        var grid = BATTLESHIP_GRID.map(function (position) {
            return ''
                + '<line x1="12" y1="' + position + '" x2="88" y2="' + position + '"/>'
                + '<line x1="' + position + '" y1="12" x2="' + position + '" y2="88"/>';
        }).join('');
        return ''
            + '<g stroke="' + accent + '" stroke-width="2.5" opacity="' + muted + '">' + grid + '</g>'
            + '<circle cx="60" cy="22" r="8" fill="' + accent + '"/>'
            + '<line x1="14" y1="54" x2="28" y2="68" stroke="' + accent + '" stroke-width="4" stroke-linecap="round"/>'
            + '<line x1="28" y1="54" x2="14" y2="68" stroke="' + accent + '" stroke-width="4" stroke-linecap="round"/>';
    }

    function gameIconInner(gameId, accent, appearance) {
        if (gameId === 'sudoku') return sudokuInner(accent);
        if (gameId === 'mastermind') return mastermindInner(accent);
        if (gameId === 'memorify') return memorifyInner(accent);
        if (gameId === 'battleship') return battleshipInner(accent, appearance);
        return '';
    }

    function buildGameIconMarkup(game, appearance) {
        var accent = gameAccent(game, appearance);
        var well = iconWellColor(appearance);
        var svg = '<svg class="cognify-game-icon-svg" viewBox="0 0 100 100" aria-hidden="true" focusable="false">'
            + iconFrameSvg(well, accent, appearance, gameIconInner(game.id, accent, appearance))
            + '</svg>';
        return '<div class="cognify-game-icon-shell">' + svg + '</div>';
    }

    function buildStaticListItem(game, appearance) {
        var accent = gameAccent(game, appearance);
        return '<li class="cognify-game-static-item">'
            + buildGameIconMarkup(game, appearance)
            + '<span class="cognify-game-show-name" style="color:' + accent + '">' + game.name + '</span>'
            + '</li>';
    }

    function buildShowcaseItem(game, appearance, active) {
        var accent = gameAccent(game, appearance);
        return '<div class="cognify-game-show' + (active ? ' is-active' : '') + '" data-game-id="' + game.id + '">'
            + buildGameIconMarkup(game, appearance)
            + '<span class="cognify-game-show-name" style="color:' + accent + '">' + game.name + '</span>'
            + '</div>';
    }

    function renderGameShowcase(appearance) {
        var stage = document.getElementById('cognify-game-stage');
        var staticList = document.querySelector('.cognify-game-static');
        if (!stage) return;

        if (prefersReducedMotion()) {
            stage.innerHTML = '';
            if (staticList) {
                staticList.innerHTML = GAMES.map(function (game) {
                    return buildStaticListItem(game, appearance);
                }).join('');
            }
            return;
        }

        if (staticList) staticList.innerHTML = '';
        stage.innerHTML = GAMES.map(function (game, index) {
            return buildShowcaseItem(game, appearance, index === gameShowIndex);
        }).join('');
    }

    function setActiveGameShow(index) {
        var stage = document.getElementById('cognify-game-stage');
        if (!stage) return;
        var items = stage.querySelectorAll('.cognify-game-show');
        items.forEach(function (node, i) {
            node.classList.toggle('is-active', i === index);
        });
        gameShowIndex = index;
    }

    function startGameShowcase() {
        if (prefersReducedMotion()) return;
        stopGameShowcase();
        var rotator = document.getElementById('cognify-game-rotator');
        if (!rotator || rotator.classList.contains('is-paused')) return;

        gameShowTimer = window.setInterval(function () {
            if (rotator.classList.contains('is-paused')) return;
            var next = (gameShowIndex + 1) % GAMES.length;
            setActiveGameShow(next);
        }, GAME_HOLD_MS + GAME_FADE_MS);
    }

    function stopGameShowcase() {
        if (gameShowTimer) {
            window.clearInterval(gameShowTimer);
            gameShowTimer = null;
        }
    }

    function applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        if (meta) meta.setAttribute('content', theme === 'light' ? '#f5f5f7' : '#000000');

        var iconSrc = iconForTheme(theme);
        document.querySelectorAll('.cognify-app-icon').forEach(function (img) {
            img.setAttribute('src', img.getAttribute('data-icon-' + theme) || iconSrc);
        });

        var favicon = document.getElementById('cognify-favicon');
        var apple = document.getElementById('cognify-apple-icon');
        if (favicon) favicon.setAttribute('href', iconSrc);
        if (apple) apple.setAttribute('href', iconSrc);

        var toggle = document.getElementById('cognify-theme-toggle');
        if (toggle) {
            toggle.setAttribute('aria-label', theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode');
        }

        renderGameShowcase(theme);
        startGameShowcase();
        syncScreenShotSources(theme);
        if (refreshOpenLightbox) refreshOpenLightbox();
    }

    var syncScreenShotSources = function () {};

    function bindScreenShotSync(fn) {
        syncScreenShotSources = fn;
    }

    function setTheme(theme) {
        applyTheme(theme);
        try { localStorage.setItem(STORAGE_KEY, theme); } catch (error) {}
    }

    function lenisAllowed() {
        return typeof Lenis === 'function'
            && !prefersReducedMotion()
            && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    }

    function destroyLenis() {
        if (!cognifyLenis) return;
        cognifyLenis.destroy();
        cognifyLenis = null;
        document.documentElement.classList.remove('lenis');
    }

    function initLenis() {
        var sync = function () {
            if (!lenisAllowed()) {
                destroyLenis();
                return;
            }
            if (cognifyLenis) return;
            document.documentElement.classList.add('lenis');
            cognifyLenis = new Lenis({
                autoRaf: true,
                lerp: 0.08,
                smoothWheel: true,
                syncTouch: false,
                anchors: false,
                allowNestedScroll: true,
                stopInertiaOnNavigate: true
            });
        };
        sync();
        window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', sync);
        window.matchMedia('(hover: hover) and (pointer: fine)').addEventListener('change', sync);
    }

    function setLenisStopped(stopped) {
        if (!cognifyLenis) return;
        if (stopped) cognifyLenis.stop();
        else cognifyLenis.start();
    }

    function initReveal() {
        var nodes = document.querySelectorAll('.cognify-reveal');
        if (!nodes.length) return;
        if (prefersReducedMotion()) {
            nodes.forEach(function (node) { node.classList.add('is-in'); });
            return;
        }
        if (!('IntersectionObserver' in window)) {
            nodes.forEach(function (node) { node.classList.add('is-in'); });
            return;
        }
        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('is-in');
                observer.unobserve(entry.target);
            });
        }, { threshold: 0.18, rootMargin: '0px 0px -8% 0px' });
        nodes.forEach(function (node) { observer.observe(node); });
    }

    function initGameRotator() {
        var rotator = document.getElementById('cognify-game-rotator');
        if (!rotator || prefersReducedMotion()) return;

        rotator.addEventListener('click', function () {
            var paused = rotator.classList.toggle('is-paused');
            rotator.setAttribute('aria-pressed', paused ? 'true' : 'false');
            if (paused) stopGameShowcase();
            else startGameShowcase();
        });
    }

    function buildScreenSlideMarkup(logicalIndex, theme) {
        var screen = SCREENS[logicalIndex];
        var payload = screenPayload(screen, theme);
        return ''
            + '<button type="button" class="cognify-screen-shot" data-screen-index="' + logicalIndex + '">'
            + '<img src="' + payload.src + '" data-src-dark="' + screen.srcDark + '" data-src-light="' + (screen.srcLight || '') + '" width="540" height="1200" alt="' + screen.title + ' screen" loading="lazy" decoding="async">'
            + '</button>'
            + '<p class="cognify-screen-shot-title">' + screen.title + '</p>'
            + '<p class="cognify-screen-shot-caption">' + screen.caption + '</p>';
    }

    function createScreensCarousel() {
        var strip = document.getElementById('cognify-screens-strip');
        var track = document.getElementById('cognify-screens-track');
        var stage = track ? track.parentElement : null;
        var dotsRoot = document.getElementById('cognify-screens-dots');
        var prevBtn = document.getElementById('cognify-screens-prev');
        var nextBtn = document.getElementById('cognify-screens-next');
        var toggleBtn = document.getElementById('cognify-screens-toggle');
        var carousel = document.querySelector('.cognify-screens-carousel');
        if (!strip || !track || !stage || !dotsRoot || !carousel) return;

        var count = SCREENS.length;
        var reduced = prefersReducedMotion();
        var userPaused = reduced;
        var initialLogical = SCREENS.findIndex(function (s) { return s.title === 'Mastermind'; });
        if (initialLogical < 0) initialLogical = 0;
        var physicalIndex = count > 1 ? initialLogical + 1 : 0;
        var inFlightDestPhysicalIndex = physicalIndex;
        var transitioning = false;
        var travelGen = 0;
        var transitionTimer = null;
        var autoplayTimer = null;
        var dragPointerId = null;
        var dragStartX = 0;
        var dragDelta = 0;
        var dragging = false;
        var pointerSession = null;
        var dragGestureActive = false;
        var suppressScreenClick = false;

        function logicalIndex() {
            if (count < 1) return 0;
            return (physicalIndex - 1 + count) % count;
        }

        function makeSlide(logical, clone) {
            var slide = document.createElement('div');
            slide.className = 'cognify-carousel-slide';
            slide.setAttribute('data-logical-index', String(logical));
            if (clone) slide.setAttribute('data-clone', clone);
            slide.innerHTML = buildScreenSlideMarkup(logical, pageTheme());
            return slide;
        }

        function rebuildStrip() {
            strip.innerHTML = '';
            if (count < 1) return;
            if (count === 1) {
                strip.appendChild(makeSlide(0, ''));
                physicalIndex = 0;
                return;
            }
            strip.appendChild(makeSlide(count - 1, 'tail'));
            for (var i = 0; i < count; i++) strip.appendChild(makeSlide(i, ''));
            strip.appendChild(makeSlide(0, 'head'));
            physicalIndex = initialLogical + 1;
            inFlightDestPhysicalIndex = physicalIndex;
        }

        dotsRoot.innerHTML = '';
        SCREENS.forEach(function (screen, index) {
            var dot = document.createElement('button');
            dot.type = 'button';
            dot.className = 'cognify-carousel-dot' + (index === initialLogical ? ' is-active' : '');
            dot.setAttribute('aria-label', 'Go to ' + screen.title + ' screen');
            dot.setAttribute('data-index', String(index));
            dotsRoot.appendChild(dot);
        });

        function gap() {
            var value = parseFloat(getComputedStyle(strip).gap);
            return Number.isFinite(value) ? value : 18;
        }

        function visibleSlots() {
            var width = window.innerWidth || stage.getBoundingClientRect().width;
            if (width >= 1024) return 3;
            if (width >= 640) return 2;
            return 1;
        }

        function slideBasisWidth() {
            var slots = visibleSlots();
            var stageWidth = stage.getBoundingClientRect().width;
            var gutter = gap();
            if (slots <= 1) return Math.min(280, stageWidth * 0.82);
            return (stageWidth - gutter * (slots - 1)) / slots;
        }

        function step() {
            return slideBasisWidth() + gap();
        }

        function applySlideMetrics() {
            var basis = slideBasisWidth();
            strip.style.setProperty('--cognify-slide-basis', basis + 'px');
            carousel.setAttribute('data-visible-slots', String(visibleSlots()));
        }

        function centerOffset() {
            var slots = visibleSlots();
            var stageWidth = stage.getBoundingClientRect().width;
            var slideWidth = slideBasisWidth();
            var stride = step();
            if (slots <= 1) {
                return stageWidth / 2 - slideWidth / 2 - physicalIndex * stride;
            }
            var windowWidth = slots * slideWidth + (slots - 1) * gap();
            var inset = (stageWidth - windowWidth) / 2;
            var half = Math.floor(slots / 2);
            var anchor = physicalIndex - half;
            return inset - anchor * stride;
        }

        function updateDots() {
            var logical = count === 1 ? 0 : logicalIndex();
            dotsRoot.querySelectorAll('.cognify-carousel-dot').forEach(function (dot, i) {
                dot.classList.toggle('is-active', i === logical);
            });
            carousel.setAttribute('aria-label', 'App screens, slide ' + (logical + 1) + ' of ' + count);
        }

        function travelMs(ratio) {
            return Math.round(CAROUSEL_TRANSITION_MS * Math.max(0.72, Math.min(1, ratio || 1)));
        }

        function currentTranslateX() {
            var t = getComputedStyle(strip).transform;
            if (!t || t === 'none') return centerOffset();
            try {
                return new DOMMatrixReadOnly(t).m41;
            } catch (error) {
                return centerOffset();
            }
        }

        function clearTravelTimer() {
            if (transitionTimer) {
                window.clearTimeout(transitionTimer);
                transitionTimer = null;
            }
        }

        function finishTransition(gen) {
            if (gen !== travelGen) return;
            clearTravelTimer();
            if (!transitioning) return;
            settleLoop();
            transitioning = false;
        }

        function snapCompleteInFlight() {
            if (!transitioning) return false;
            travelGen += 1;
            clearTravelTimer();
            physicalIndex = inFlightDestPhysicalIndex;
            settleLoop();
            strip.style.transition = 'none';
            var snappedX = centerOffset();
            strip.style.transform = 'translate3d(' + snappedX + 'px, 0, 0)';
            void strip.offsetWidth;
            strip.style.transition = '';
            transitioning = false;
            updateDots();
            return true;
        }

        function applyTransform(immediate, durationMs) {
            var x = centerOffset() + (dragging ? dragDelta : 0);
            var ms = durationMs != null ? durationMs : CAROUSEL_TRANSITION_MS;
            strip.style.transition = immediate || reduced || dragging ? 'none' : 'transform ' + (ms / 1000) + 's var(--ease)';
            strip.style.transform = 'translate3d(' + x + 'px, 0, 0)';
            updateDots();
        }

        function settleLoop() {
            if (count < 2) return;
            if (physicalIndex === 0) {
                physicalIndex = count;
                applyTransform(true);
            } else if (physicalIndex === count + 1) {
                physicalIndex = 1;
                applyTransform(true);
            }
        }

        function animateSlide(manual) {
            if (count < 2) return;
            if (transitioning) {
                if (!manual) return;
                snapCompleteInFlight();
            }
            inFlightDestPhysicalIndex = physicalIndex;
            var stride = step();
            var fromX = dragging ? centerOffset() + dragDelta : currentTranslateX();
            var targetX = centerOffset();
            var ratio = stride ? Math.abs(targetX - fromX) / stride : 1;
            var duration = manual
                ? Math.round(CAROUSEL_TRANSITION_MS * 0.86)
                : travelMs(ratio);
            if (reduced) {
                applyTransform(true);
                settleLoop();
                transitioning = false;
                inFlightDestPhysicalIndex = physicalIndex;
                return;
            }
            transitioning = true;
            var gen = ++travelGen;
            applyTransform(false, duration);
            clearTravelTimer();
            transitionTimer = window.setTimeout(function () {
                finishTransition(gen);
            }, duration + 80);
        }

        function movePhysical(delta, manual) {
            if (count < 2) return;
            if (transitioning && manual) snapCompleteInFlight();
            physicalIndex += delta;
            animateSlide(manual);
        }

        function goToLogical(target, manual) {
            if (count < 2) return;
            if (transitioning && manual) snapCompleteInFlight();
            var normalized = ((target % count) + count) % count;
            if (normalized === logicalIndex() && !transitioning) return;
            physicalIndex = normalized + 1;
            animateSlide(manual);
        }

        function onTransitionEnd(event) {
            if (event.target !== strip || event.propertyName !== 'transform') return;
            finishTransition(travelGen);
        }

        function stopAutoplay() {
            if (autoplayTimer) {
                window.clearInterval(autoplayTimer);
                autoplayTimer = null;
            }
        }

        function updateToggleButton() {
            if (!toggleBtn) return;
            toggleBtn.setAttribute('aria-pressed', userPaused ? 'true' : 'false');
            toggleBtn.setAttribute('aria-label', userPaused ? 'Play slideshow' : 'Pause slideshow');
        }

        function restartAutoplay() {
            if (userPaused || count < 2) return;
            stopAutoplay();
            autoplayTimer = window.setInterval(function () {
                if (dragging || transitioning) return;
                movePhysical(1, false);
            }, CAROUSEL_MS);
        }

        rebuildStrip();
        applySlideMetrics();
        applyTransform(true);
        strip.addEventListener('transitionend', onTransitionEnd);

        bindScreenShotSync(function (theme) {
            strip.querySelectorAll('.cognify-carousel-slide img').forEach(function (img) {
                var dark = img.getAttribute('data-src-dark') || '';
                var light = img.getAttribute('data-src-light') || '';
                var pick = theme === 'light' && light ? light : dark;
                if (pick && img.getAttribute('src') !== pick) img.setAttribute('src', pick);
            });
            var section = document.querySelector('.cognify-screens-section');
            if (section) section.setAttribute('data-screens-theme', theme);
        });
        syncScreenShotSources(pageTheme());

        prevBtn.addEventListener('click', function () {
            stopAutoplay();
            movePhysical(-1, true);
            restartAutoplay();
        });
        nextBtn.addEventListener('click', function () {
            stopAutoplay();
            movePhysical(1, true);
            restartAutoplay();
        });
        if (toggleBtn) {
            updateToggleButton();
            toggleBtn.addEventListener('click', function () {
                userPaused = !userPaused;
                updateToggleButton();
                if (userPaused) stopAutoplay();
                else restartAutoplay();
            });
        }
        dotsRoot.addEventListener('click', function (event) {
            var dot = event.target.closest('.cognify-carousel-dot');
            if (!dot) return;
            stopAutoplay();
            goToLogical(Number(dot.getAttribute('data-index')), true);
            restartAutoplay();
        });

        function onPointerDown(event) {
            if (count < 2) return;
            if (transitioning) snapCompleteInFlight();
            if (event.pointerType === 'mouse' && event.button !== 0) return;
            pointerSession = {
                id: event.pointerId,
                startX: event.clientX
            };
            dragGestureActive = false;
            stopAutoplay();
        }

        function onPointerMove(event) {
            if (!pointerSession || event.pointerId !== pointerSession.id) return;
            var delta = event.clientX - pointerSession.startX;
            if (!dragging && Math.abs(delta) > 8) {
                dragGestureActive = true;
                dragging = true;
                dragPointerId = event.pointerId;
                dragStartX = pointerSession.startX;
                dragDelta = delta;
                track.classList.add('is-dragging');
                try { strip.setPointerCapture(dragPointerId); } catch (error) {}
            }
            if (!dragging) return;
            dragDelta = delta;
            applyTransform(true);
        }

        function finishDrag(event) {
            if (!pointerSession) return;
            if (event && event.pointerId !== pointerSession.id) return;
            var wasDragging = dragging;
            pointerSession = null;
            if (!wasDragging) return;
            dragging = false;
            track.classList.remove('is-dragging');
            try {
                if (dragPointerId != null) strip.releasePointerCapture(dragPointerId);
            } catch (error) {}
            var threshold = Math.min(80, step() * 0.18);
            var delta = dragDelta;
            dragDelta = 0;
            dragPointerId = null;
            if (delta > threshold) {
                suppressScreenClick = true;
                movePhysical(-1, true);
            } else if (delta < -threshold) {
                suppressScreenClick = true;
                movePhysical(1, true);
            } else applyTransform(false);
            restartAutoplay();
        }

        strip.addEventListener('click', function (event) {
            if (suppressScreenClick || dragGestureActive) {
                suppressScreenClick = false;
                dragGestureActive = false;
                return;
            }
            var trigger = event.target.closest('.cognify-screen-shot');
            if (!trigger || !openScreenLightbox) return;
            openScreenLightbox(trigger);
        });

        track.addEventListener('pointerdown', onPointerDown);
        track.addEventListener('pointermove', onPointerMove);
        track.addEventListener('pointerup', finishDrag);
        track.addEventListener('pointercancel', finishDrag);

        window.addEventListener('resize', function () {
            applySlideMetrics();
            applyTransform(true);
        });

        carousel.addEventListener('mouseenter', stopAutoplay);
        carousel.addEventListener('mouseleave', restartAutoplay);
        carousel.addEventListener('focusin', stopAutoplay);
        carousel.addEventListener('focusout', function (event) {
            if (!carousel.contains(event.relatedTarget)) restartAutoplay();
        });

        function isEditableFocus(target) {
            if (!target || !target.closest) return false;
            return !!target.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"], [contenteditable="plaintext-only"]');
        }

        function carouselVisibleInViewport() {
            var rect = carousel.getBoundingClientRect();
            var vh = window.innerHeight || document.documentElement.clientHeight;
            return rect.width > 0 && rect.bottom > 0 && rect.top < vh;
        }

        document.addEventListener('keydown', function (event) {
            var lightboxRoot = document.getElementById('cognify-lightbox');
            if (lightboxRoot && !lightboxRoot.hidden) return;
            if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
            if (event.altKey || event.ctrlKey || event.metaKey) return;
            if (isEditableFocus(event.target)) return;
            var focused = carousel.contains(document.activeElement);
            if (!focused && !carouselVisibleInViewport()) return;
            event.preventDefault();
            stopAutoplay();
            movePhysical(event.key === 'ArrowLeft' ? -1 : 1, true);
            restartAutoplay();
        });

        restartAutoplay();
    }

    function initLightbox() {
        var root = document.getElementById('cognify-lightbox');
        var backdrop = document.getElementById('cognify-lightbox-backdrop');
        var dialog = document.getElementById('cognify-lightbox-dialog');
        var closeBtn = document.getElementById('cognify-lightbox-close');
        var prevBtn = document.getElementById('cognify-lightbox-prev');
        var nextBtn = document.getElementById('cognify-lightbox-next');
        var image = document.getElementById('cognify-lightbox-image');
        var title = document.getElementById('cognify-lightbox-title');
        var caption = document.getElementById('cognify-lightbox-caption');
        if (!root || !image) return;

        var swipePointerId = null;
        var swipeStartX = 0;
        var swipeMoved = false;
        var lastTrigger = null;

        function focusablesInDialog() {
            if (!dialog) return [];
            return Array.prototype.slice.call(
                dialog.querySelectorAll('button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])')
            );
        }

        function screenCount() {
            return SCREENS.length;
        }

        function showIndex(index) {
            var count = screenCount();
            if (count < 1) return;
            lightboxOpenIndex = ((index % count) + count) % count;
            var payload = screenPayload(SCREENS[lightboxOpenIndex], pageTheme());
            image.src = payload.src;
            image.alt = payload.title + ' screen preview';
            title.textContent = payload.title;
            caption.textContent = payload.caption;
            root.setAttribute('aria-label', 'Screen preview, ' + payload.title + ', ' + (lightboxOpenIndex + 1) + ' of ' + count);
        }

        function step(delta) {
            showIndex(lightboxOpenIndex + delta);
        }

        function openAtIndex(index) {
            showIndex(index);
            root.hidden = false;
            document.body.classList.add('cognify-lightbox-open');
            setLenisStopped(true);
            if (closeBtn) closeBtn.focus();
            else if (dialog) dialog.focus();
        }

        function close() {
            root.hidden = true;
            document.body.classList.remove('cognify-lightbox-open');
            setLenisStopped(false);
            swipePointerId = null;
            swipeMoved = false;
            if (lastTrigger && typeof lastTrigger.focus === 'function') {
                lastTrigger.focus();
            }
            lastTrigger = null;
        }

        refreshOpenLightbox = function () {
            if (root.hidden) return;
            showIndex(lightboxOpenIndex);
        };

        openScreenLightbox = function (trigger) {
            var idx = Number(trigger.getAttribute('data-screen-index'));
            if (!Number.isFinite(idx) || !SCREENS[idx]) return;
            lastTrigger = trigger;
            openAtIndex(idx);
        };

        if (prevBtn) {
            prevBtn.addEventListener('click', function (event) {
                event.stopPropagation();
                step(-1);
            });
        }
        if (nextBtn) {
            nextBtn.addEventListener('click', function (event) {
                event.stopPropagation();
                step(1);
            });
        }

        if (closeBtn) {
            closeBtn.addEventListener('click', function (event) {
                event.stopPropagation();
                close();
            });
        }

        backdrop.addEventListener('click', close);

        document.addEventListener('keydown', function (event) {
            if (root.hidden) return;
            if (event.key === 'Escape') {
                close();
                return;
            }
            if (event.key === 'Tab') {
                var items = focusablesInDialog();
                if (!items.length) {
                    event.preventDefault();
                    if (dialog) dialog.focus();
                    return;
                }
                var first = items[0];
                var last = items[items.length - 1];
                if (event.shiftKey) {
                    if (document.activeElement === first || !dialog.contains(document.activeElement)) {
                        event.preventDefault();
                        last.focus();
                    }
                } else if (document.activeElement === last || !dialog.contains(document.activeElement)) {
                    event.preventDefault();
                    first.focus();
                }
                return;
            }
            if (event.key === 'ArrowLeft') {
                event.preventDefault();
                step(-1);
                return;
            }
            if (event.key === 'ArrowRight') {
                event.preventDefault();
                step(1);
            }
        });

        if (dialog) {
            dialog.addEventListener('pointerdown', function (event) {
                if (event.pointerType === 'mouse' && event.button !== 0) return;
                if (event.target.closest('.cognify-lightbox-nav, .cognify-lightbox-close')) return;
                swipePointerId = event.pointerId;
                swipeStartX = event.clientX;
                swipeMoved = false;
            });
            dialog.addEventListener('pointermove', function (event) {
                if (swipePointerId == null || event.pointerId !== swipePointerId) return;
                if (Math.abs(event.clientX - swipeStartX) > 10) swipeMoved = true;
            });
            dialog.addEventListener('pointerup', function (event) {
                if (swipePointerId == null || event.pointerId !== swipePointerId) return;
                var delta = event.clientX - swipeStartX;
                swipePointerId = null;
                if (!swipeMoved) return;
                var threshold = 48;
                if (delta > threshold) step(-1);
                else if (delta < -threshold) step(1);
                swipeMoved = false;
            });
            dialog.addEventListener('pointercancel', function (event) {
                if (event.pointerId === swipePointerId) {
                    swipePointerId = null;
                    swipeMoved = false;
                }
            });
        }
    }

    document.addEventListener('DOMContentLoaded', function () {
        applyTheme(preferredTheme());
        var toggle = document.getElementById('cognify-theme-toggle');
        if (toggle) {
            toggle.addEventListener('click', function () {
                var next = pageTheme() === 'light' ? 'dark' : 'light';
                setTheme(next);
            });
        }
        initLenis();
        initReveal();
        initGameRotator();
        initLightbox();
        createScreensCarousel();
    });
}());