/* ※ 분류구분(중분류 생략 가능) ※ */
/* #################################################################################
	대
################################################################################# */
/* ---------------------------------------------------------------------------------
	중
--------------------------------------------------------------------------------- */
/* 소 */
// 기타

/* #################################################################################
	공통 아코디언 - PortfolioAccordion
################################################################################# */
window.PortfolioAccordion = (() => {
	'use strict';
	const preference = matchMedia('(prefers-reduced-motion: reduce)');
	const mounted = new WeakSet();
	function mount(root = document, { duration = 650, easing = 'cubic-bezier(0.22, 1, 0.36, 1)' } = {}) {
		const controller = new AbortController();
		const { signal } = controller;
		const cleanup = [];
		const controllers = [];
		root.querySelectorAll('details[data-accordion]').forEach((item) => {
			const summary = item.querySelector(':scope > summary');
			if (!summary || mounted.has(item)) return;
			mounted.add(item);
			let expanded = item.open;
			let animation = null;
			item.classList.add('has_motion');
			item.classList.toggle('is_expanded', expanded);
			function settle() {
				const previous = animation;
				animation = null;
				previous?.cancel();
				item.open = expanded;
				item.classList.remove('is_animating');
				item.classList.toggle('is_expanded', expanded);
			}
			summary.addEventListener('click', (event) => {
				if (event.defaultPrevented) return;
				event.preventDefault();
				expanded = !expanded;
				const start = item.getBoundingClientRect().height;
				animation?.cancel();
				animation = null;
				item.classList.toggle('is_expanded', expanded);
				if (preference.matches || typeof item.animate !== 'function') {
					settle();
					return;
				}
				// 접히는 동안에도 본문을 유지하고, 실제 렌더링된 높이에서 전환한다.
				item.open = true;
				const style = getComputedStyle(item);
				const end = expanded
					? item.getBoundingClientRect().height
					: summary.getBoundingClientRect().height + parseFloat(style.borderTopWidth) + parseFloat(style.borderBottomWidth);
				item.classList.add('is_animating');
				const current = item.animate([{ height: `${start}px` }, { height: `${end}px` }], {
					duration, easing,
				});
				animation = current;
				current.onfinish = () => {
					if (animation === current) settle();
				};
			}, { signal });
			item.addEventListener('toggle', () => {
				if (animation) return;
				expanded = item.open;
				item.classList.toggle('is_expanded', expanded);
			}, { signal });
			controllers.push(() => { if (animation) settle(); });
			cleanup.push(() => {
				mounted.delete(item);
				item.classList.remove('has_motion', 'is_expanded', 'is_animating');
			});
		});
		if (!controllers.length) return () => {};
		const settleAll = () => controllers.forEach((settle) => settle());
		preference.addEventListener('change', settleAll, { signal });
		window.addEventListener('resize', settleAll, { passive: true, signal });
		document.addEventListener('visibilitychange', () => {
			if (document.hidden) settleAll();
		}, { signal });
		return () => {
			if (signal.aborted) return;
			controller.abort();
			settleAll();
			cleanup.forEach(remove => remove());
		};
	}
	return { mount };
})();
window.PortfolioAccordion.mount();

// About me 진입 시 한 번만 재생. 줄별 시차는 ui_common.scss의 .about_intro에서 관리한다.
const aboutIntro = document.querySelector('.about_intro');
if (aboutIntro && 'IntersectionObserver' in window) {
	aboutIntro.classList.add('is_waiting');
	const introObserver = new IntersectionObserver(([entry], observer) => {
		if (!entry.isIntersecting) return;
		aboutIntro.classList.replace('is_waiting', 'is_playing');
		observer.disconnect();
	}, { rootMargin: '0px 0px -12% 0px' });
	introObserver.observe(aboutIntro);
}

/* #################################################################################
	01. 오버레이 스크롤바 - createOverlayScrollbars
################################################################################# */
/* Dependency-free overlay scrollbar behavior. Styling belongs to the caller. */
(() => {
	'use strict';
	window.createOverlayScrollbars = (options = {}) => {
		const defaults = { visibility: 'auto', autoHideDelay: 1000, minThumbSize: 32, edgeOffset: 6, trackSize: 10, axes: ['y', 'x'], onSeek: null };
		function normalize(value) {
			const config = { ...defaults, ...value };
			if (!['auto', 'scroll', 'hover', 'always', 'hidden'].includes(config.visibility)) throw new TypeError('Invalid visibility');
			for (const key of ['autoHideDelay', 'minThumbSize', 'edgeOffset', 'trackSize'])
				if (!Number.isFinite(config[key]) || config[key] < 0) throw new TypeError('Invalid ' + key);
			if (!Array.isArray(config.axes) || config.axes.some((axis) => !['x', 'y'].includes(axis))) throw new TypeError('Invalid axes');
			if (config.onSeek !== null && typeof config.onSeek !== 'function') throw new TypeError('Invalid onSeek');
			config.axes = [...config.axes];
			return config;
		}
		let config = normalize(options),
			destroyed = false;
		const root = document.scrollingElement,
			entries = new Map(),
			cleanups = [];
		function listen(target, type, handler, options) {
			target.addEventListener(type, handler, options);
			cleanups.push(() => target.removeEventListener(type, handler, options));
		}
		function dispose(entry) {
			entry.disposed = true;
			clearTimeout(entry.timer);
			entry.cleanup?.();
			entry.rail.remove();
		}

		let frame = 0,
			scanNeeded = true;
		function schedule(scan = false) {
			if (destroyed) return;
			scanNeeded ||= scan;
			if (!frame) frame = requestAnimationFrame(update);
		}
		function hide(entry) {
			if (!entry.dragging && config.visibility !== 'always') entry.rail.style.opacity = '0';
		}
		function show(entry, reason = 'scroll') {
			if (destroyed || entry.disposed) return;
			clearTimeout(entry.timer);
			if (config.visibility === 'hidden') {
				hide(entry);
				return;
			}
			if (config.visibility === 'hover' && !entry.hovering && !entry.dragging) return;
			if (config.visibility === 'scroll' && reason === 'hover' && !entry.dragging) return;
			entry.rail.style.opacity = '1';
			if (config.visibility === 'always' || entry.hovering || entry.dragging) return;
			entry.timer = setTimeout(() => hide(entry), config.autoHideDelay);
		}
		function create(target, axis) {
			const rail = document.createElement('div'),
				thumb = document.createElement('div');
			rail.className = `overlay_scrollbar overlay_scrollbar_${axis}`;
			rail.setAttribute('aria-hidden', 'true');
			thumb.className = 'overlay_scrollbar_thumb';
			rail.appendChild(thumb);
			const host = target.closest?.('dialog') || document.body;
			host.appendChild(rail);
			const entry = { target, axis, rail, thumb, dragging: false, hovering: false, timer: 0, range: 0, travel: 0 };
			function seek(value) {
				const position = Math.max(0, Math.min(entry.range, value));
				if (config.onSeek?.({ target, axis, position }) !== true) {
					if (axis === 'y') target.scrollTop = position;
					else target.scrollLeft = position;
				}
				show(entry);
				schedule();
			}
			rail.addEventListener('pointerdown', (event) => {
				if (event.button !== 0) return;
				event.preventDefault();
				event.stopPropagation();
				const coordinate = axis === 'y' ? 'clientY' : 'clientX';
				if (event.target !== thumb) {
					const rect = rail.getBoundingClientRect(),
						origin = axis === 'y' ? rect.top : rect.left;
					seek(((event[coordinate] - origin - entry.thumbSize * 0.5) / Math.max(1, entry.travel)) * entry.range);
				}
				entry.dragging = true;
				entry.start = event[coordinate];
				entry.position = axis === 'y' ? target.scrollTop : target.scrollLeft;
				rail.setPointerCapture(event.pointerId);
				show(entry);
			});
			rail.addEventListener('pointermove', (event) => {
				if (!entry.dragging) return;
				const coordinate = axis === 'y' ? 'clientY' : 'clientX';
				seek(entry.position + ((event[coordinate] - entry.start) / Math.max(1, entry.travel)) * entry.range);
			});
			function release() {
				entry.dragging = false;
				show(entry);
			}
			rail.addEventListener('pointerup', release);
			rail.addEventListener('pointercancel', release);
			rail.addEventListener('lostpointercapture', release);
			const enter = () => {
				entry.hovering = true;
				show(entry, 'hover');
			};
			const leave = () => {
				entry.hovering = false;
				if (config.visibility === 'hover') hide(entry);
				else show(entry);
			};
			rail.addEventListener('pointerenter', enter);
			rail.addEventListener('pointerleave', leave);
			const areaEnter = () => {
				if (config.visibility === 'hover') enter();
			};
			const areaLeave = () => {
				if (config.visibility === 'hover') leave();
			};
			target.addEventListener('pointerenter', areaEnter);
			target.addEventListener('pointerleave', areaLeave);
			entry.cleanup = () => {
				target.removeEventListener('pointerenter', areaEnter);
				target.removeEventListener('pointerleave', areaLeave);
			};
			return entry;
		}
		function scan() {
			const targets = new Set([root, ...document.querySelectorAll('dialog')]);
			document.querySelectorAll('body *').forEach((el) => {
				if (el.closest('.overlay_scrollbar, .tab_track')) return;
				const style = getComputedStyle(el);
				if (/auto|scroll/.test(style.overflowY + ' ' + style.overflowX)) targets.add(el);
			});
			for (const [target, list] of entries)
				if (!target.isConnected || !targets.has(target)) {
					list.forEach(dispose);
					resize.unobserve(target);
					entries.delete(target);
				}
			for (const target of targets)
				if (!entries.has(target)) {
					entries.set(
						target,
						config.axes.map((axis) => create(target, axis)),
					);
					resize.observe(target);
				}
		}
		function update() {
			frame = 0;
			if (scanNeeded) {
				scanNeeded = false;
				scan();
			}
			const modal = document.querySelector('dialog[open]');
			for (const [target, list] of entries) {
				const isRoot = target === root,
					style = getComputedStyle(target);
				const rect = isRoot
					? { top: 0, left: 0, right: innerWidth, bottom: innerHeight, width: innerWidth, height: innerHeight }
					: target.getBoundingClientRect();
				for (const entry of list) {
					const vertical = entry.axis === 'y',
						viewport = isRoot ? (vertical ? innerHeight : innerWidth) : vertical ? target.clientHeight : target.clientWidth;
					const total = vertical ? target.scrollHeight : target.scrollWidth;
					const overflow = vertical ? style.overflowY : style.overflowX;
					const blocked = (isRoot && modal) || (!isRoot && !target.getClientRects().length) || overflow === 'hidden' || overflow === 'clip';
					const length = Math.max(0, viewport - config.edgeOffset * 2);
					const visible =
						config.visibility !== 'hidden' && !blocked && total > viewport + 1 && length > 0 && rect.bottom > 0 && rect.top < innerHeight;
					entry.rail.style.display = visible ? 'block' : 'none';
					if (!visible) continue;
					if (config.visibility === 'always') entry.rail.style.opacity = '1';
					if (config.visibility === 'hidden') entry.rail.style.opacity = '0';
					entry.range = total - viewport;
					entry.thumbSize = Math.min(length, Math.max(config.minThumbSize, (length * viewport) / total));
					entry.travel = length - entry.thumbSize;
					const position = vertical ? target.scrollTop : target.scrollLeft;
					Object.assign(
						entry.rail.style,
						vertical
							? {
									top: `${rect.top + config.edgeOffset}px`,
									left: `${rect.right - config.trackSize - 1}px`,
									height: `${length}px`,
									width: `${config.trackSize}px`,
								}
							: {
									top: `${rect.bottom - config.trackSize - 1}px`,
									left: `${rect.left + config.edgeOffset}px`,
									width: `${length}px`,
									height: `${config.trackSize}px`,
								},
					);
					Object.assign(
						entry.thumb.style,
						vertical
							? { height: `${entry.thumbSize}px`, transform: `translateY(${Math.max(0, Math.min(1, position / entry.range)) * entry.travel}px)` }
							: { width: `${entry.thumbSize}px`, transform: `translateX(${Math.max(0, Math.min(1, position / entry.range)) * entry.travel}px)` },
					);
				}
			}
		}
		listen(
			document,
			'scroll',
			(event) => {
				const target = event.target === document ? root : event.target;
				entries.get(target)?.forEach((entry) => show(entry));
				schedule();
			},
			{ capture: true, passive: true },
		);
		listen(window, 'resize', () => schedule(true));
		const resize = new ResizeObserver(() => schedule(true));
		resize.observe(document.body);
		document.querySelectorAll('dialog > div').forEach((el) => resize.observe(el));
		const mutations = new MutationObserver((records) => {
			if (
				records.some((r) =>
					r.type === 'attributes'
						? r.target === root || r.target.tagName === 'DIALOG'
						: [...r.addedNodes, ...r.removedNodes].some((n) => n.nodeType === 1 && !n.classList.contains('overlay_scrollbar')),
				)
			)
				schedule(true);
		});
		mutations.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['open', 'class'] });
		const rootMutations = new MutationObserver(() => schedule());
		rootMutations.observe(root, { attributes: true, attributeFilter: ['class'] });
		listen(document, 'close', () => schedule(true), true);
		schedule(true);
		return {
			refresh() {
				schedule(true);
			},
			setOptions(next) {
				if (destroyed) return;
				const updated = normalize({ ...config, ...next });
				const axesChanged = updated.axes.join() !== config.axes.join();
				const visibilityChanged = updated.visibility !== config.visibility;
				config = updated;
				if (visibilityChanged) for (const list of entries.values()) for (const entry of list) entry.hovering = false;
				if (axesChanged) {
					for (const [target, list] of entries) {
						list.forEach(dispose);
						resize.unobserve(target);
					}
					entries.clear();
				}
				for (const list of entries.values())
					for (const entry of list) {
						clearTimeout(entry.timer);
						entry.rail.style.opacity = '0';
						if (config.visibility === 'always' || entry.hovering) show(entry, 'hover');
					}
				schedule(true);
			},
			getOptions() {
				return { ...config, axes: [...config.axes] };
			},
			destroy() {
				if (destroyed) return;
				destroyed = true;
				cancelAnimationFrame(frame);
				resize.disconnect();
				mutations.disconnect();
				rootMutations.disconnect();
				cleanups.forEach((cleanup) => cleanup());
				for (const list of entries.values()) list.forEach(dispose);
				entries.clear();
			},
		};
	};
})();

/* #################################################################################
	02. 인트로 - 타이밍 / 로고 / 종료
################################################################################# */
(() => {
	'use strict';
	// 시간 설정 — 모두 ms 단위입니다. 1000ms = 1초. 이 네 값만 수정하면 됩니다.
	const INTRO_TIMING = {
		wipeStartMs: 700, // 로고 재생 시작 후 와이퍼 시작 시점 (v11 채움 완료: 1240ms) (권장: 840)
		wipeDurationMs: 1020, // 와이퍼가 화면을 걷어내는 데 걸리는 시간
		videoDelayMs: 0, // 와이퍼 완료 후 메인 영상 재생까지 기다리는 시간
		videoStartMs: 0, // 메인 영상의 재생 시작 위치 (예: 2000 → 영상의 2초부터)
	};
	window.portfolioIntroTiming = INTRO_TIMING;

	const root = document.documentElement;
	const splash = document.getElementById('intro-splash');
	if (!splash || !root.classList.contains('intro_pending')) return;
	const logo = new Image(673, 140);
	logo.className = 'intro_logo';
	logo.alt = 'seo.jinseok';
	const { source, ready } = window.introImage;
	delete window.introImage;
	let logoURL;

	const wipeStartMs = Math.max(0, Number(INTRO_TIMING.wipeStartMs) || 0);
	const wipeDurationMs = Math.max(0, Number(INTRO_TIMING.wipeDurationMs) || 0);
	splash.style.setProperty('--intro-wipe-duration', `${wipeDurationMs}ms`);
	const preference = matchMedia('(prefers-reduced-motion: reduce)');
	const background = [...document.body.children].filter((element) => element !== splash && element.id !== 'cursor' && element.tagName !== 'SCRIPT');
	const previousInert = background.map((element) => element.inert);
	let complete = false,
		leaving = false,
		logoTimer,
		transitionTimer;
	background.forEach((element) => {
		element.inert = true;
	});
	// Longer user timings must not be cut short by the initial page-load watchdog.
	clearTimeout(window.introWatchdog);
	window.introWatchdog = setTimeout(finish, wipeStartMs + wipeDurationMs + 8000);

	function finish() {
		if (complete) return;
		complete = true;
		clearTimeout(window.introWatchdog);
		clearTimeout(logoTimer);
		clearTimeout(transitionTimer);
		preference.removeEventListener('change', onPreferenceChange);
		window.removeEventListener('resize', matchWipeAngle);
		background.forEach((element, index) => {
			element.inert = previousInert[index];
		});
		root.classList.remove('intro_pending');
		splash.remove();
		if (logoURL) URL.revokeObjectURL(logoURL);
		window.dispatchEvent(new Event('portfolio:intro-complete'));
	}
	window.finishPortfolioIntro = finish;
	function onPreferenceChange(event) {
		if (event.matches) finish();
	}
	preference.addEventListener('change', onPreferenceChange);
	if (preference.matches) {
		finish();
		return;
	}

	// The SVG fill edge moves one pixel right for every pixel down (45 degrees).
	// Use the measured screen height so the full-screen wipe keeps that angle.
	function matchWipeAngle() {
		splash.style.setProperty('--intro-slant', `${splash.clientHeight}px`);
	}
	matchWipeAngle();
	window.addEventListener('resize', matchWipeAngle);
	function leave() {
		if (complete || leaving) return;
		leaving = true;
		splash.addEventListener('transitionend', (event) => {
			if (event.target === splash && event.propertyName === 'clip-path') finish();
		});
		splash.classList.add('is_leaving');
		if (wipeDurationMs === 0) {
			finish();
			return;
		}
		// Keep the fallback after the CSS transition, so video never starts mid-wipe.
		transitionTimer = setTimeout(finish, wipeDurationMs + 100);
	}
	function startLogo() {
		if (complete) return;
		splash.classList.add('is_ready');
		logoTimer = setTimeout(leave, wipeStartMs);
	}
	// A new image URL gives cached SVG animations a fresh timeline on reload.
	logo.addEventListener('load', startLogo, { once: true });
	logo.addEventListener('error', leave, { once: true });
	splash.append(logo);
	ready.then(blob => {
		if (complete) return;
		if (blob) logoURL = URL.createObjectURL(blob);
		logo.src = logoURL || source;
	});
})();

/* #################################################################################
	03. 스크롤 모션 - createScrollInteractions
################################################################################# */
/* Scroll-driven motion only. Pointer controls, card tilt and cursor stay in app.js. */
(() => {
	'use strict';
	window.createScrollInteractions = ({ isPaused }) => {
		const { gsap, ScrollTrigger } = window;
		// Content stays readable if either local library fails to load.
		if (!gsap || !ScrollTrigger) {
			document.querySelectorAll('.lab_item').forEach((item) => item.classList.add('is_revealed'));
			return { sync() {}, refresh() {}, finishLab() {}, destroy() {} };
		}
		gsap.registerPlugin(ScrollTrigger);

		// Adjust scroll motion here; CSS only owns the static layout.
		const settings = {
			reveal: { distance: 45, opacityDuration: 0.9, moveDuration: 1.1, ease: 'power3.out', visibleRatio: 0.13 },
			posterTravel: 0.14,
			backgroundTravel: 0.5,
			footerTravel: 140,
			headerBoundary: 130,
		};
		const reveals = [...document.querySelectorAll('.reveal')];
		const labItems = [...document.querySelectorAll('.lab_item')];
		const labMotions = new Map();
		const story = document.querySelector('#story');
		const footer = document.querySelector('.site_footer');
		const header = document.querySelector('.site_header');
		let context = null,
			lenis = null,
			paused,
			refreshFrame = 0;

		function createReveals() {
			reveals.forEach((element) => {
				if (element.classList.contains('visible')) return;
				const motion = settings.reveal;
				gsap.timeline({
					onStart: () => element.classList.add('visible'),
					scrollTrigger: {
						trigger: element,
						// Same 13% entry threshold, measured before the reveal's translation.
						start: () => `top+=${element.offsetHeight * motion.visibleRatio} bottom`,
						once: true,
					},
				})
					.fromTo(element, { opacity: 0 }, { opacity: 1, duration: motion.opacityDuration, ease: motion.ease }, 0)
					.fromTo(element, { y: motion.distance }, { y: 0, duration: motion.moveDuration, ease: motion.ease }, 0);
			});
		}

		function createLabReveals() {
			labMotions.clear();
			labItems.forEach((item) => {
				if (item.classList.contains('is_revealed')) return;
				const button = item.querySelector('.lab_link');
				const title = item.querySelector('.lab_title');
				const timeline = gsap.timeline({
					onStart: () => item.classList.add('is_revealed'),
					scrollTrigger: { trigger: item, start: 'top 70%', once: true },
				});
				timeline
					.set(item.querySelector('.lab_surface'), { visibility: 'visible' }, 0)
					.fromTo(button, { '--lab-wipe': '-100%' }, { '--lab-wipe': '100%', duration: 1.05, ease: 'power3.inOut' }, 0)
					.fromTo(title, { opacity: 0 }, { opacity: 1, duration: 0.12 }, 0.35)
					.fromTo(item.querySelectorAll('.lab_outline path'), { attr: { 'stroke-dasharray': '0 0.5 0 0.5' } }, { attr: { 'stroke-dasharray': '0.5 0 0.5 0' }, duration: 0.72, ease: 'power2.inOut' }, 0.35)
					.fromTo(item.querySelector('.lab_fill'), { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 0.62, ease: 'power3.inOut' }, 0.9)
					.fromTo(item.querySelector('.lab_description'), { opacity: 0, x: -28 }, { opacity: 1, x: 0, duration: 0.62, ease: 'power3.inOut' }, 0.9);
				labMotions.set(item, timeline);
			});
		}

		function createProjectParallax() {
			document.querySelectorAll('.project_item').forEach((item) => {
				const media = item.querySelector('.project_media');
				if (!media) return;
				const mediaHeight = () => (item.querySelector('.project_media_placeholder') || media).offsetHeight;
				// Animate an inherited variable on the stable card, independently of hover
				// transforms. Media moved into a popup no longer inherits this displacement.
				gsap.fromTo(
					item,
					{ '--poster-y': () => `${-mediaHeight() * settings.posterTravel}px` },
					{
						'--poster-y': () => `${mediaHeight() * settings.posterTravel}px`,
						ease: 'none',
						scrollTrigger: {
							trigger: item,
							start: 'top bottom',
							end: () => `top+=${mediaHeight()} top`,
							scrub: true,
							invalidateOnRefresh: true,
						},
					},
				);
			});
		}

		function createBackground() {
			gsap.fromTo(
				'.ambient',
				{ y: 0 },
				{
					y: () => Math.max(0, story.offsetHeight - innerHeight),
					ease: 'none',
					scrollTrigger: { trigger: story, start: 'top top', end: 'bottom bottom', scrub: true, invalidateOnRefresh: true },
				},
			);
			gsap.fromTo(
				'.ambient_surface',
				{ '--ambient-entry-y': () => `${-innerHeight * settings.backgroundTravel}px` },
				{
					'--ambient-entry-y': '0px',
					ease: 'none',
					scrollTrigger: { trigger: story, start: 'top bottom', end: 'top top', scrub: true, invalidateOnRefresh: true },
				},
			);
			gsap.fromTo(
				'.ambient_surface',
				{ '--ambient-exit-y': '0px' },
				{
					'--ambient-exit-y': () => `${innerHeight * settings.backgroundTravel}px`,
					ease: 'none',
					scrollTrigger: { trigger: story, start: 'bottom bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true },
				},
			);
		}

		function createFooter() {
			gsap.fromTo(
				'.footer_inner',
				{ y: settings.footerTravel },
				{
					y: 0,
					ease: 'none',
					scrollTrigger: {
						trigger: '#main',
						start: 'bottom bottom',
						end: () => `+=${footer.offsetHeight}`,
						scrub: true,
						invalidateOnRefresh: true,
					},
				},
			);
		}

		// Header visibility is functional, so it also follows scroll while motion is paused.
		const updateHeader = (trigger) => header.classList.toggle('over_footer', trigger.scroll() > trigger.start);
		const headerTrigger = ScrollTrigger.create({
			trigger: '#main',
			start: `bottom ${settings.headerBoundary}px`,
			end: () => ScrollTrigger.maxScroll(window) + 1,
			onUpdate: updateHeader,
			onRefresh: updateHeader,
		});

		function refresh() {
			cancelAnimationFrame(refreshFrame);
			refreshFrame = requestAnimationFrame(() => {
				refreshFrame = 0;
				// A popup temporarily reparents card media; measure again after it closes.
				if (!document.querySelector('dialog[open]')) ScrollTrigger.refresh();
			});
		}
		function sync(nextLenis) {
			if (lenis !== nextLenis) {
				lenis?.off('scroll', ScrollTrigger.update);
				lenis = nextLenis;
				// Lenis retains its own RAF; avoid a second animation loop.
				lenis?.on('scroll', ScrollTrigger.update);
			}
			const nextPaused = isPaused();
			if (paused === nextPaused) return;
			paused = nextPaused;
			context?.revert();
			context = null;
			if (paused) {
				// Resuming must not hide or replay text that was already made readable.
				reveals.forEach((element) => element.classList.add('visible'));
				labItems.forEach((item) => item.classList.add('is_revealed'));
			} else {
				context = gsap.context(() => {
					createReveals();
					createLabReveals();
					createProjectParallax();
					createBackground();
					createFooter();
				});
			}
			refresh();
		}
		const resizeObserver = new ResizeObserver(refresh);
		[story, footer].forEach((element) => resizeObserver.observe(element));
		window.addEventListener('load', refresh);
		window.addEventListener('portfolio:intro-complete', refresh);
		const dialogs = [...document.querySelectorAll('dialog')];
		dialogs.forEach((dialog) => dialog.addEventListener('close', refresh));
		document.fonts.ready.then(refresh);
		return {
			sync,
			refresh,
			finishLab(item) {
				const timeline = labMotions.get(item);
				timeline?.progress(1);
				timeline?.scrollTrigger?.kill();
			},
			destroy() {
				cancelAnimationFrame(refreshFrame);
				resizeObserver.disconnect();
				window.removeEventListener('load', refresh);
				window.removeEventListener('portfolio:intro-complete', refresh);
				dialogs.forEach((dialog) => dialog.removeEventListener('close', refresh));
				lenis?.off('scroll', ScrollTrigger.update);
				context?.revert();
				headerTrigger.kill();
				header.classList.remove('over_footer');
			},
		};
	};
})();

/* #################################################################################
	04. 프로젝트 팝업 - createProjectPopup
################################################################################# */
/* Move the actual card media into the modal so a playing video keeps its timeline. */
(() => {
	'use strict';
	window.createProjectPopup = (dialog, content, reducedMotion) => {
		let shared = null,
			closing = false,
			generation = 0;
		const OPEN_MS = 880,
			CLOSE_MS = 620;
		const EXPAND_EASE = 'cubic-bezier(.16,1,.3,1)';
		const TITLE_EASE = 'cubic-bezier(.22,1,.36,1)';
		const RETURN_EASE = 'cubic-bezier(.4,0,.2,1)';
		function typography(element) {
			const style = getComputedStyle(element);
			return Object.fromEntries(
				[
					'fontFamily',
					'fontSize',
					'fontWeight',
					'lineHeight',
					'letterSpacing',
					'wordSpacing',
					'fontStyle',
					'fontStretch',
					'fontKerning',
					'textTransform',
				].map((key) => [key, style[key]]),
			);
		}
		const rectStyle = (r) => ({
			left: `${Math.round(r.left)}px`,
			top: `${Math.round(r.top)}px`,
			width: `${Math.round(r.left + r.width) - Math.round(r.left)}px`,
			height: `${Math.round(r.top + r.height) - Math.round(r.top)}px`,
		});
		function createFloatingTitle(source, style, rect) {
			const title = document.createElement('div');
			title.className = 'popup_shared_title';
			title.textContent = source.textContent;
			Object.assign(title.style, style, {
				position: 'fixed',
				margin: '0',
				zIndex: '6',
				color: 'var(--color-text-primary)',
				...rectStyle(rect),
			});
			return title;
		}
		function beginReturn() {
			dialog.classList.remove('is_expanded', 'is_presented');
			dialog.classList.add('is_morphing');
			document.body.classList.add('detail_closing');
		}
		function fitExpandedMedia(state) {
			Object.assign(state.media.style, { width: '100%', height: '100%' });
		}
		// Interpolate the poster crop together with its outer frame, including card parallax.
		function morphPoster(state, card, detail, returning = false) {
			const { image, media, item } = state;
			if (image === media || reducedMotion()) return;
			const offset = getComputedStyle(item).getPropertyValue('--poster-y').trim() || '0px';
			const cardFrame = {
				width: card.width + 'px', height: card.height * state.cardImageRatio + 'px',
				objectPosition: state.cardImagePosition,
				transform: 'translateY(' + offset + ')',
				scale: returning ? '1' : state.startScale,
			};
			const detailFrame = {
				width: Math.min(detail.width, detail.height * 16 / 9) + 'px',
				height: detail.height + 'px', transform: 'none', scale: '1', objectPosition: '50% 50%',
			};
			const frames = returning ? [detailFrame, cardFrame] : [cardFrame, detailFrame];
			if (returning && state.posterMotion) {
				const current = getComputedStyle(image);
				frames[0] = { width: current.width, height: current.height, transform: current.transform, scale: current.scale };
			}
			state.posterMotion?.cancel();
			if (returning && detail.bottom <= 0) frames[0] = cardFrame;
			state.posterMotion = image.animate(frames, {
				duration: returning ? CLOSE_MS : OPEN_MS,
				easing: returning ? RETURN_EASE : EXPAND_EASE, fill: 'both',
			});
		}
		function resume(state) {
			const { video } = state;
			if (!state.playing || document.hidden || reducedMotion()) return;
			video.muted = true;
			video.playsInline = true;
			if (!video.getAttribute('src') && video.dataset.src) video.src = video.dataset.src;
			video.play().then(() => {
				if (shared === state && !video.paused) state.media.classList.add('is_playing');
			}).catch(() => {
				if (shared === state && video.paused) state.media.classList.remove('is_playing');
			});
		}
		function addVideoBackdrop(state) {
			const video = state.video;
			if (!video || !state.playing) return;
			const canvas = document.createElement('canvas');
			const context = canvas.getContext('2d', { alpha: false });
			if (!context) return;
			canvas.className = 'project_video_backdrop';
			canvas.setAttribute('aria-hidden', 'true');
			state.media.prepend(canvas);
			let active = true,
				frame = 0;
			const videoFrames = typeof video.requestVideoFrameCallback === 'function';
			function draw() {
				if (!active || video.readyState < 2) return;
				const width = Math.min(480, video.videoWidth);
				const height = Math.max(1, Math.round((width * video.videoHeight) / video.videoWidth));
				if (canvas.width !== width || canvas.height !== height) {
					canvas.width = width;
					canvas.height = height;
				}
				// Copy the foreground's presented frames; no second decoder or playback clock.
				context.drawImage(video, 0, 0, width, height);
			}
			function tick() {
				frame = 0;
				if (!active) return;
				draw();
				if (videoFrames) frame = video.requestVideoFrameCallback(tick);
				else if (!video.paused && !video.ended) frame = requestAnimationFrame(tick);
			}
			function start() {
				draw();
				if (!frame) frame = videoFrames ? video.requestVideoFrameCallback(tick) : requestAnimationFrame(tick);
			}
			const redrawEvents = ['loadeddata', 'seeked', 'pause'];
			redrawEvents.forEach((event) => video.addEventListener(event, draw));
			video.addEventListener('playing', start);
			start();
			state.removeBackdrop = () => {
				active = false;
				if (videoFrames) video.cancelVideoFrameCallback(frame);
				else cancelAnimationFrame(frame);
				redrawEvents.forEach((event) => video.removeEventListener(event, draw));
				video.removeEventListener('playing', start);
				canvas.remove();
			};
		}
		function restore() {
			generation++;
			if (!shared) return;
			const state = shared;
			shared = null;
			state.posterMotion?.cancel();
			state.videoFade?.cancel();
			state.removeBackdrop?.();
			state.animation?.cancel();
			state.titleAnimation?.cancel();
			state.floatingTitle?.remove();
			if (state.returnView) {
				const view = state.returnView;
				view.placeholder.replaceWith(content);
				content.style.cssText = view.originalStyle;
				view.surfaceAnimation?.cancel();
				view.contentAnimation?.cancel();
				view.surface.remove();
				state.returnView = null;
			}
			state.title.style.visibility = state.titleVisibility;
			state.placeholder.replaceWith(state.media);
			state.media.style.cssText = state.originalStyle;
			state.image.style.scale = state.imageScale;
			state.media.classList.remove('shared_project_media', 'is_playing', 'return_to_card');
			delete state.media.dataset.shared;
			state.item.classList.remove('is_playing');
			state.video?.pause();
			state.button.dispatchEvent(new Event('portfolio:preview-return'));
			dialog.classList.remove('project_popup', 'is_expanded', 'is_morphing', 'is_returning');
			document.body.classList.remove('detail_closing');
			closing = false;
		}
		function prepare(button) {
			restore();
			const media = button.querySelector('.project_media');
			if (!media) return null;
			const item = button.closest('.project_item, .lab_item'),
				video = media.querySelector('video');
			const title = button.querySelector('.project_title'),
				titleRect = title.getBoundingClientRect();
			const titleVisibility = title.style.visibility;
			const titleStyle = typography(title);
			const start = media.getBoundingClientRect(),
				originalStyle = media.style.cssText;
			const image = media.querySelector('img') || media,
				imageScale = image.style.scale;
			const imageStyle = getComputedStyle(image);
			const visibleScale = imageStyle.scale;
			const cardImageRatio = parseFloat(imageStyle.height) / parseFloat(getComputedStyle(media).height) || 1;
			const cardImagePosition = imageStyle.objectPosition;
			const placeholder = document.createElement('span');
			placeholder.className = 'project_media_placeholder';
			placeholder.style.height = `${media.offsetHeight}px`;
			const playing = !!video && (item.classList.contains('is_playing') && !video.paused || !!video.dataset.src);
			media.dataset.shared = 'true';
			image.style.scale = visibleScale;
			if (video && !playing) video.pause();
			media.before(placeholder);
			shared = {
				button,
				item,
				media,
				placeholder,
				video,
				playing,
				start,
				originalStyle,
				image,
				imageScale,
				startScale: visibleScale,
				cardImageRatio,
				cardImagePosition,
				title,
				titleRect,
				titleVisibility,
				titleStyle,
				floatingTitle: null,
				titleAnimation: null,
				animation: null,
			};
			return shared;
		}
		async function expand(state) {
			if (!state || state !== shared) return;
			const token = ++generation,
				media = state.media;
			const slot = content.querySelector('.project_detail_media');
			dialog.classList.add('project_popup', 'is_morphing');
			if (!dialog.open) dialog.showModal();
			dialog.scrollTop = 0;
			const target = slot.getBoundingClientRect();
			const heading = content.querySelector('#detail-title');
			const titleTarget = heading.getBoundingClientRect(),
				headingStyle = typography(heading);
			const floating = createFloatingTitle(heading, state.titleStyle, state.titleRect);
			state.floatingTitle = floating;
			state.title.style.visibility = 'hidden';
			heading.style.visibility = 'hidden';
			dialog.appendChild(floating);
			media.classList.add('shared_project_media');
			media.style.setProperty('--detail-poster', slot.style.getPropertyValue('--detail-poster'));
			state.image.style.scale = '1';
			media.classList.toggle('is_playing', state.playing && !state.video.paused && state.video.readyState >= 2);
			Object.assign(media.style, { position: 'fixed', margin: '0', aspectRatio: 'auto', zIndex: '4', ...rectStyle(state.start) });
			dialog.appendChild(media);
			addVideoBackdrop(state);
			resume(state);
			if (!reducedMotion()) {
				state.titleAnimation = floating.animate(
					[
						{ ...rectStyle(state.titleRect), ...state.titleStyle },
						{ ...rectStyle(titleTarget), ...headingStyle },
					],
					{ duration: OPEN_MS - 40, delay: 40, easing: TITLE_EASE, fill: 'forwards' },
				);
				morphPoster(state, state.start, target);
				state.animation = media.animate([rectStyle(state.start), rectStyle(target)], { duration: OPEN_MS, easing: EXPAND_EASE, fill: 'forwards' });
				try {
					await Promise.all([state.animation.finished, state.titleAnimation?.finished]);
				} catch {
					return;
				}
			}
			if (token !== generation || state !== shared) return;
			state.titleAnimation?.cancel();
			state.titleAnimation = null;
			floating.remove();
			state.floatingTitle = null;
			heading.style.visibility = '';
			state.posterMotion?.cancel();
			state.posterMotion = null;
			slot.appendChild(media);
			Object.assign(media.style, { position: 'absolute', left: '0', top: '0' });
			fitExpandedMedia(state);
			state.animation?.cancel();
			state.animation = null;
			resume(state);
			dialog.classList.remove('is_morphing');
			dialog.classList.add('is_expanded');
		}
		function returnRect(state) {
			// Measure the real card rules (aspect ratio, tilt, and media offset), not a plain spacer.
			const anchor = document.createElement('span');
			anchor.className = 'project_media';
			anchor.style.cssText = state.originalStyle;
			state.placeholder.replaceWith(anchor);
			const rect = anchor.getBoundingClientRect();
			anchor.replaceWith(state.placeholder);
			return rect;
		}
		async function closeScrolledView(state, token, target) {
			// Preserve the currently visible slice of the live DOM; never rewind long content.
			const scrollTop = dialog.scrollTop,
				rect = dialog.getBoundingClientRect();
			const surface = document.createElement('div'),
				placeholder = document.createElement('div');
			const originalStyle = content.style.cssText;
			surface.className = 'popup_return_surface';
			Object.assign(surface.style, { position: 'fixed', overflow: 'hidden', zIndex: '4', background: 'var(--color-bg-page)', ...rectStyle(rect) });
			content.before(placeholder);
			dialog.appendChild(surface);
			Object.assign(content.style, {
				position: 'absolute',
				top: '0',
				left: '0',
				width: rect.width + 'px',
				margin: '0',
				transformOrigin: '0 0',
				transform: 'translateY(' + -scrollTop + 'px)',
			});
			surface.appendChild(content);
			const view = { surface, placeholder, originalStyle };
			state.returnView = view;
			const media = state.media;
			Object.assign(media.style, { position: 'fixed', margin: '0', aspectRatio: 'auto', zIndex: '5', ...rectStyle(target) });
			dialog.appendChild(media);
			resume(state);
			const title = createFloatingTitle(state.title, typography(state.title), state.title.getBoundingClientRect());
			dialog.appendChild(title);
			state.floatingTitle = title;
			beginReturn();
			const scale = target.width / Math.max(1, rect.width);
			view.surfaceAnimation = surface.animate([rectStyle(rect), rectStyle(target)], { duration: CLOSE_MS, easing: RETURN_EASE, fill: 'forwards' });
			view.contentAnimation = content.animate(
				[
					{ transform: 'translateY(' + -scrollTop + 'px)', opacity: 1 },
					{ transform: 'scale(' + scale + ') translateY(' + -scrollTop + 'px)', opacity: 0 },
				],
				{ duration: CLOSE_MS, easing: RETURN_EASE, fill: 'forwards' },
			);
			state.animation = media.animate([{ opacity: 0 }, { opacity: 0, offset: 0.42 }, { opacity: 1 }], {
				duration: CLOSE_MS,
				easing: RETURN_EASE,
				fill: 'both',
			});
			state.titleAnimation = title.animate([{ opacity: 0 }, { opacity: 0, offset: 0.5 }, { opacity: 1 }], {
				duration: CLOSE_MS,
				easing: RETURN_EASE,
				fill: 'both',
			});
			try {
				await Promise.all([view.surfaceAnimation.finished, view.contentAnimation.finished, state.animation.finished, state.titleAnimation.finished]);
			} catch {
				return;
			}
			if (token !== generation || state !== shared) return;
			restore();
			dialog.close();
		}
		async function close() {
			if (closing) return;
			if (!shared) {
				closing = true;
				dialog.classList.remove('is_presented');
				document.body.classList.add('detail_closing');
				if (!reducedMotion()) {
					const fade = content.animate([{ opacity: 1 }, { opacity: 0 }], { duration: CLOSE_MS, easing: RETURN_EASE });
					try {
						await fade.finished;
					} catch {}
				}
				document.body.classList.remove('detail_closing');
				closing = false;
				dialog.close();
				return;
			}
			closing = true;
			const state = shared,
				token = ++generation,
				media = state.media;
			dialog.classList.add('is_returning');
			const start = media.getBoundingClientRect();
			state.animation?.cancel();
			state.animation = null;
			const target = returnRect(state);
			if (!reducedMotion()) {
				morphPoster(state, target, start, true);
				if (state.video && media.classList.contains('is_playing')) {
					state.videoFade = state.video.animate(
						[{ opacity: getComputedStyle(state.video).opacity }, { opacity: 0 }],
						{ delay: CLOSE_MS - 320, duration: 310, easing: 'ease-in-out', fill: 'both' },
					);
				}
				media.classList.add('return_to_card');
			}
			if (start.bottom <= 0 && !reducedMotion()) {
				await closeScrolledView(state, token, target);
				return;
			}
			const heading = content.querySelector('#detail-title');
			const currentTitle = state.floatingTitle || heading;
			const currentTitleRect = currentTitle?.getBoundingClientRect();
			const currentTitleStyle = currentTitle ? typography(currentTitle) : null;
			state.titleAnimation?.cancel();
			state.floatingTitle?.remove();
			if (heading && !reducedMotion()) {
				const from = currentTitleRect,
					to = state.title.getBoundingClientRect();
				const floating = createFloatingTitle(heading, currentTitleStyle, from);
				heading.style.visibility = 'hidden';
				dialog.appendChild(floating);
				state.floatingTitle = floating;
				state.titleAnimation = floating.animate(
					[
						{ ...rectStyle(from), ...currentTitleStyle },
						{ ...rectStyle(to), ...state.titleStyle },
					],
					{ duration: CLOSE_MS, easing: RETURN_EASE, fill: 'forwards' },
				);
			}
			const visible = start.bottom > 0 && start.top < innerHeight && target.bottom > 0 && target.top < innerHeight;
			beginReturn();
			Object.assign(media.style, { position: 'fixed', ...rectStyle(start) });
			dialog.appendChild(media);
			resume(state);
			if (!reducedMotion()) {
				const frames = visible ? [rectStyle(start), rectStyle(target)] : [{ opacity: 1 }, { opacity: 0 }];
				state.animation = media.animate(frames, { duration: visible ? CLOSE_MS : 320, easing: RETURN_EASE, fill: 'forwards' });
				try {
					await Promise.all([state.animation.finished, state.titleAnimation?.finished]);
				} catch {
					return;
				}
			}
			if (token !== generation) return;
			restore();
			dialog.close();
		}
		function pause(value) {
			if (!shared?.video) return;
			if (value) shared.video.pause();
			else resume(shared);
		}
		return {
			prepare,
			expand,
			restore,
			close,
			pause,
			get active() {
				return !!shared;
			},
		};
	};
})();

/* #################################################################################
	05. 메인 영상 - createHeroVideoController
################################################################################# */
/* Main video controller. External callers use the API instead of the video element.
	pause()/play(): user intent. pause('menu')/play('menu'): temporary interruption.
	Temporary interruptions never clear a user's pause or restart an ended video.
*/
(() => {
	'use strict';
	window.createHeroVideoController = ({
		hero,
		video,
		controls,
		motionControl,
		replayControl = controls.querySelector('#replay-control'),
		soundControl,
		timing = {},
		motionPreference = matchMedia('(prefers-reduced-motion: reduce)'),
		onPauseChange = () => {},
		onReady = () => {},
	}) => {
		const root = document.documentElement;
		const abort = new AbortController();
		const interruptions = new Set();
		const controlsIdleMs = 3000;
		let userPaused = motionPreference.matches,
			ended = video.ended,
			ready = !root.classList.contains('intro_pending'),
			visible = true,
			destroyed = false,
			hideTimer,
			introTimer;
		function listen(target, type, handler, options = {}) {
			target.addEventListener(type, handler, { ...options, signal: abort.signal });
		}
		function isPaused() {
			return userPaused || interruptions.size > 0;
		}
		function canPlay() {
			return !destroyed && ready && visible && !document.hidden && !isPaused() && !ended;
		}
		function setControlsVisible(value) {
			root.classList.toggle('hero_controls_hidden', !value);
			controls.classList.toggle('is_visible', value);
			controls.inert = !value;
			controls.setAttribute('aria-hidden', String(!value));
		}
		function updateControls() {
			clearTimeout(hideTimer);
			if (!ready) return setControlsVisible(false);
			setControlsVisible(true);
			if (!canPlay() || video.paused || controls.querySelector(':focus-visible')) return;
			hideTimer = setTimeout(() => setControlsVisible(false), controlsIdleMs);
		}
		function requestControls() {
			if (destroyed || !ready || !visible || interruptions.size) return;
			updateControls();
		}
		function updateLabels() {
			const finished = ended && !!replayControl;
			if (replayControl) motionControl.disabled = ended;
			const inlineReplay = ended && !replayControl;
			motionControl.textContent = inlineReplay ? 'REPLAY ↻' : !finished && isPaused() ? 'PLAY ▷' : 'PAUSE Ⅱ';
			const action = finished ? '재생 종료' : inlineReplay ? '다시 재생' : isPaused() ? '재생' : '일시 정지';
			motionControl.setAttribute('aria-label', motionControl.textContent + ' · 메인 영상 ' + action);
			soundControl.textContent = video.muted ? 'SOUND OFF' : 'SOUND ON';
			soundControl.setAttribute('aria-label', video.muted ? 'SOUND OFF · 배경음 켜기' : 'SOUND ON · 배경음 끄기');
		}
		function syncPlayback() {
			if (destroyed) return;
			updateLabels();
			updateControls();
			if (canPlay()) {
				video.play().catch((error) => {
					// A menu/tab/viewport interruption can cancel a pending play request.
					if (error.name !== 'AbortError' && canPlay()) pause();
				});
			} else video.pause();
		}
		function setUserPaused(value) {
			const changed = userPaused !== value;
			userPaused = value;
			syncPlayback();
			if (changed) onPauseChange(value);
		}
		function pause(reason = 'user') {
			if (destroyed) return;
			if (reason === 'user') return setUserPaused(true);
			interruptions.add(reason);
			syncPlayback();
		}
		function play(reason = 'user') {
			if (destroyed) return;
			if (reason === 'user') return setUserPaused(false);
			if (!interruptions.delete(reason)) return;
			syncPlayback();
		}
		function replay() {
			if (destroyed) return;
			ended = false;
			video.currentTime = 0;
			setUserPaused(false);
		}
		function setMuted(value) {
			if (destroyed) return;
			video.muted = Boolean(value);
			updateLabels();
			requestControls();
		}
		function setInitialTime() {
			const requestedTime = Math.max(0, Number(timing.videoStartMs) || 0) / 1000;
			const start = Number.isFinite(video.duration) ? Math.min(requestedTime, Math.max(0, video.duration - 0.01)) : requestedTime;
			if (video.currentTime !== start) video.currentTime = start;
		}
		function finishIntro() {
			const release = () => {
				ready = true;
				syncPlayback();
				onReady();
			};
			const delay = Math.max(0, Number(timing.videoDelayMs) || 0);
			if (delay > 0) introTimer = setTimeout(release, delay);
			else release();
		}
		listen(window, 'portfolio:intro-complete', finishIntro, { once: true });
		listen(document, 'visibilitychange', syncPlayback);
		listen(motionPreference, 'change', (event) => setUserPaused(event.matches));
		listen(video, 'ended', () => {
			ended = true;
			syncPlayback();
		});
		listen(video, 'playing', requestControls);
		listen(video, 'pause', updateControls);
		listen(video, 'volumechange', updateLabels);
		listen(soundControl, 'click', () => setMuted(!video.muted));
		if (replayControl) listen(replayControl, 'click', replay);
		listen(motionControl, 'click', () => {
			if (ended) replay();
			else if (isPaused()) play();
			else pause();
		});
		listen(
			window,
			'pointermove',
			(event) => {
				if (event.pointerType === 'mouse' && (event.movementX || event.movementY)) requestControls();
			},
			{ passive: true },
		);
		listen(hero, 'click', (event) => {
			if (!event.target.closest('a, button')) requestControls();
		});
		// Restore the controls before the browser chooses the next Tab target.
		listen(document, 'keydown', (event) => {
			if (event.key === 'Tab' && controls.inert && !document.querySelector('dialog[open]')) requestControls();
		}, { capture: true });
		listen(controls, 'focusin', requestControls);
		listen(controls, 'focusout', () =>
			queueMicrotask(() => {
				if (!destroyed && !controls.inert) updateControls();
			}),
		);
		if (video.readyState >= 1) setInitialTime();
		else listen(video, 'loadedmetadata', setInitialTime, { once: true });
		const observer = new IntersectionObserver(
			(entries) => {
				visible = entries[0].isIntersecting;
				syncPlayback();
			},
			{ threshold: 0 },
		);
		observer.observe(hero);
		syncPlayback();
		return Object.freeze({
			play,
			pause,
			replay,
			setMuted,
			toggleSound: () => setMuted(!video.muted),
			get ready() {
				return ready;
			},
			get paused() {
				return video.paused;
			},
			get userPaused() {
				return userPaused;
			},
			get ended() {
				return ended;
			},
			destroy() {
				destroyed = true;
				abort.abort();
				observer.disconnect();
				clearTimeout(hideTimer);
				clearTimeout(introTimer);
				video.pause();
			},
		});
	};
})();

// Shared tabs. Each mount owns its listeners and returns a teardown function.
window.PortfolioTabs = (() => {
	'use strict';
	const reduced = matchMedia('(prefers-reduced-motion: reduce)');
	function mount(root, { scroller = window, beforeHide, onShow, scrollAnchor } = {}) {
		const controller = new AbortController();
		const { signal } = controller;
		const groups = [];
		const effects = new Set();
		let tick = 0;
		function schedule() {
			if (tick) return;
			tick = requestAnimationFrame(() => {
				tick = 0;
				groups.forEach(refresh => refresh());
			});
		}
		const resize = new ResizeObserver(schedule);
		function reveal(panel) {
			if (reduced.matches) return;
			const marked = [...panel.querySelectorAll('[data-tab-block]')].filter(el => el.closest('[role="tabpanel"]') === panel);
			const blocks = marked.length ? marked : [...panel.children];
			blocks.forEach((el, index) => {
				const motion = el.animate([
					{ opacity: 0, transform: 'translateX(20px)' },
					{ opacity: 1, transform: 'translateX(0)' }
				], { duration: 390, delay: Math.min(index, 5) * 65, easing: 'cubic-bezier(.2,.75,.2,1)', fill: 'backwards' });
				effects.add(motion);
				motion.onfinish = motion.oncancel = () => effects.delete(motion);
			});
		}
		root.querySelectorAll('[data-tabs]').forEach(list => {
			const anchors = list.dataset.tabs === 'anchors';
			const track = list.querySelector(':scope > .tab_track') || list;
			const items = [...track.querySelectorAll(anchors ? ':scope > a[href^="#"]' : ':scope > [role="tab"]')];
			const targets = items.map(el => root.querySelector('#' + CSS.escape(anchors ? el.hash.slice(1) : el.getAttribute('aria-controls'))));
			if (!items.length || targets.some(el => !el)) return;
			const more = track !== list && list.matches('.tab_strip') ? document.createElement('button') : null;
			function updateMore() {
				if (!more) return;
				const overflow = track.scrollWidth - track.clientWidth;
				list.classList.toggle('has_tab_overflow', overflow > 1);
				list.classList.toggle('has_more_tabs', overflow - track.scrollLeft > 1);
			}
			if (more) {
				more.type = 'button';
				more.className = 'tab_more';
				more.setAttribute('aria-label', '오른쪽 탭 더 보기');
				list.append(more);
				more.addEventListener('click', () => {
					track.scrollBy({ left: track.clientWidth * .75, behavior: reduced.matches ? 'instant' : 'smooth' });
				}, { signal });
				track.addEventListener('scroll', updateMore, { signal, passive: true });
				signal.addEventListener('abort', () => {
					more.remove();
					list.classList.remove('has_more_tabs', 'has_tab_overflow');
				}, { once: true });
				resize.observe(track);
			}
			let active = Math.max(0, items.findIndex(el => el.matches('[aria-selected="true"],[aria-current="location"]')));
			let navigating = false;
			let settleTimer;
			function anchorTop(section) {
				const title = section.querySelector(':scope > h4');
				return title ? title.getBoundingClientRect().top - 36 : section.getBoundingClientRect().top;
			}
			function finishNavigation() {
				if (!navigating) return;
				clearTimeout(settleTimer);
				navigating = false;
				schedule();
			}
			function trackScroll() {
				schedule();
				if (!navigating) return;
				clearTimeout(settleTimer);
				settleTimer = setTimeout(finishNavigation, 140);
			}
			const origin = () => scroller === window ? 0 : scroller.getBoundingClientRect().top + scroller.clientTop;
			function position(revealItem = false) {
				const item = items[active];
				if (!item.offsetWidth) return;
				updateMore();
				if (list.classList.contains('review_rail')) {
					list.setAttribute('aria-orientation', getComputedStyle(list).flexDirection === 'column' ? 'vertical' : 'horizontal');
					return;
				}
				if (track !== list && revealItem) {
					const left = item.offsetLeft;
					const right = Math.ceil(item.getBoundingClientRect().right - track.getBoundingClientRect().right + track.scrollLeft) + (list.classList.contains('has_more_tabs') ? 36 : 0);
					if (left < track.scrollLeft || right > track.scrollLeft) {
						track.scrollTo({ left: left < track.scrollLeft ? left : right, behavior: reduced.matches ? 'instant' : 'smooth' });
					}
				}
				list.style.setProperty('--tab-left', item.offsetLeft + 'px');
				list.style.setProperty('--tab-width', item.offsetWidth + 'px');
				if (!list.classList.contains('tabs_ready')) {
					getComputedStyle(track, '::after').width;
					list.classList.add('tabs_ready');
				}
			}
			function select(index) {
				if (active === index) return;
				if (anchors) {
					beforeHide?.(targets[active]);
					items[active].removeAttribute('aria-current');
					items[index].setAttribute('aria-current', 'location');
				} else {
					const previous = targets[active];
					// 고정된 2차 탭에서 전환할 때 기존 패널의 스크롤 깊이를 초기화한다.
					if (list.matches('.detail_case > .tab_strip') && getComputedStyle(list).position === 'sticky') {
						const top = origin() + parseFloat(getComputedStyle(list).top);
						const offset = previous.getBoundingClientRect().top - parseFloat(getComputedStyle(previous).marginTop) - list.offsetHeight - top;
						if (!scrollAnchor?.(Math.min(0, offset), true) && offset < -1) {
							scroller.scrollBy({ top: offset, behavior: 'instant' });
						}
					}
					beforeHide?.(previous);
					for (const effect of effects) {
						if (previous.contains(effect.effect.target)) effect.cancel();
					}
					items.forEach((el, i) => {
						el.tabIndex = i === index ? 0 : -1;
						el.setAttribute('aria-selected', String(i === index));
						targets[i].hidden = i !== index;
					});
					onShow?.(targets[index]);
					reveal(targets[index]);
					schedule();
				}
				active = index;
				position(true);
			}
			function refresh() {
				if (!list.offsetWidth) return;
				if (anchors) {
					const top = list.getBoundingClientRect().top - origin();
					list.classList.toggle('is_stuck', top <= .5);
					// 닫기 버튼과 실제로 교차하는 구간에서만 탭 끝을 비운다.
					list.classList.toggle('near_close', top > .5 && top < 48);
				}
				if (anchors && !navigating) {
					const boundary = origin() + list.offsetHeight + 3;
					let index = 0;
					targets.forEach((el, i) => { if (anchorTop(el) <= boundary) index = i; });
					select(index);
				}
				position();
			}
			items.forEach((el, index) => {
				resize.observe(el);
				resize.observe(targets[index]);
				el.addEventListener('click', event => {
					if (anchors) {
						event.preventDefault();
						const section = targets[index];
						let top = anchorTop(section);
						if (index === 0 && list.classList.contains('work_nav')) {
							// Clear the sticky threshold even when the heading gap rounds down.
							top = Math.max(top, section.getBoundingClientRect().top + 2);
						}
						const distance = top - origin() - list.offsetHeight;
						select(index);
						navigating = true;
						trackScroll();
						if (!scrollAnchor?.(distance, reduced.matches)) {
							scroller.scrollBy({ top: distance, behavior: reduced.matches ? 'instant' : 'smooth' });
						}
					} else select(index);
				}, { signal });
				if (anchors) return;
				el.addEventListener('keydown', event => {
					const vertical = list.getAttribute('aria-orientation') === 'vertical';
					const next = {
						[vertical ? 'ArrowUp' : 'ArrowLeft']: (index + items.length - 1) % items.length,
						[vertical ? 'ArrowDown' : 'ArrowRight']: (index + 1) % items.length,
						Home: 0, End: items.length - 1
					}[event.key];
					if (!Number.isInteger(next)) return;
					event.preventDefault();
					select(next);
					items[next].focus({ preventScroll: true });
				}, { signal });
			});
			if (anchors) {
				scroller.addEventListener('scroll', trackScroll, { signal, passive: true });
				signal.addEventListener('abort', () => clearTimeout(settleTimer), { once: true });
			}
			resize.observe(list);
			groups.push(refresh);
		});
		schedule();
		return () => {
			controller.abort();
			resize.disconnect();
			cancelAnimationFrame(tick);
			effects.forEach(effect => effect.cancel());
		};
	}
	return { mount };
})();

/* #################################################################################
	06. 페이지 UI - 메뉴 / 프로젝트 / 갤러리 / 팝업 / 커서
################################################################################# */
(() => {
	'use strict';
	document.documentElement.classList.add('js');
	const $ = (selector) => document.querySelector(selector),
		$$ = (selector) => [...document.querySelectorAll(selector)];
	const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
	$('.site_header .brand').addEventListener('click', (event) => {
		event.preventDefault();
		window.location.reload();
	});
	const finePointer = matchMedia('(pointer: fine)');
	let paused = motionPreference.matches,
		lenis = null;
	const heroVideo = createHeroVideoController({
		hero: $('.hero'),
		video: $('#hero-video'),
		controls: $('.hero_foot'),
		motionControl: $('#motion-control'),
		soundControl: $('#sound-control'),
		timing: window.portfolioIntroTiming || {},
		motionPreference,
		onPauseChange(value) {
			paused = value;
			applyMotion();
		},
		onReady() {
			if (!paused && !document.body.classList.contains('locked')) lenis?.start();
		},
	});
	window.portfolioVideo = heroVideo;
	const scrollInteractions = createScrollInteractions({ isPaused: () => paused });
	window.portfolioScrollInteractions = scrollInteractions;
	// Page animation/scroll adapters stay outside the main video module.
	function applyMotion() {
		document.documentElement.classList.toggle('paused', paused);
		if (paused) {
			lenis?.destroy();
			lenis = null;
		} else {
			if (!lenis && window.Lenis) lenis = new Lenis({ autoRaf: true, duration: 1.15, smoothWheel: true, anchors: false });
			if (!heroVideo.ready || document.body.classList.contains('locked')) lenis?.stop();
		}
		scrollInteractions.sync(lenis);
		document.dispatchEvent(new Event('portfolio:motion-change'));
	}
	applyMotion();

	const footer = $('.site_footer');

	/* ---------------------------------------------------------------------------------
		전체 메뉴 - 키보드 초점 / 스크롤 이동
	--------------------------------------------------------------------------------- */
	const navigation = $('#navigation'),
		menuButton = $('.menu_open'),
		closeMenu = $('.menu_close');
	function syncNavigationSlant() {
		navigation.style.setProperty('--menu-slant', navigation.clientHeight + 'px');
	}
	syncNavigationSlant();
	window.addEventListener('resize', syncNavigationSlant, { passive: true });
	function setMenu(open, restoreFocus = false) {
		syncNavigationSlant();
		navigation.classList.toggle('open', open);
		navigation.inert = !open;
		navigation.setAttribute('aria-hidden', String(!open));
		menuButton.setAttribute('aria-expanded', String(open));
		document.body.classList.toggle('locked', open);
		$('#main').inert = open;
		footer.inert = open;
		$('.site_header').inert = open;
		if (open) {
			heroVideo.pause('menu');
			lenis?.stop();
			setTimeout(() => {
				if (navigation.classList.contains('open')) closeMenu.focus({ preventScroll: true });
			}, 350);
		} else {
			heroVideo.play('menu');
			lenis?.start();
			if (restoreFocus) menuButton.focus({ preventScroll: true });
		}
	}
	menuButton.addEventListener('click', () => setMenu(true));
	closeMenu.addEventListener('click', () => setMenu(false, true));
	document.addEventListener('keydown', (event) => {
		if (!navigation.classList.contains('open')) return;
		if (event.key === 'Escape') {
			event.preventDefault();
			setMenu(false, true);
		}
		if (event.key === 'Tab') {
			const first = closeMenu,
				last = navigation.querySelector('nav a:last-of-type');
			if (!navigation.contains(document.activeElement)) {
				event.preventDefault();
				first.focus();
			} else if (event.shiftKey && document.activeElement === first) {
				event.preventDefault();
				last.focus();
			} else if (!event.shiftKey && document.activeElement === last) {
				event.preventDefault();
				first.focus();
			}
		}
	});
	// Match native anchor alignment without measuring the animated title.
	function anchorDestination(target) {
		if (!target.matches('.home_section')) return target;
		return window.scrollY + target.getBoundingClientRect().top - parseFloat(getComputedStyle(target).scrollMarginTop);
	}
	let sectionEntrance;
	function enterSection(target, delay) {
		sectionEntrance?.cancel();
		if (lenis && !paused) lenis.scrollTo(anchorDestination(target), { immediate: true, force: true });
		else target.scrollIntoView({ behavior: 'instant' });
		if (paused || motionPreference.matches || !target.animate) return;
		// Move the destination independently of the scroll position and child reveals.
		sectionEntrance = target.animate(
			[{ translate: '0 clamp(56px, 10svh, 120px)', opacity: 0 }, { translate: '0 0', opacity: 1 }],
			{ delay, duration: 940, easing: 'cubic-bezier(.22, 1, .36, 1)', fill: 'backwards' },
		);
	}
	let switchingSection = false;
	async function switchFooterSection(link, target, hash) {
		if (switchingSection) return;
		switchingSection = true;
		const curtain = document.createElement('div');
		curtain.className = 'section_curtain';
		curtain.dataset.color = link.dataset.color || 'blue';
		curtain.setAttribute('aria-hidden', 'true');
		const title = document.createElement('span');
		title.textContent = link.textContent.trim();
		curtain.append(title);
		document.body.append(curtain);
		const full = 'polygon(0 0, 100% 0, 100% 100%, 0 100%)';
		const hold = 600;
		const timing = { duration: 540, easing: 'cubic-bezier(.65,0,.25,1)', fill: 'both' };
		lenis?.stop();
		try {
			title.animate([
				{ opacity: 0, transform: 'translateY(12px)' },
				{ opacity: 1, transform: 'none' },
			], { duration: 245, delay: 245, fill: 'both' });
			await curtain.animate({ clipPath: ['polygon(0 115%, 100% 100%, 100% 100%, 0 115%)', full] }, { ...timing, endDelay: hold }).finished;
			enterSection(target, 180);
			history.replaceState(null, '', hash);
			target.tabIndex = -1;
			target.focus({ preventScroll: true });
			title.animate({ opacity: [1, 0], transform: ['none', 'translateY(-8px)'] }, { duration: 255, fill: 'forwards' });
			await curtain.animate({ clipPath: [full, 'polygon(0 0, 100% -15%, 100% -15%, 0 0)'] }, timing).finished;
		} finally {
			curtain.remove();
			switchingSection = false;
			if (!document.body.classList.contains('locked')) lenis?.start();
			refreshCursorTarget();
		}
	}

	$$('a[href^="#"]').forEach((link) =>
		link.addEventListener('click', (event) => {
			const hash = link.getAttribute('href'),
				target = document.querySelector(hash);
			if (!target) return;
			event.preventDefault();
			if (link.matches('.footer_top nav a, .footer_bottom .up_link') && !paused && !motionPreference.matches && link.animate) {
				return switchFooterSection(link, target, hash);
			}
			if (navigation.classList.contains('open')) {
				setMenu(false);
				enterSection(target, 300);
			} else if (lenis && !paused) lenis.scrollTo(anchorDestination(target), { duration: 1.25 });
			else target.scrollIntoView({ behavior: paused ? 'instant' : 'smooth' });
			history.replaceState(null, '', hash);
			if (link.closest('.navigation')) menuButton.focus({ preventScroll: true });
		}),
	);

	/* ---------------------------------------------------------------------------------
		프로젝트 카드 - 호버 / 미리보기
	--------------------------------------------------------------------------------- */
	const projectCount = $('#works .project_count');
	if (projectCount) {
		const count = $$('#works .project_list > .project_item').length;
		projectCount.textContent = String(count);
		projectCount.setAttribute('aria-label', `프로젝트 ${count}개`);
		projectCount.hidden = false;
	}
	const projectItems = $$('.project_item, .lab_item');
	projectItems.forEach((item, index) => {
		const button = item.querySelector('.project_link, .lab_link'),
			preview = item.querySelector('video');
		const media = item.querySelector('.project_media');
		if (preview) {
			button.classList.add('has_preview');
			const fitPreview = () => {
				// The popup owns its contained foreground; card cover sizing must not follow it.
				if (media.dataset.shared) return;
				const sourceWidth = preview.videoWidth || preview.width;
				const sourceHeight = preview.videoHeight || preview.height;
				if (!sourceWidth || !sourceHeight) return;
				const boxWidth = parseFloat(getComputedStyle(media).width),
					boxHeight = parseFloat(getComputedStyle(media).height);
				// Cover the clip exactly. Rounding a contained video exposed a bright
				// sliver of the poster as the card moved between subpixels.
				const scale = Math.max(boxWidth / sourceWidth, boxHeight / sourceHeight);
				const width = sourceWidth * scale;
				const height = sourceHeight * scale;
				media.style.setProperty('--video-width', width + 'px');
				media.style.setProperty('--video-height', height + 'px');
				media.style.setProperty('--video-x', (boxWidth - width) / 2 + 'px');
				media.style.setProperty('--video-y', (boxHeight - height) / 2 + 'px');
			};
			new ResizeObserver(fitPreview).observe(media);
			preview.addEventListener('loadedmetadata', fitPreview);
			fitPreview();
		}
		let hoverFrame = 0,
			tiltX = 0,
			tiltY = 0,
			targetX = 0,
			targetY = 0;
		let cardX = 0,
			cardY = 0,
			cardTargetX = 0,
			cardTargetY = 0;
		let captionX = 0,
			captionY = 0,
			captionTargetX = 0,
			captionTargetY = 0;
		function renderHover() {
			hoverFrame = 0;
			tiltX += (targetX - tiltX) * 0.14;
			tiltY += (targetY - tiltY) * 0.14;
			cardX += (cardTargetX - cardX) * 0.12;
			cardY += (cardTargetY - cardY) * 0.12;
			captionX += (captionTargetX - captionX) * 0.085;
			captionY += (captionTargetY - captionY) * 0.085;
			if (paused || !finePointer.matches) {
				tiltX = tiltY = targetX = targetY = 0;
				cardX = cardY = cardTargetX = cardTargetY = 0;
				captionX = captionY = captionTargetX = captionTargetY = 0;
			}
			button.style.setProperty('--card-x', cardX + 'px');
			button.style.setProperty('--card-y', cardY + 'px');
			button.style.setProperty('--tilt-x', `${tiltX}deg`);
			button.style.setProperty('--tilt-y', `${tiltY}deg`);
			button.style.setProperty('--caption-x', captionX + 'px');
			button.style.setProperty('--caption-y', captionY + 'px');
			button.style.setProperty('--media-x', tiltY * 0.55 + 'px');
			button.style.setProperty('--media-y', -tiltX * 0.55 + 'px');
			const settling =
				Math.abs(cardTargetX - cardX) +
				Math.abs(cardTargetY - cardY) +
				Math.abs(targetX - tiltX) +
				Math.abs(targetY - tiltY) +
				Math.abs(captionTargetX - captionX) +
				Math.abs(captionTargetY - captionY);
			if (settling > 0.005) hoverFrame = requestAnimationFrame(renderHover);
		}
		function requestHover() {
			if (!hoverFrame) hoverFrame = requestAnimationFrame(renderHover);
		}
		function resetHover() {
			cardTargetX = cardTargetY = targetX = targetY = captionTargetX = captionTargetY = 0;
			item.classList.remove('is_hovered');
			requestHover();
		}
		button.addEventListener('pointermove', (event) => {
			if (paused || !finePointer.matches || event.pointerType === 'touch') return;
			const rect = item.getBoundingClientRect(),
				mediaHeight = media.offsetHeight;
			// Lab rows include a description column; track only the stable square.
			if (item.classList.contains('lab_item')) {
				rect.width = button.offsetWidth;
				rect.height = button.offsetHeight;
			}
			const x = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
			const y = Math.max(0, Math.min(1, (event.clientY - rect.top) / mediaHeight));
			const cardY = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
			// Pixel-based response, bounded for the largest cards. Measure the stable item,
			// not the rotating link, so corner tracking cannot feed back into itself.
			targetX = Math.max(-10, Math.min(10, (0.5 - cardY) * rect.height * 0.0265));
			targetY = Math.max(-16, Math.min(16, (x - 0.5) * rect.width * 0.0425));
			cardTargetX = (x - 0.5) * 2 * Math.min(32, rect.width * 0.045);
			cardTargetY = (cardY - 0.5) * 2 * Math.min(24, rect.height * 0.06);
			captionTargetX = (x - 0.5) * 20;
			captionTargetY = (cardY - 0.5) * 14;
			item.classList.add('is_hovered');
			requestHover();
		});
		button.addEventListener('pointerleave', resetHover);
		button.addEventListener('pointercancel', resetHover);
		window.addEventListener('blur', resetHover);
		finePointer.addEventListener('change', resetHover);
		document.addEventListener('portfolio:motion-change', () => {
			resetHover();
		});
		let hovered = false,
			focused = false,
			resumeBlocked = false,
			version = 0;
		function stop() {
			if (media.dataset.shared) return;
			version++;
			item.classList.remove('is_playing');
			preview?.pause();
		}
		function play() {
			if (media.dataset.shared || !preview || paused || document.hidden || resumeBlocked || (!hovered && !focused)) return;
			const token = ++version;
			if (!preview.getAttribute('src')) preview.src = preview.dataset.src;
			preview
				.play()
				.then(() => {
					if (media.dataset.shared || token !== version) return;
					if ((hovered || focused) && !paused && !document.hidden) item.classList.add('is_playing');
					else preview.pause();
				})
				.catch(() => {
					item.classList.remove('is_playing');
				});
		}
		button.addEventListener('pointerenter', () => {
			hovered = true;
			play();
		});
		button.addEventListener('pointermove', (event) => {
			if (!resumeBlocked || event.pointerType === 'touch') return;
			resumeBlocked = false;
			hovered = true;
			play();
		});
		button.addEventListener('pointerleave', () => {
			hovered = false;
			resumeBlocked = false;
			if (!focused) stop();
		});
		button.addEventListener('focus', () => {
			if (resumeBlocked) return;
			focused = true;
			play();
		});
		button.addEventListener('blur', () => {
			focused = false;
			resumeBlocked = false;
			if (!hovered) stop();
		});
		button.addEventListener('portfolio:preview-return', () => {
			hovered = focused = false;
			resumeBlocked = true;
			resetHover();
			stop();
		});
		if (button.matches('.project_link')) {
			button.addEventListener('click', () => {
				openProject(Number(button.dataset.project), button);
				resetHover();
			});
		}
		document.addEventListener('visibilitychange', () => (document.hidden ? stop() : play()));
		document.addEventListener('portfolio:motion-change', () => (paused ? stop() : play()));
		new IntersectionObserver(
			(entries) => {
				if (!entries[0].isIntersecting) {
					hovered = false;
					resetHover();
					stop();
				}
			},
			{ threshold: 0 },
		).observe(item);
	});

	window.addEventListener(
		'load',
		() => {
			const hash = location.hash;
			if (hash) {
				let target = null;
				try {
					target = document.querySelector(hash);
				} catch {}
				if (target) {
					if (lenis) lenis.scrollTo(target, { immediate: true });
					else target.scrollIntoView({ behavior: 'instant' });
				}
			}
		},
		{ once: true },
	);

	/* ---------------------------------------------------------------------------------
		프로젝트 상세 팝업 - 기본 스크롤
	--------------------------------------------------------------------------------- */
	const dialog = $('#detail-dialog'),
		detailContent = $('#detail-content');
	let popupLenis = null;
	let returnFocus = null;
	const projectPopup = createProjectPopup(dialog, detailContent, () => paused || motionPreference.matches);

	/* 모바일 헌금 - 구현 영상과 직접 조작 데모 */
	const detailPlayerSelector = ':is(.detail_ui_phone, .delivery_player)';
	const detailVideoSelector = detailPlayerSelector + ' video';
	const detailVideoTimers = new WeakMap();
	const detailVideoFeedback = new WeakMap();
	function flashDetailVideo(player, action) {
		detailVideoFeedback.get(player)?.cancel();
		const state = player.querySelector('.detail_ui_state');
		state.dataset.action = action;
		const reduced = motionPreference.matches;
		const animation = state.animate([
			{ opacity: 1, transform: reduced ? 'none' : 'scale(0.88)' },
			{ opacity: 1, transform: reduced ? 'none' : 'scale(1)', offset: 0.6 },
			{ opacity: 0, transform: reduced ? 'none' : 'scale(1.15)' },
		], { duration: reduced ? 180 : 650, easing: 'ease-out' });
		detailVideoFeedback.set(player, animation);
	}
	function resetVideoFeedback(player) {
		detailVideoFeedback.get(player)?.cancel();
		player.querySelector('.detail_ui_state').dataset.action = 'play';
	}
	function showVideoControls(player) {
		clearTimeout(detailVideoTimers.get(player));
		player.classList.add('is_controls_visible');
	}
	function revealDetailVideo(player) {
		showVideoControls(player);
		const video = player.querySelector('video');
		if (video.paused || video.ended) return;
		detailVideoTimers.set(player, setTimeout(() => {
			const controls = player.querySelector('.detail_ui_controls');
			if (controls.matches(':hover') || controls.querySelector(':focus-visible') || player.matches(':active')) {
				revealDetailVideo(player);
				return;
			}
			player.classList.remove('is_controls_visible');
		}, 2000));
	}
	function detailVideoFinished(video) {
		return video.ended || (video.paused && Number.isFinite(video.duration) && video.duration - video.currentTime <= 0.05);
	}
	function syncDetailVideo(video) {
		const player = video.closest(detailPlayerSelector);
		if (!player) return;
		const button = player.querySelector('.detail_ui_play');
		const seek = player.querySelector('.detail_ui_seek');
		if (!button || !seek) return;
		const playing = !video.paused && !video.ended;
		const finished = detailVideoFinished(video);
		player.classList.toggle('is_playing', playing);
		player.classList.toggle('is_ended', finished);
		if (finished) resetVideoFeedback(player);
		button.querySelector('span').textContent = playing ? 'Ⅱ' : '▶';
		const label = finished ? '영상 다시 재생' : playing ? '영상 일시정지' : '영상 재생';
		button.setAttribute('aria-label', label);
		const surface = player.querySelector('.detail_ui_surface');
		surface.setAttribute('aria-label', label);
		if (!playing) showVideoControls(player);
		seek.disabled = !Number.isFinite(video.duration) || video.duration <= 0;
		if (!seek.disabled) seek.value = video.currentTime / video.duration * 100;
		const time = (seconds) => Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');
		seek.setAttribute('aria-valuetext', time(video.currentTime) + ' / ' + (seek.disabled ? '0:00' : time(video.duration)));
	}
	['loadedmetadata', 'durationchange', 'timeupdate', 'seeked', 'play', 'pause', 'ended'].forEach((type) => {
		detailContent.addEventListener(type, (event) => {
			if (!event.target.matches(detailVideoSelector)) return;
			if (type === 'loadedmetadata' && !event.target.dataset.initialFrameReady) {
				event.target.dataset.initialFrameReady = 'true';
				if (!event.target.poster && event.target.paused) event.target.currentTime = Math.min(0.001, event.target.duration);
			}
			syncDetailVideo(event.target);
			if (type === 'play') revealDetailVideo(event.target.closest(detailPlayerSelector));
		}, true);
	});
	detailContent.addEventListener('click', (event) => {
		const button = event.target.closest('.detail_ui_play, .detail_ui_surface, ' + detailVideoSelector);
		if (!button) return;
		const player = button.closest(detailPlayerSelector);
		const video = player.querySelector('video');
		if (video.paused || video.ended) {
			if (detailVideoFinished(video)) video.currentTime = 0;
			player.classList.add('has_started');
			video.play().catch(error => {
				if (error.name === 'AbortError') return;
				player.classList.remove('has_started');
				player.querySelector('.detail_ui_surface').setAttribute('aria-label', '영상 재생 실패. 다시 재생');
			});
			flashDetailVideo(player, 'play');
		} else {
			video.pause();
			flashDetailVideo(player, 'pause');
		}
		revealDetailVideo(player);
	});
	['pointermove', 'pointerdown', 'focusin', 'keydown'].forEach((type) => {
		detailContent.addEventListener(type, (event) => {
			const player = event.target.closest(detailPlayerSelector);
			if (player) revealDetailVideo(player);
		});
	});
	detailContent.addEventListener('pointerout', (event) => {
		const player = event.target.closest(detailPlayerSelector);
		if (!player || player.contains(event.relatedTarget)) return;
		const video = player.querySelector('video');
		if (!video.paused && !player.querySelector('.detail_ui_controls :focus-visible')) {
			clearTimeout(detailVideoTimers.get(player));
			player.classList.remove('is_controls_visible');
		}
	});
	detailContent.addEventListener('input', (event) => {
		if (!event.target.matches('.detail_ui_seek')) return;
		const player = event.target.closest(detailPlayerSelector);
		const video = player.querySelector('video');
		if (Number.isFinite(video.duration)) video.currentTime = Number(event.target.value) / 100 * video.duration;
		revealDetailVideo(player);
	});
	const demoResize = new ResizeObserver((entries) => {
		entries.forEach(({ target, contentRect }) => {
			if (target.matches('.detail_ui_phone')) {
				const frame = target.closest('.detail_ui_case').querySelector('.detail_ui_frame');
				frame.style.width = target.offsetWidth + 'px';
				frame.style.aspectRatio = target.offsetWidth + ' / ' + target.offsetHeight;
				return;
			}
			const scale = contentRect.width / 390;
			target.style.setProperty('--demo-scale', scale);
			if (scale > 0) target.querySelector('iframe').style.height = contentRect.height / scale + 'px';
		});
	});
	const demoLoader = new IntersectionObserver((entries) => {
		entries.forEach(({ target, isIntersecting }) => {
			if (!isIntersecting || !dialog.open) return;
			const frame = target.querySelector('iframe[data-demo-src]');
			frame.loading = 'eager';
			frame.src = frame.dataset.demoSrc;
			demoLoader.unobserve(target);
		});
	}, { root: dialog, rootMargin: '200px 0px' });
	// Reset the video layer before Safari suspends this tab. A focus event on return isn't guaranteed.
	function prepareVideoForDemo(video) {
		video.pause();
		const player = video.closest('.detail_ui_phone');
		if (!video.currentTime && !video.error && !player.classList.contains('has_started')) return;

		// Keep the delegated controls and poster, but release the old playback surface.
		const time = detailVideoFinished(video) ? 0 : video.currentTime;
		const fresh = video.cloneNode(true);
		fresh.muted = true;
		fresh.preload = 'metadata';
		delete fresh.dataset.initialFrameReady;
		if (time > 0) {
			fresh.addEventListener('loadedmetadata', () => {
				if (time < fresh.duration && !fresh.closest('[hidden]')) fresh.currentTime = time;
			}, { once: true });
		}
		video.replaceWith(fresh);
		player.classList.remove('has_started');
		resetVideoFeedback(player);
		syncDetailVideo(fresh);
	}

	const demoTransitions = new Map();
	const externalViewer = matchMedia('(max-width: 767px), (hover: none) and (pointer: coarse)');
	function syncViewerMode() {
		const external = externalViewer.matches;
		const history = $('#all-projects');
		history.setAttribute('aria-label', '프로젝트 수행 이력 보기 · PDF' + (external ? ' (새 창)' : ''));
		if (external) {
			history.removeAttribute('aria-haspopup');
			history.removeAttribute('aria-controls');
		} else {
			history.setAttribute('aria-haspopup', 'dialog');
			history.setAttribute('aria-controls', 'project-history-dialog');
		}
		detailContent.querySelectorAll('[data-mode="demo"]').forEach(button => {
			const item = button.closest('.detail_ui_case');
			const demo = item.querySelector('.detail_ui_demo');
			if (!external) {
				button.removeAttribute('aria-label');
				button.setAttribute('aria-controls', demo.id);
				button.setAttribute('aria-pressed', String(!demo.hidden));
				return;
			}
			button.setAttribute('aria-label', '직접 해보기 (새 창)');
			button.removeAttribute('aria-controls');
			button.removeAttribute('aria-pressed');
			demoTransitions.get(button.parentElement)?.abort();
			if (!demo.hidden) {
				demo.hidden = true;
				demo.querySelector('iframe').removeAttribute('src');
				const video = item.querySelector('.detail_ui_video');
				video.inert = false;
				video.style.visibility = '';
				item.querySelector('.detail_ui_hint').hidden = true;
				button.parentElement.classList.remove('is_live');
				item.querySelector('[data-mode="video"]').setAttribute('aria-pressed', 'true');
				const coach = item.querySelector('.city_coach');
				if (coach) coach.hidden = true;
			}
		});
	}
	externalViewer.addEventListener('change', syncViewerMode);
	syncViewerMode();
	function fadeCityCoach(coach, show) {
		const frame = coach.previousElementSibling;
		const opacity = coach.hidden ? 0 : getComputedStyle(coach).opacity;
		coach.getAnimations().forEach(animation => animation.cancel());
		coach.hidden = false;
		frame.inert = true;
		const fade = coach.animate([{ opacity }, { opacity: show ? 1 : 0 }], {
			duration: motionPreference.matches ? 0 : 240, easing: 'ease-in-out'
		});
		fade.onfinish = () => {
			coach.hidden = !show;
			frame.inert = show;
			if (!show) frame.focus({preventScroll: true});
		};
	}
	detailContent.addEventListener('click', async (event) => {
		const help = event.target.closest('.city_help, .city_coach');
		if (help) {
			const device = help.closest('.demo_device');
			const coach = device.querySelector('.city_coach');
			const show = help !== coach;
			fadeCityCoach(coach, show);
			if (show) {
				coach.focus({preventScroll: true});
			}
			return;
		}
		const button = event.target.closest('.detail_ui_toggle button');
		if (!button || button.getAttribute('aria-pressed') === 'true') return;
		const toggle = button.parentElement;
		if (demoTransitions.has(toggle)) return;
		const item = toggle.closest('.detail_ui_case');
		const demo = item.querySelector('.detail_ui_demo');
		const videoPanel = item.querySelector('.detail_ui_video');
		const frame = demo.querySelector('iframe');
		if (externalViewer.matches) {
			if (button.dataset.mode === 'demo') {
				prepareVideoForDemo(videoPanel.querySelector('video'));
				window.open(frame.dataset.demoSrc, '_blank', 'noopener');
			}
			return;
		}
		const opening = demo.hidden;
		const stage = item.querySelector('.detail_ui_stage');
		const controller = new AbortController();
		const { signal } = controller;
		demoTransitions.set(toggle, controller);
		toggle.setAttribute('aria-busy', 'true');
		stage.inert = true;
		const animations = [];
		let wipe;
		function setMode(isDemo) {
			toggle.classList.toggle('is_live', isDemo);
			toggle.querySelectorAll('button').forEach(option => {
				option.setAttribute('aria-pressed', String((option.dataset.mode === 'demo') === isDemo));
			});
		}
		signal.addEventListener('abort', () => animations.forEach(a => a.cancel()), {once:true});
		let live = !opening;
		try {
			setMode(opening);
			if (opening) {
				videoPanel.querySelector('video').pause();
				demo.style.visibility = 'hidden';
				demo.hidden = false;
				frame.loading = 'eager';
				const ready = await new Promise(resolve => {
					const timer = setTimeout(() => resolve(false), 10000);
					signal.addEventListener('abort', () => {
						clearTimeout(timer);
						resolve(false);
					}, { once: true });
					frame.addEventListener('load', () => {
						// Local file frames can load successfully without exposing contentDocument.
						const doc = frame.contentDocument;
						if (doc?.URL === 'about:blank') return;
						resolve(doc ? !!doc.body : location.protocol === 'file:');
					}, { signal });
					frame.src = frame.dataset.demoSrc;
				});
				if (!ready || signal.aborted) return;

			} else {
				const coach = stage.querySelector('.city_coach');
				if (coach) {
					coach.getAnimations().forEach(animation => animation.cancel());
					coach.hidden = true;
				}
				frame.inert = false;
			}
			if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
				const hint = item.querySelector('.detail_ui_hint');
				hint.hidden = false;
				const folded = { opacity: 0 };
				const expanded = { opacity: 1 };
				// Mobile reserves the hint slot to keep the device stationary.
				if (matchMedia('(min-width: 768px)').matches) {
					Object.assign(folded, { height: '0px', marginTop: '0px', overflow: 'hidden' });
					Object.assign(expanded, { height: getComputedStyle(hint).height, marginTop: getComputedStyle(hint).marginTop, overflow: 'hidden' });
				}
				animations.push(hint.animate([folded, expanded], {
					duration: 440, delay: opening ? 180 : 0, direction: opening ? 'normal' : 'reverse',
					easing: 'cubic-bezier(.4,0,.2,1)', fill: 'both'
				}));
				wipe = document.createElement('span');
				wipe.className = 'demo_wipe';
				wipe.setAttribute('aria-hidden', 'true');
				stage.append(wipe);
				const sweep = async (from, to) => {
					const animation = wipe.animate({ clipPath: [from, to] }, {
						duration: 430, easing: 'cubic-bezier(.72,0,.18,1)', fill: 'forwards'
					});
					animations.push(animation);
					await animation.finished.catch(() => {});
				};
				await sweep('polygon(100% 0,100% 0,100% 0)','polygon(-100% 0,100% 0,100% 200%)');
				if (signal.aborted) return;
				videoPanel.style.visibility = opening ? 'hidden' : '';
				videoPanel.inert = opening;
				demo.style.visibility = opening ? '' : 'hidden';
				await sweep('polygon(0 -100%,200% 100%,0 100%)','polygon(0 100%,0 100%,0 100%)');
				if (signal.aborted) return;
			}
			live = opening;
			const coach = stage.querySelector('.city_coach');
			if (live && coach && !coach.dataset.seen) {
				coach.dataset.seen = 'true';
				fadeCityCoach(coach, true);
			}
		} finally {
			controller.abort();
			animations.forEach(animation => animation.cancel());
			wipe?.remove();
			stage.inert = false;
			videoPanel.style.visibility = live ? 'hidden' : '';
			videoPanel.inert = live;
			demo.style.visibility = '';
			demo.hidden = !live;
			if (!live) frame.removeAttribute('src');
			item.querySelector('.detail_ui_hint').hidden = !live;
			setMode(live);
			toggle.removeAttribute('aria-busy');
			demoTransitions.delete(toggle);
			if (externalViewer.matches) syncViewerMode();
		}
	});
	let demoWheel;
	function forwardDemoWheel(event) {
		if (!popupLenis || !event.cancelable || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey) return;
		const { deltaX, deltaY, deltaMode } = event;
		if (Math.abs(deltaX) >= Math.abs(deltaY)) return;

		// Keep the gesture inside the first scrollable ancestor that has room.
		for (const node of event.composedPath()) {
			if (node.nodeType !== 1) continue;
			const max = node.scrollHeight - node.clientHeight;
			if (max <= 0) continue;
			const overflow = node.ownerDocument.defaultView.getComputedStyle(node).overflowY;
			if (overflow === 'hidden' || overflow === 'clip') continue;
			if (overflow === 'visible' && node !== node.ownerDocument.scrollingElement) continue;
			if (deltaY > 0 ? node.scrollTop < max - 0.5 : node.scrollTop > 0.5) return;
		}

		// Feed the existing Lenis wheel handler so its pending target survives.
		event.preventDefault();
		dialog.dispatchEvent(new WheelEvent('wheel', { deltaX, deltaY, deltaMode, cancelable: true }));
	}
	function prepareDetailDemos() {
		syncViewerMode();
		demoWheel = new AbortController();
		const { signal } = demoWheel;
		detailContent.querySelectorAll('.detail_ui_demo').forEach((demo) => {
			const frame = demo.querySelector('iframe');
			// During inertia Lenis CSS disables iframe hit testing. Keep the
			// surrounding device on Lenis, and accessible demos interactive.
			demo.removeAttribute('data-lenis-prevent');
			frame.addEventListener('load', () => {
				const doc = frame.contentDocument;
				frame.style.pointerEvents = doc && doc.URL !== 'about:blank' ? 'auto' : '';
				if (!doc || doc.URL === 'about:blank') return;
				doc.defaultView.addEventListener('wheel', forwardDemoWheel, { passive: false, signal });
			}, { signal });
			const phone = demo.closest('.detail_ui_case').querySelector('.detail_ui_phone');
			frame.parentElement.style.width = phone.offsetWidth + 'px';
			frame.parentElement.style.aspectRatio = phone.offsetWidth + ' / ' + phone.offsetHeight;
			demoResize.observe(phone);
			demoResize.observe(frame.parentElement);
			if (!demo.hidden) demoLoader.observe(demo);
		});
	}
	let releaseAccordion;
	let releaseTabs;
	const deliveryObserver = new IntersectionObserver(entries => {
		for (const { target, intersectionRatio } of entries) {
			if (intersectionRatio < .2 || !dialog.open || !target.offsetWidth) target.pause();
		}
	}, { root: dialog, threshold: .2 });
	// 화면에 들어온 사례만 한 번 재생한다. 실제 키보드 초점은 이동하지 않는다.
	const caseObserver = new IntersectionObserver(entries => {
		for (const entry of entries) {
			if (entry.intersectionRatio >= .45) entry.target.classList.add('is_showing');
			else if (!entry.isIntersecting) entry.target.classList.remove('is_showing');
		}
	}, { root: dialog, threshold: [0, .45] });
	detailContent.addEventListener('click', event => {
		const button = event.target.closest('.focus_tools button');
		if (!button) return;
		const item = button.closest('.focus_case');
		item.classList.remove('is_showing');
		void item.offsetWidth;
		item.classList.add('is_showing');
	});
	const processObserver = new IntersectionObserver(entries => {
		for (const entry of entries) {
			if (!entry.isIntersecting) continue;
			entry.target.classList.add('is_tracing');
			processObserver.unobserve(entry.target);
		}
	}, { root: dialog, threshold: .15 });
	detailContent.addEventListener('click', event => {
		const flow = event.target.closest('.branch_flow button')?.closest('.branch_flow');
		if (!flow) return;
		flow.classList.remove('is_tracing');
		void flow.offsetWidth;
		flow.classList.add('is_tracing');
	});
	function stopDetailMedia() {
		releaseAccordion?.();
		releaseAccordion = null;
		releaseTabs?.();
		releaseTabs = null;
		processObserver.disconnect();
		caseObserver.disconnect();
		deliveryObserver.disconnect();
		demoTransitions.forEach(controller => controller.abort());
		demoResize.disconnect();
		demoLoader.disconnect();
		demoWheel?.abort();
		detailContent.querySelectorAll(detailVideoSelector).forEach((video) => {
			video.pause();
			const player = video.closest(detailPlayerSelector);
			clearTimeout(detailVideoTimers.get(player));
			detailVideoFeedback.get(player)?.cancel();
		});
		detailContent.querySelectorAll('.detail_ui_demo').forEach((demo) => {
			demo.querySelector('iframe')?.removeAttribute('src');
		});
	}
	detailContent.addEventListener('play', (event) => {
		if (!event.target.matches(detailVideoSelector)) return;
		detailContent.querySelectorAll(detailVideoSelector).forEach((video) => {
			if (video !== event.target) video.pause();
		});
	}, true);
	document.addEventListener('visibilitychange', () => {
		if (document.hidden) detailContent.querySelectorAll(detailVideoSelector).forEach((video) => video.pause());
	});
	document.addEventListener('visibilitychange', () => projectPopup.pause(document.hidden || paused));
	// Site-specific configuration and Lenis adapter stay outside the scrollbar module.
	/* ---------------------------------------------------------------------------------
		스크롤바 연결
	--------------------------------------------------------------------------------- */
	window.portfolioScrollbars = createOverlayScrollbars({
		visibility: 'auto',
		autoHideDelay: 1000,
		minThumbSize: 32,
		edgeOffset: 6,
		trackSize: 10,
		axes: ['y', 'x'],
		onSeek({ target, axis, position }) {
			if (axis !== 'y') return false;
			const controller = target === document.scrollingElement ? lenis : target === dialog ? popupLenis : null;
			if (!controller) return false;
			controller.scrollTo(position, { immediate: true, force: true });
			return true;
		},
	});
	function destroyPopupScroll() {
		popupLenis?.destroy();
		popupLenis = null;
	}
	function syncPopupScroll() {
		destroyPopupScroll();
		if (dialog.open && window.Lenis && !paused && !document.body.classList.contains('detail_closing')) {
			popupLenis = new Lenis({
				wrapper: dialog,
				content: detailContent,
				eventsTarget: dialog,
				autoRaf: true,
				duration: 1.05,
				smoothWheel: true,
				overscroll: false,
				anchors: false,
			});
		}
	}
	document.addEventListener('portfolio:motion-change', () => {
		projectPopup.pause(paused);
		syncPopupScroll();
		if (dialog.open) lenis?.stop();
	});
	function showDialog(content, trigger, sharedState = null) {
		if (!sharedState) {
			projectPopup.restore();
			dialog.classList.remove('project_popup', 'is_expanded', 'is_morphing');
		}
		destroyPopupScroll();
		if (!dialog.open) dialog.classList.remove('is_presented');
		document.body.classList.remove('detail_closing');
		returnFocus = trigger || document.activeElement;
		stopDetailMedia();
		detailContent.replaceChildren(content);
		detailContent.querySelectorAll('.detail_process, .branch_flow').forEach(item => processObserver.observe(item));
		detailContent.querySelectorAll('.focus_case').forEach(item => caseObserver.observe(item));
		prepareDetailDemos();
		document.body.classList.add('locked', 'detail_open');
		lenis?.stop();
		if (sharedState)
			projectPopup.expand(sharedState).then(() => {
				if (dialog.open && dialog.classList.contains('is_expanded')) syncPopupScroll();
			});
		else {
			if (!dialog.open) dialog.showModal();
			syncPopupScroll();
		}
		detailContent.focus({ preventScroll: true });
		dialog.scrollTop = 0;
		detailContent.querySelectorAll('.delivery_preview video').forEach(video => deliveryObserver.observe(video));
		releaseAccordion = window.PortfolioAccordion.mount(detailContent);
		releaseTabs = window.PortfolioTabs.mount(detailContent, {
			scroller: dialog,
			scrollAnchor(distance, immediate) {
				if (!popupLenis) return false;
				// 같은 위치를 다시 선택해도 이전 휠의 목표와 속도를 먼저 버린다.
				popupLenis.reset();
				popupLenis.resize();
				popupLenis.scrollTo(dialog.scrollTop + distance, { immediate });
				return true;
			},
			onShow(panel) {
				// 포스터는 유지하고 처음 선택한 탭의 영상만 미리 준비한다.
				const video = panel.querySelector('.detail_ui_phone video[preload="none"]');
				if (video) video.preload = 'metadata';
			},
			beforeHide(panel) {
				panel.querySelectorAll('video').forEach(video => {
					video.pause();
					if (video.readyState > 0) video.currentTime = 0;
					const player = video.closest(detailPlayerSelector);
					if (!player) return;
					player.classList.remove('has_started');
					resetVideoFeedback(player);
					syncDetailVideo(video);
				});
			}
		});
		// Flush the transparent initial backdrop, then blend it in on the next frame.
		getComputedStyle(dialog, '::backdrop').backgroundColor;
		requestAnimationFrame(() => {
			if (dialog.open && !document.body.classList.contains('detail_closing')) dialog.classList.add('is_presented');
		});
	}
	function openProject(index, trigger) {
		const template = document.getElementById('project_detail_' + index);
		if (!(template instanceof HTMLTemplateElement)) return;
		const content = template.content.cloneNode(true);
		const heading = content.querySelector('[data-detail-title]');
		const mediaSlot = content.querySelector('.project_detail_media');
		if (!heading || !mediaSlot) return;
		heading.id = 'detail-title';
		dialog.setAttribute('aria-labelledby', heading.id);
		const fromCard = !dialog.open && trigger?.matches('.project_link');
		const sharedState = fromCard ? projectPopup.prepare(trigger) : null;
		const poster = sharedState?.image || mediaSlot.querySelector('img');
		if (poster?.src) mediaSlot.style.setProperty('--detail-poster', 'url("' + new URL(poster.src, document.baseURI).href + '")');
		if (sharedState) mediaSlot.replaceChildren();
		showDialog(content, trigger || returnFocus, sharedState);
		if (!sharedState) dialog.classList.add('project_popup', 'is_expanded');
	}
	/* ---------------------------------------------------------------------------------
		프로젝트 수행 이력 PDF
	--------------------------------------------------------------------------------- */
	const historyDialog = $('#project-history-dialog');
	const historyPanel = historyDialog.querySelector('.project_history_panel');
	const historyViewer = historyDialog.querySelector('.project_history_viewer');
	const historyClose = historyDialog.querySelector('.project_history_close');
	let historyAnimation = null,
		historyClosing = false,
		historyTrigger = null;
	function openProjectHistory(trigger) {
		if (externalViewer.matches) {
			window.open(historyViewer.dataset.src.split('#')[0], '_blank', 'noopener');
			return;
		}
		if (historyDialog.open) return;
		historyTrigger = trigger;
		historyClosing = false;
		document.body.classList.add('locked', 'project_history_open');
		lenis?.stop();
		historyDialog.showModal();
		historyPanel.focus({ preventScroll: true });
		if (!historyViewer.hasAttribute('src')) historyViewer.src = historyViewer.dataset.src;
		if (!motionPreference.matches) {
			historyAnimation = historyPanel.animate([{ transform: 'translateX(100%)' }, { transform: 'translateX(0)' }], {
				duration: 850,
				easing: 'cubic-bezier(.76,0,.24,1)',
			});
		}
	}
	async function closeProjectHistory() {
		if (!historyDialog.open || historyClosing) return;
		historyClosing = true;
		const from = getComputedStyle(historyPanel).transform;
		historyAnimation?.cancel();
		document.body.classList.remove('project_history_open');
		if (!motionPreference.matches) {
			historyAnimation = historyPanel.animate([{ transform: from }, { transform: 'translateX(100%)' }], {
				duration: 650,
				easing: 'cubic-bezier(.76,0,.24,1)',
				fill: 'forwards',
			});
			try {
				await historyAnimation.finished;
			} catch {
				/* Closed externally. */
			}
		}
		historyDialog.close();
	}
	$('#all-projects').addEventListener('click', (event) => openProjectHistory(event.currentTarget));
	historyClose.addEventListener('click', closeProjectHistory);
	historyDialog.addEventListener('cancel', (event) => {
		event.preventDefault();
		closeProjectHistory();
	});
	historyDialog.addEventListener('close', () => {
		historyAnimation?.cancel();
		historyAnimation = null;
		historyClosing = false;
		document.body.classList.remove('locked', 'project_history_open');
		if (!paused) lenis?.start();
		historyTrigger?.focus({ preventScroll: true });
	});
	document.addEventListener('portfolio:motion-change', () => {
		if (historyDialog.open) lenis?.stop();
		if (motionPreference.matches) historyAnimation?.finish();
	});

	function closeDetail() {
		destroyPopupScroll();
		stopDetailMedia();
		projectPopup.close();
	}
	$('.detail_close').addEventListener('click', closeDetail);
	dialog.addEventListener('cancel', (event) => {
		event.preventDefault();
		closeDetail();
	});
	dialog.addEventListener('click', (event) => {
		if (event.target !== dialog) return;
		const r = dialog.getBoundingClientRect();
		if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) closeDetail();
	});
	dialog.addEventListener('close', () => {
		destroyPopupScroll();
		stopDetailMedia();
		projectPopup.restore();
		dialog.classList.remove('is_presented');
		document.body.classList.remove('locked', 'detail_open', 'detail_closing');
		lenis?.start();
		returnFocus?.focus({ preventScroll: true });
	});

	/* ---------------------------------------------------------------------------------
		이메일 - 토스트
	--------------------------------------------------------------------------------- */
	let toastTimer;
	function toast(text) {
		$('.toast').textContent = text;
		$('.toast').classList.add('visible');
		clearTimeout(toastTimer);
		toastTimer = setTimeout(() => $('.toast').classList.remove('visible'), 3500);
	}
	$$('[data-copy-email]').forEach(button => button.addEventListener('click', async () => {
		const email = button.closest('.footer_info').querySelector('span:not(.brand)')?.textContent.trim() || button.textContent.trim();
		try {
			await navigator.clipboard.writeText(email);
			toast('이메일 주소를 복사했습니다.');
		} catch {
			toast(email);
		}
	}));

	/* ---------------------------------------------------------------------------------
		커스텀 커서
	--------------------------------------------------------------------------------- */
	const cursor = $('#cursor'),
		ring = $('.cursor_ring'),
		dot = $('.cursor_dot'),
		cursorLabel = $('.cursor_label');
	// Keep the cursor above modal dialogs in the browser's top layer.
	// Mount inside the active modal so it also belongs to its non-inert subtree.
	if (cursor.showPopover) cursor.setAttribute('popover', 'manual');
	function syncCursorLayer() {
		const opened = [...document.querySelectorAll('dialog[open]')];
		const host = opened.at(-1) || document.body;
		if (cursor.parentElement !== host) {
			if (cursor.matches(':popover-open')) cursor.hidePopover();
			host.appendChild(cursor);
		}
		if (cursor.showPopover && document.documentElement.classList.contains('cursor_enabled') && !cursor.matches(':popover-open')) cursor.showPopover();
	}
	const cursorDialogObserver = new MutationObserver(() => {
		syncCursorLayer();
		refreshCursorTarget();
	});
	cursorDialogObserver.observe(navigation, { attributes: true, attributeFilter: ['aria-hidden'] });
	document.querySelectorAll('dialog').forEach((modal) => cursorDialogObserver.observe(modal, { attributes: true, attributeFilter: ['open'] }));
	let mouseX = -150,
		mouseY = -150,
		ringX = -150,
		ringY = -150,
		cursorFrame = 0,
		cursorTime = 0;
	// Embedded documents own their pointer events, including the browser PDF viewer.
	const isEmbedded = (target) => target === historyPanel || target?.matches?.('iframe, embed, object');
	function renderCursor(time) {
		cursorFrame = 0;
		if (!finePointer.matches || document.hidden) return;
		const elapsed = cursorTime ? Math.min(time - cursorTime, 64) : 1000 / 60;
		cursorTime = time;
		const factor = paused ? 1 : 1 - Math.pow(0.8, elapsed / (1000 / 60));
		ringX += (mouseX - ringX) * factor;
		ringY += (mouseY - ringY) * factor;
		ring.style.transform = `translate3d(${ringX}px,${ringY}px,0)`;
		dot.style.transform = cursor.classList.contains('arrow') ? ring.style.transform : `translate3d(${mouseX}px,${mouseY}px,0)`;
		cursorLabel.style.transform = `translate3d(${ringX}px,${ringY}px,0)`;
		if (Math.abs(ringX - mouseX) + Math.abs(ringY - mouseY) > 0.1) cursorFrame = requestAnimationFrame(renderCursor);
	}
	window.addEventListener(
		'pointermove',
		(event) => {
			if (!heroVideo.ready || document.documentElement.classList.contains('intro_pending') || !finePointer.matches || event.pointerType === 'touch')
				return;
			if (isEmbedded(event.target)) return hideCursor();
			if (!document.body.classList.contains('cursor_visible')) {
				ringX = event.clientX;
				ringY = event.clientY;
				cursorTime = 0;
			}
			if (!cursorFrame) cursorTime = 0;
			document.documentElement.classList.remove('cursor_pending');
			document.documentElement.classList.add('cursor_enabled');
			document.body.classList.add('cursor_visible');
			syncCursorLayer();
			mouseX = event.clientX;
			mouseY = event.clientY;
			if (!cursorFrame) cursorFrame = requestAnimationFrame(renderCursor);
		},
		{ passive: true },
	);
	function accordionAction(summary) {
		return summary.parentElement.classList.contains('is_expanded') ? 'close' : 'open';
	}
	function updateCursorTarget(target) {
		if (isEmbedded(target)) return hideCursor();
		document.documentElement.classList.toggle('hero_cursor_active', !!target.closest('.hero'));
		const summary = target.closest('[data-accordion] > summary');
		const mode = summary ? accordionAction(summary) : target.closest('[data-cursor]')?.dataset.cursor;
		const label = ['open', 'close', 'view', 'copy'].includes(mode) ? mode : '';
		if (cursorLabel.textContent !== label) cursorLabel.textContent = label;
		cursor.classList.toggle('has_label', !!label);
		cursor.classList.toggle('hover', !!target.closest('a, button:enabled, [role="button"], label, summary, [data-cursor]'));
		cursor.classList.toggle('reload', mode === 'reload');
		cursor.classList.toggle('drag', mode === 'drag');
		cursor.classList.toggle('arrow', mode === 'up' || mode === 'down');
		cursor.classList.toggle('arrow_down', mode === 'down');
		if (!cursorFrame) cursorFrame = requestAnimationFrame(renderCursor);
	}
	let targetFrame = 0;
	function refreshCursorTarget() {
		if (targetFrame || !finePointer.matches || mouseX < 0) return;
		targetFrame = requestAnimationFrame(() => {
			targetFrame = 0;
			updateCursorTarget(document.elementFromPoint(mouseX, mouseY) || document.body);
		});
	}
	document.addEventListener('pointerover', (event) => {
		if (event.pointerType !== 'touch') updateCursorTarget(event.target);
	});
	document.addEventListener('click', refreshCursorTarget, true);
	document.addEventListener('scroll', refreshCursorTarget, { capture: true, passive: true });
	document.addEventListener('transitionend', (event) => {
		if (event.propertyName === 'clip-path' || event.propertyName === 'visibility') refreshCursorTarget();
	});
	document.addEventListener('pointerdown', (event) => {
		if (event.pointerType === 'touch' || event.button !== 0 || !finePointer.matches) return;
		cursor.classList.add('pressed');
		cursor.classList.toggle('dragging', cursor.classList.contains('drag'));
	});
	const releaseCursor = () => cursor.classList.remove('dragging', 'pressed');
	window.addEventListener('pointerup', releaseCursor);
	window.addEventListener('pointercancel', releaseCursor);
	const hideCursor = () => {
		document.body.classList.remove('cursor_visible');
		document.documentElement.classList.remove('cursor_enabled');
		if (cursor.matches(':popover-open')) cursor.hidePopover();
		releaseCursor();
		cancelAnimationFrame(cursorFrame);
		cancelAnimationFrame(targetFrame);
		cursorFrame = cursorTime = targetFrame = 0;
		mouseX = mouseY = -150;
	};
	document.addEventListener('pointerout', (event) => {
		if (event.pointerType !== 'touch' && (!event.relatedTarget || isEmbedded(event.relatedTarget))) hideCursor();
	}, true);
	window.addEventListener('portfolio:intro-complete', () => {
		hideCursor();
		// Keep the native pointer hidden until the first post-intro mouse move.
		document.documentElement.classList.add('cursor_pending');
	}, { once: true });
	window.addEventListener('blur', hideCursor);
	finePointer.addEventListener('change', hideCursor);
	document.addEventListener('visibilitychange', () => {
		if (document.hidden) hideCursor();
	});
	document.addEventListener('pointerleave', hideCursor);
	document.addEventListener('keydown', (event) => {
		if (event.key === 'Tab') hideCursor();
	});
})();
