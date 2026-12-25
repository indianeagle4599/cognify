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
    var CAROUSEL_SWIPE_PX = 48;
    var CAROUSEL_FLING_VX = 0.5;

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

    var themeTransitionTimer = 0;
    function setTheme(theme) {
        var root = document.documentElement;
        window.clearTimeout(themeTransitionTimer);
        if (!prefersReducedMotion()) {
            root.classList.add('theme-transitioning');
            themeTransitionTimer = window.setTimeout(function () { root.classList.remove('theme-transitioning'); }, 360);
        }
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

    var CLONES = 2;
    var stackUid = 0;
    var onLightboxToggle = null;

    function visibleSlots() {
        return (window.innerWidth || document.documentElement.clientWidth) >= 640 ? 3 : 1;
    }

    function buildScreenSlideMarkup(logicalIndex) {
        var screen = SCREENS[logicalIndex];
        var img = function (cls, src, alt) {
            return '<img class="' + cls + '" src="' + src + '" width="540" height="1200" alt="' + alt + '" loading="lazy" decoding="async" draggable="false">';
        };
        return ''
            + '<button type="button" class="cognify-screen-shot" data-screen-index="' + logicalIndex + '">'
            + img('cognify-screen-shot-dark', screen.srcDark, screen.title + ' screen')
            + img('cognify-screen-shot-light', screen.srcLight || screen.srcDark, '')
            + '</button>'
            + '<p class="cognify-screen-shot-title">' + screen.title + '</p>'
            + '<p class="cognify-screen-shot-caption">' + screen.caption + '</p>';
    }

    // Copied from the portfolio carousel (scripts/main.js), adapted for 3 slides per view on wider screens.
    function createSlideStrip(track, slides, { loop = false, className = 'cognify-carousel-strip' } = {}) {
        const count = slides.length;
        const useLoop = loop && count > 1;
        const strip = document.createElement('div');
        strip.className = className;
        if (useLoop) strip.append(...slides.slice(-CLONES).map(s => s.cloneNode(true)), ...slides, ...slides.slice(0, CLONES).map(s => s.cloneNode(true)));
        else strip.append(...slides);
        track.replaceChildren(strip);
        const cards = Array.from(strip.children);
        let physicalIndex = useLoop ? CLONES : 0;
        let dragPx = 0;

        const metrics = () => {
            const width = track.clientWidth;
            const gap = parseFloat(getComputedStyle(strip).columnGap) || 0;
            const slots = visibleSlots();
            const slide = (width - gap * (slots - 1)) / slots;
            return { width, gap, span: slide + gap, slide };
        };

        // Centre the active slide; with one slot per view this is the portfolio's -(physicalIndex * span).
        const restX = () => {
            const { width, span, slide } = metrics();
            return width / 2 - slide / 2 - physicalIndex * span;
        };

        const setTransform = (x, animate, duration = CAROUSEL_TRANSITION_MS) => {
            strip.classList.toggle('is-jumping', !animate);
            if (animate) strip.style.transitionDuration = `${duration}ms`;
            strip.style.transform = `translate3d(${x}px, 0, 0)`;
            if (!animate) {
                strip.offsetHeight;
                strip.classList.remove('is-jumping');
                strip.style.removeProperty('transition-duration');
            }
        };

        const travelMs = ratio => Math.round(CAROUSEL_TRANSITION_MS * Math.max(0.72, Math.min(1, ratio)));

        const setOffset = animate => {
            const { width, span } = metrics();
            if (!width) return;
            const duration = travelMs(span ? Math.abs(dragPx) / span : 1);
            dragPx = 0;
            setTransform(restX(), animate, duration);
        };

        const syncActive = onActive => {
            cards.forEach((card, index) => {
                const active = index === physicalIndex;
                const offscreen = Math.abs(index - physicalIndex) > Math.ceil((visibleSlots() - 1) / 2);
                card.setAttribute('aria-hidden', String(offscreen));
                card.toggleAttribute('inert', offscreen);
                card.classList.toggle('is-active', active);
                onActive?.(card, active, index);
            });
        };

        return {
            strip,
            cards,
            setOffset,
            dragBy(dx) {
                if (!metrics().width) return;
                dragPx = dx;
                setTransform(restX() + dx, false);
            },
            render(index, direction, animate) {
                const { width, span } = metrics();
                if (!width) return false;
                const targetIndex = (animate && direction) ? physicalIndex + direction : (useLoop ? index + CLONES : index);
                const remaining = span ? Math.abs(restX() - (targetIndex - physicalIndex) * span - (restX() + dragPx)) / span : 1;
                if (animate && direction) physicalIndex += direction;
                else physicalIndex = useLoop ? index + CLONES : index;
                dragPx = 0;
                setTransform(restX(), animate, travelMs(remaining));
                return animate && Boolean(direction);
            },
            settle(index, onActive) {
                if (useLoop) {
                    if (physicalIndex >= count + CLONES) physicalIndex -= count;
                    else if (physicalIndex < CLONES) physicalIndex += count;
                } else {
                    physicalIndex = index;
                }
                setOffset(false);
                syncActive(onActive);
            }
        };
    }

    function attachCarouselProgressFill(host) {
        if (!host || host.querySelector(':scope > .cognify-carousel-dot-progress')) return;
        const progress = document.createElement('span');
        progress.className = 'cognify-carousel-dot-progress';
        progress.setAttribute('aria-hidden', 'true');
        const fill = document.createElement('span');
        fill.className = 'cognify-carousel-dot-progress-fill';
        progress.appendChild(fill);
        host.appendChild(progress);
    }

    function createCarouselController({
        root,
        count,
        render,
        settle,
        previous,
        next,
        indicators = [],
        gestureTarget = root,
        manualWrap = false,
        pauseWhenOffscreen = false,
        ignoreGesture = () => false,
        ignoreKeyboard = event => Boolean(event.target.closest('video, iframe, input, textarea, select')),
        onDragChange = () => {},
        onPointerDelta,
        onResize,
        transitionTarget,
        ariaLabel,
        shouldHoldAutoplay,
        onPauseChange
    }) {
        if (!root || count < 1 || typeof render !== 'function') return null;
        root._carouselController?.destroy();

        let activeIndex = 0;
        let timer = null;
        let transitionTimer = null;
        let clickTimer = null;
        let travelGen = 0;
        let transitioning = false;
        let pointerActive = false;
        let pointerId = null;
        let startX = 0;
        let startY = 0;
        let lastX = 0;
        let lastTime = 0;
        let velocity = 0;
        let captureTarget = null;
        let suppressClick = false;
        let remainingMs = CAROUSEL_MS;
        let runningSince = 0;
        let progressAnimation = null;
        const PAUSE = { hover: 1, pointer: 2, focus: 4, hidden: 8, offscreen: 16, lightbox: 32 };
        let pauseFlags = (pauseWhenOffscreen ? PAUSE.offscreen : 0) | (document.hidden ? PAUSE.hidden : 0);
        const abortController = new AbortController();
        const listenerOptions = { signal: abortController.signal };
        const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
        const holdingAutoplay = () => typeof shouldHoldAutoplay === 'function' && shouldHoldAutoplay(activeIndex);
        const pauseReasons = () => ({
            hover: Boolean(pauseFlags & PAUSE.hover),
            pointer: Boolean(pauseFlags & PAUSE.pointer),
            focus: Boolean(pauseFlags & PAUSE.focus),
            hidden: Boolean(pauseFlags & PAUSE.hidden),
            offscreen: Boolean(pauseFlags & PAUSE.offscreen)
        });
        indicators.forEach(attachCarouselProgressFill);

        const clearTimer = () => {
            if (timer !== null) window.clearTimeout(timer);
            timer = null;
        };
        const remainingNow = () => {
            if (runningSince === 0) return remainingMs;
            return Math.max(0, remainingMs - (performance.now() - runningSince));
        };
        const progressFill = (indicator) => indicator?.querySelector(':scope > .cognify-carousel-dot-progress > .cognify-carousel-dot-progress-fill');
        const stopProgressAnimation = () => {
            if (!progressAnimation) return;
            const target = progressAnimation.effect?.target;
            progressAnimation.cancel();
            progressAnimation = null;
            target?.style.removeProperty('transform');
        };
        const rootReady = () => root.isConnected && !root.closest('[hidden]') && root.getBoundingClientRect().width > 0;
        const syncProgress = (playing) => {
            const showTrack = count > 1 && !prefersReducedMotion() && !holdingAutoplay();
            if (showTrack) root.setAttribute('data-autoplay-progress', '');
            else root.removeAttribute('data-autoplay-progress');
            const activeFill = progressFill(indicators[activeIndex]);
            indicators.forEach((indicator, index) => {
                const fill = progressFill(indicator);
                if (!fill || index === activeIndex) return;
                fill.getAnimations().forEach(animation => animation.cancel());
                fill.style.transform = 'scaleX(0)';
            });
            if (!showTrack || !activeFill?.isConnected || !rootReady()) {
                stopProgressAnimation();
                if (activeFill) activeFill.style.transform = 'scaleX(0)';
                return;
            }
            const elapsed = Math.min(CAROUSEL_MS, Math.max(0, CAROUSEL_MS - remainingNow()));
            if (progressAnimation && progressAnimation.effect?.target !== activeFill) stopProgressAnimation();
            if (!progressAnimation) {
                activeFill.style.removeProperty('transform');
                progressAnimation = activeFill.animate(
                    [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }],
                    { duration: CAROUSEL_MS, easing: 'linear', fill: 'forwards' }
                );
                progressAnimation.pause();
            }
            progressAnimation.currentTime = elapsed;
            if (playing) progressAnimation.play();
            else progressAnimation.pause();
        };
        const pauseCycle = () => {
            remainingMs = remainingNow();
            runningSince = 0;
            clearTimer();
            syncProgress(false);
        };
        const focusPausesAutoplay = () => {
            const active = document.activeElement;
            if (!active || !root.contains(active)) return false;
            if (active.closest('.cognify-carousel-controls')) return false;
            return true;
        };
        const hoverPauseFrom = node => {
            const element = node && node.nodeType === 1 ? node : node?.parentElement;
            return Boolean(element?.closest?.('.cognify-carousel-slide') && root.contains(element));
        };
        const canAutoplay = () => count > 1 && !prefersReducedMotion() && pauseFlags === 0 && !holdingAutoplay();
        const applyPause = (flag, on) => {
            const next = on ? pauseFlags | flag : pauseFlags & ~flag;
            if (next === pauseFlags) {
                if (!on && canAutoplay() && timer === null) start();
                return;
            }
            pauseFlags = next;
            onPauseChange?.(pauseReasons());
            if (canAutoplay()) start();
            else pauseCycle();
        };
        const clearTravelTimer = () => {
            if (transitionTimer !== null) window.clearTimeout(transitionTimer);
            transitionTimer = null;
        };
        const finishTransition = (gen = travelGen) => {
            if (gen !== travelGen) return;
            clearTravelTimer();
            if (!transitioning) return;
            transitioning = false;
            root.removeAttribute('aria-busy');
            settle?.(activeIndex);
            if (canAutoplay() && timer === null) start();
        };
        const finishActiveTransition = () => {
            if (!transitioning) return false;
            travelGen += 1;
            clearTravelTimer();
            transitioning = false;
            settle?.(activeIndex);
            return true;
        };
        const markTravel = () => {
            transitioning = true;
            root.setAttribute('aria-busy', 'true');
            const gen = ++travelGen;
            clearTravelTimer();
            transitionTimer = window.setTimeout(() => finishTransition(gen), CAROUSEL_TRANSITION_MS + 80);
        };
        const syncControls = () => {
            if (previous) previous.disabled = !manualWrap && activeIndex === 0;
            if (next) next.disabled = !manualWrap && activeIndex === count - 1;
            indicators.forEach((indicator, index) => {
                const active = index === activeIndex;
                indicator.classList.toggle('is-active', active);
                indicator.setAttribute('aria-current', String(active));
            });
            if (ariaLabel) root.setAttribute('aria-label', ariaLabel(activeIndex, count));
        };
        const normalizeIndex = (index, wrap) => {
            if (wrap) return (index + count) % count;
            return Math.max(0, Math.min(index, count - 1));
        };
        const start = () => {
            if (timer !== null) remainingMs = remainingNow();
            runningSince = 0;
            clearTimer();
            if (!canAutoplay()) {
                syncProgress(false);
                return;
            }
            runningSince = performance.now();
            const delay = remainingMs;
            timer = window.setTimeout(() => {
                timer = null;
                runningSince = 0;
                if (!canAutoplay()) {
                    remainingMs = CAROUSEL_MS;
                    syncProgress(false);
                    return;
                }
                remainingMs = CAROUSEL_MS;
                moveTo(activeIndex + 1, { direction: 1, wrap: true });
            }, delay);
            syncProgress(true);
        };
        const moveTo = (index, { direction, manual = false, wrap = manualWrap } = {}) => {
            if (count < 2) return false;
            if (transitioning) {
                if (!manual) return false;
                finishActiveTransition();
            }
            const nextIndex = normalizeIndex(index, wrap);
            if (nextIndex === activeIndex) {
                root.removeAttribute('aria-busy');
                if (manual) start();
                return false;
            }
            remainingMs = CAROUSEL_MS;
            runningSince = 0;
            clearTimer();
            stopProgressAnimation();
            const movement = direction || nextIndex - activeIndex;
            activeIndex = nextIndex;
            const animated = !prefersReducedMotion() && Boolean(movement);
            const rendered = render(activeIndex, movement, animated);
            const shouldTravel = animated && rendered !== false;
            syncControls();
            syncProgress(false);
            if (shouldTravel) markTravel();
            else {
                root.removeAttribute('aria-busy');
                settle?.(activeIndex);
                if (canAutoplay() && timer === null) start();
            }
            if (manual) start();
            return true;
        };
        const moveBy = (delta, manual = true) => moveTo(activeIndex + delta, {
            direction: delta,
            manual
        });

        previous?.addEventListener('click', () => moveBy(-1), listenerOptions);
        next?.addEventListener('click', () => moveBy(1), listenerOptions);
        indicators.forEach((indicator, index) => {
            indicator.addEventListener('click', () => moveTo(index, { manual: true }), listenerOptions);
        });
        root.addEventListener('keydown', event => {
            if (ignoreKeyboard(event)) return;
            if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
            if (event.key === 'ArrowLeft' && (manualWrap || activeIndex > 0 || transitioning)) {
                event.preventDefault();
                moveBy(-1);
            }
            if (event.key === 'ArrowRight' && (manualWrap || activeIndex < count - 1 || transitioning)) {
                event.preventDefault();
                moveBy(1);
            }
        }, listenerOptions);
        root.addEventListener('pointerover', event => {
            if (event.pointerType === 'touch') return;
            if (hoverPauseFrom(event.target) && !hoverPauseFrom(event.relatedTarget)) {
                applyPause(PAUSE.hover, true);
            }
        }, listenerOptions);
        root.addEventListener('pointerout', event => {
            if (event.pointerType === 'touch') return;
            if (hoverPauseFrom(event.target) && !hoverPauseFrom(event.relatedTarget)) {
                applyPause(PAUSE.hover, false);
            }
        }, listenerOptions);
        const syncFocusPause = () => applyPause(PAUSE.focus, focusPausesAutoplay());
        root.addEventListener('focusin', syncFocusPause, listenerOptions);
        root.addEventListener('focus', syncFocusPause, listenerOptions);
        root.addEventListener('focusout', syncFocusPause, listenerOptions);

        if (gestureTarget) {
            const finishPointer = (event, navigate) => {
                if (event.pointerId !== pointerId) return;
                const dx = event.clientX - startX;
                const dy = event.clientY - startY;
                if (event.timeStamp - lastTime > 80) velocity = 0;
                const alongX = Math.abs(dx) >= Math.abs(dy) || (Math.abs(dx) < 8 && Math.abs(velocity) > CAROUSEL_FLING_VX);
                const flung = Math.abs(velocity) > CAROUSEL_FLING_VX;
                const swiped = navigate && alongX && (Math.abs(dx) > CAROUSEL_SWIPE_PX || flung);
                const signed = flung && Math.abs(dx) <= CAROUSEL_SWIPE_PX ? velocity : dx;
                const delta = signed < 0 ? 1 : -1;
                if (captureTarget?.hasPointerCapture(pointerId)) captureTarget.releasePointerCapture(pointerId);
                pointerId = null;
                captureTarget = null;
                pointerActive = false;
                onDragChange(false);
                if (swiped && moveBy(delta)) {
                    suppressClick = true;
                    if (clickTimer !== null) window.clearTimeout(clickTimer);
                    clickTimer = window.setTimeout(() => {
                        suppressClick = false;
                        clickTimer = null;
                    }, CAROUSEL_TRANSITION_MS + 80);
                    applyPause(PAUSE.pointer, false);
                    return;
                }
                if (Math.abs(dx) > 6) {
                    onPointerDelta?.(0, true);
                    markTravel();
                }
                applyPause(PAUSE.pointer, false);
            };
            gestureTarget.addEventListener('pointerdown', event => {
                if (!event.isPrimary || event.button !== 0 || pointerId !== null || ignoreGesture(event)) return;
                if (transitioning) finishActiveTransition();
                root.removeAttribute('aria-busy');
                pointerActive = true;
                applyPause(PAUSE.pointer, true);
                suppressClick = false;
                pointerId = event.pointerId;
                startX = event.clientX;
                startY = event.clientY;
                lastX = event.clientX;
                lastTime = event.timeStamp;
                velocity = 0;
                captureTarget = event.target.closest?.('a, button') || gestureTarget;
                captureTarget.setPointerCapture(pointerId);
            }, listenerOptions);
            gestureTarget.addEventListener('pointermove', event => {
                if (event.pointerId !== pointerId || transitioning) return;
                const dx = event.clientX - startX;
                const dy = event.clientY - startY;
                const elapsed = event.timeStamp - lastTime;
                if (elapsed >= 8) velocity = (event.clientX - lastX) / elapsed;
                lastX = event.clientX;
                lastTime = event.timeStamp;
                if (Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(dy)) {
                    onDragChange(true);
                    onPointerDelta?.(dx, false);
                    if (event.cancelable) event.preventDefault();
                }
            }, listenerOptions);
            gestureTarget.addEventListener('pointerup', event => finishPointer(event, true), listenerOptions);
            gestureTarget.addEventListener('pointercancel', event => finishPointer(event, false), listenerOptions);
            gestureTarget.addEventListener('dragstart', event => event.preventDefault(), listenerOptions);
            gestureTarget.addEventListener('click', event => {
                if (!suppressClick) return;
                suppressClick = false;
                event.preventDefault();
                event.stopPropagation();
            }, { ...listenerOptions, capture: true });
        }

        document.addEventListener('visibilitychange', () => applyPause(PAUSE.hidden, document.hidden), listenerOptions);
        motionQuery.addEventListener('change', () => {
            remainingMs = CAROUSEL_MS;
            runningSince = 0;
            start();
        }, listenerOptions);
        const relayout = () => {
            if (!transitioning && typeof onResize === 'function') onResize();
            if (canAutoplay() && timer === null) start();
            else syncProgress(timer !== null);
        };
        if (typeof onResize === 'function') {
            window.addEventListener('resize', relayout, listenerOptions);
            if (typeof ResizeObserver === 'function') {
                const resizeTarget = gestureTarget || root;
                if (resizeTarget) {
                    const resizeObserver = new ResizeObserver(relayout);
                    resizeObserver.observe(resizeTarget);
                    abortController.signal.addEventListener('abort', () => resizeObserver.disconnect(), { once: true });
                }
            }
        }
        if (transitionTarget) {
            transitionTarget.addEventListener('transitionend', event => {
                if (event.target === transitionTarget && event.propertyName === 'transform') finishTransition(travelGen);
            }, listenerOptions);
        }
        let observer = null;
        if (pauseWhenOffscreen && 'IntersectionObserver' in window) {
            observer = new IntersectionObserver(entries => {
                applyPause(PAUSE.offscreen, !entries.some(entry => entry.isIntersecting));
            });
            observer.observe(root);
        } else {
            pauseFlags &= ~PAUSE.offscreen;
        }

        render(activeIndex, 0, false);
        syncControls();
        settle?.(activeIndex);
        start();

        const api = {
            finishTransition,
            finishActiveTransition,
            getIndex: () => activeIndex,
            isBusy: () => transitioning,
            goTo: (index, direction) => moveTo(index, { direction, manual: true }),
            isAutoplaying: () => timer !== null,
            remainingMs: remainingNow,
            progressTime: () => progressAnimation?.currentTime ?? null,
            pauseReasons,
            setPaused: (on) => applyPause(PAUSE.lightbox, on),
            relayout,
            restart: start,
            destroy() {
                if (root._carouselController === api) delete root._carouselController;
                travelGen += 1;
                transitioning = false;
                pauseCycle();
                clearTravelTimer();
                if (clickTimer !== null) window.clearTimeout(clickTimer);
                observer?.disconnect();
                abortController.abort();
                stopProgressAnimation();
                root.querySelectorAll('video').forEach(video => video.pause());
                root.removeAttribute('data-autoplay-progress');
                root.removeAttribute('aria-busy');
            }
        };
        root._carouselController = api;
        onPauseChange?.(pauseReasons());
        return api;
    }

    function createCarouselSlide(content, index, count) {
        const slide = document.createElement('div');
        slide.className = 'cognify-carousel-slide';
        slide.setAttribute('role', 'group');
        slide.setAttribute('aria-roledescription', 'slide');
        slide.setAttribute('aria-label', `${index + 1} of ${count}`);
        slide.append(content);
        return slide;
    }

    function createCarouselView({
        root,
        slides,
        loop = slides.length > 1,
        pauseWhenOffscreen = true,
        ignoreGesture,
        onDragChange,
        ariaLabel,
        onRender,
        onSettle,
        shouldHoldAutoplay,
        onPauseChange,
        previousLabel = 'Previous slide',
        nextLabel = 'Next slide',
        indicatorLabel = (index, count) => `Go to slide ${index + 1} of ${count}`
    }) {
        if (!root) return null;
        const count = slides.length;
        root.classList.add('cognify-carousel');
        root.setAttribute('role', 'region');
        root.setAttribute('aria-roledescription', 'carousel');

        let track = root.querySelector('.cognify-carousel-track');
        let stage = track?.closest('.cognify-carousel-stage') || root.querySelector(':scope > .cognify-carousel-stage');
        if (!stage) {
            stage = document.createElement('div');
            stage.className = 'cognify-carousel-stage';
            if (track) {
                track.parentNode.insertBefore(stage, track);
                stage.append(track);
            } else {
                track = document.createElement('div');
                track.className = 'cognify-carousel-track';
                track.id = `carousel-track-${++stackUid}`;
                stage.append(track);
                root.prepend(stage);
            }
        } else if (!track) {
            track = document.createElement('div');
            track.className = 'cognify-carousel-track';
            track.id = `carousel-track-${++stackUid}`;
            stage.append(track);
        }
        track.classList.add('cognify-carousel-track');
        if (!track.id) track.id = `carousel-track-${++stackUid}`;

        let controls = root.querySelector(':scope > .cognify-carousel-controls');
        if (count < 2) {
            root._carouselController?.destroy();
            if (controls) controls.hidden = true;
            root.removeAttribute('tabindex');
            track.replaceChildren(...(count ? [createCarouselSlide(slides[0], 0, 1)] : []));
            return { root, track, stage, motion: null, controls };
        }

        if (!controls) {
            controls = document.createElement('div');
            controls.className = 'cognify-carousel-controls';
            const previousBtn = document.createElement('button');
            previousBtn.type = 'button';
            previousBtn.className = 'cognify-carousel-nav cognify-carousel-nav--prev';
            previousBtn.setAttribute('aria-label', previousLabel);
            previousBtn.setAttribute('aria-controls', track.id);
            previousBtn.innerHTML = CAROUSEL_NAV_PREV_HTML;
            const dotsWrap = document.createElement('div');
            dotsWrap.className = 'cognify-carousel-dots';
            const nextBtn = document.createElement('button');
            nextBtn.type = 'button';
            nextBtn.className = 'cognify-carousel-nav cognify-carousel-nav--next';
            nextBtn.setAttribute('aria-label', nextLabel);
            nextBtn.setAttribute('aria-controls', track.id);
            nextBtn.innerHTML = CAROUSEL_NAV_NEXT_HTML;
            controls.append(previousBtn, dotsWrap, nextBtn);
            if (stage.parentElement === root) stage.after(controls);
            else root.append(controls);
        }
        controls.hidden = false;
        const previous = controls.querySelector('.cognify-carousel-nav--prev');
        const next = controls.querySelector('.cognify-carousel-nav--next');
        const dots = controls.querySelector('.cognify-carousel-dots');
        if (dots) {
            dots.replaceChildren();
            slides.forEach((_, index) => {
                const dot = document.createElement('button');
                dot.type = 'button';
                dot.className = 'cognify-carousel-dot';
                dot.setAttribute('aria-label', indicatorLabel(index, count));
                if (track.id) dot.setAttribute('aria-controls', track.id);
                dots.appendChild(dot);
            });
        }

        root.tabIndex = 0;
        const motion = createSlideStrip(track, slides.map((slide, index) => createCarouselSlide(slide, index, count)), {
            loop
        });
        track.querySelectorAll('a, img').forEach(element => {
            element.draggable = false;
        });
        createCarouselController({
            root,
            count,
            previous,
            next,
            indicators: dots ? Array.from(dots.querySelectorAll('.cognify-carousel-dot')) : [],
            gestureTarget: track,
            manualWrap: loop,
            pauseWhenOffscreen,
            ignoreGesture,
            onDragChange: dragging => {
                track.classList.toggle('is-dragging', dragging);
                onDragChange?.(dragging);
            },
            onPointerDelta: (dx, animate) => {
                if (animate) motion.setOffset(true);
                else motion.dragBy(dx);
            },
            transitionTarget: motion.strip,
            onResize: () => motion.setOffset(false),
            ariaLabel,
            shouldHoldAutoplay,
            onPauseChange,
            render(index, direction, animate) {
                onRender?.(index, direction, animate);
                return motion.render(index, direction, animate);
            },
            settle(index) {
                motion.settle(index, (card, active) => onSettle?.(index, card, active));
            }
        });
        return { root, track, stage, motion, controls };
    }

    function createScreensCarousel() {
        var carousel = document.querySelector('.cognify-screens-carousel');
        if (!carousel) return;
        var slides = SCREENS.map(function (screen, index) {
            var template = document.createElement('template');
            template.innerHTML = buildScreenSlideMarkup(index).trim();
            var fragment = document.createDocumentFragment();
            fragment.append(template.content);
            return fragment;
        });
        createCarouselView({
            root: carousel,
            slides: slides,
            loop: true,
            ariaLabel: function (index, count) { return 'App screens, slide ' + (index + 1) + ' of ' + count; },
            indicatorLabel: function (index) { return 'Show ' + SCREENS[index].title + ' screen'; }
        });
        var track = document.getElementById('cognify-screens-track');
        track.addEventListener('click', function (event) {
            var trigger = event.target.closest('.cognify-screen-shot');
            if (trigger && openScreenLightbox) openScreenLightbox(trigger);
        });
        onLightboxToggle = function () {
            var lightbox = document.getElementById('cognify-lightbox');
            carousel._carouselController?.setPaused(Boolean(lightbox && !lightbox.hidden));
        };
        bindScreenShotSync(function (theme) {
            var section = document.querySelector('.cognify-screens-section');
            if (section) section.setAttribute('data-screens-theme', theme);
        });
        syncScreenShotSources(pageTheme());
    }

    function initLightbox() {
        var root = document.getElementById('cognify-lightbox');
        var backdrop = document.getElementById('cognify-lightbox-backdrop');
        var dialog = document.getElementById('cognify-lightbox-dialog');
        var closeBtn = document.getElementById('cognify-lightbox-close');
        var prevBtn = document.getElementById('cognify-lightbox-prev');
        var nextBtn = document.getElementById('cognify-lightbox-next');
        var image = document.getElementById('cognify-lightbox-image');
        var imageAlt = document.getElementById('cognify-lightbox-image-alt');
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
            var light = pageTheme() === 'light';
            image.src = light ? SCREENS[lightboxOpenIndex].srcDark : payload.src;
            imageAlt.src = light ? payload.src : (SCREENS[lightboxOpenIndex].srcLight || payload.src);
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
            if (onLightboxToggle) onLightboxToggle();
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
            if (onLightboxToggle) onLightboxToggle();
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