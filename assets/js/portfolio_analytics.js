(() => {
	const id = document.querySelector('meta[name="ga4-measurement-id"]')?.content.trim();
	const supportedHost = location.origin === 'https://seojinseok-portfolio.github.io' ||
		['localhost', '127.0.0.1'].includes(location.hostname);
	if (!supportedHost || !/^G-[A-Z0-9]+$/.test(id)) return;

	const dialog = document.getElementById('detail-dialog');
	const historyDialog = document.getElementById('project-history-dialog');
	const sections = [...document.querySelectorAll('#home, #works, #labs, #about')];
	const debug = location.origin !== 'https://seojinseok-portfolio.github.io';
	const seenSections = new Set();
	let projectId;
	let active;
	let sampledAt = 0;
	let duration = 0;

	function send(name, params) {
		window.gtag('event', name, params);
	}

	function demoId(frame) {
		return frame.dataset.demoSrc.split('/').pop().replace(/\.html$/, '');
	}

	function visibleHeight(element) {
		const rect = element.getBoundingClientRect();
		return Math.min(rect.bottom, innerHeight) - Math.max(rect.top, 0);
	}

	function currentContent() {
		if (document.hidden || historyDialog.open) return;
		if (dialog.open) {
			if (!projectId) return;
			const demo = [...dialog.querySelectorAll('.detail_ui_demo[data-analytics-demo]:not([hidden])')]
				.find(element => !element.closest('[hidden], [inert]') &&
					getComputedStyle(element).visibility === 'visible' && visibleHeight(element) >= 80);
			if (demo) return { content_id: 'demo_' + demo.dataset.analyticsDemo, project_id: projectId, content_type: 'demo' };
			return { content_id: projectId, project_id: projectId, content_type: 'project' };
		}
		const section = sections.reduce((best, element) => visibleHeight(element) > visibleHeight(best) ? element : best, sections[0]);
		if (visibleHeight(section) < 80) return;
		return { content_id: section.id, content_type: 'section' };
	}

	function flushDuration() {
		if (active && duration >= 250) send('content_dwell', { ...active, dwell_ms: Math.round(duration) });
		duration = 0;
	}

	function sample(next) {
		const now = performance.now();
		if (active) duration += Math.min(now - sampledAt, 1500);
		sampledAt = now;
		if (active?.content_id !== next?.content_id || active?.project_id !== next?.project_id) {
			flushDuration();
			active = next;
		}
		if (duration >= 15000) flushDuration();
		if (next?.content_type === 'section' && !seenSections.has(next.content_id)) {
			seenSections.add(next.content_id);
			send('section_view', { section_id: next.content_id });
		}
	}

	function startAnalytics() {
		window.dataLayer = window.dataLayer || [];
		window.gtag = function () { window.dataLayer.push(arguments); };
		window.gtag('consent', 'default', {
			ad_storage: 'denied',
			ad_user_data: 'denied',
			ad_personalization: 'denied'
		});
		window.gtag('js', new Date());
		window.gtag('config', id, {
			allow_google_signals: false,
			allow_ad_personalization_signals: false,
			send_page_view: false,
			page_location: location.origin + location.pathname,
			page_referrer: document.referrer ? new URL(document.referrer).origin : '',
			...(debug ? { debug_mode: true } : {})
		});
		send('page_view');
		const script = document.createElement('script');
		script.async = true;
		script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
		document.head.append(script);
		sample(currentContent());
		setInterval(() => sample(currentContent()), 1000);
	}

	window.PortfolioAnalytics = {
		projectOpen(index) {
			projectId = 'proj_' + index;
			send('project_open', { project_id: projectId });
			sample(currentContent());
		},
		demoOpen(frame, mode) {
			const slug = demoId(frame);
			if (mode === 'iframe') frame.closest('.detail_ui_demo').dataset.analyticsDemo = slug;
			send('demo_open', { project_id: projectId, demo_id: slug, demo_mode: mode });
		},
		projectClick(action) {
			send('portfolio_click', { action_id: action, project_id: projectId });
		}
	};

	document.getElementById('all-projects').addEventListener('click', () => {
		send('portfolio_click', { action_id: 'project_history_pdf' });
	});
	document.addEventListener('visibilitychange', () => {
		sample(currentContent());
	});
	window.addEventListener('pagehide', () => {
		sample(undefined);
	});

	startAnalytics();
})();
