// 포트폴리오 전용. 원본의 noUiSlider, 눈금 버튼, 패닝 팝업 및 필터 로직을 유지한다.
(() => {
	// 시연용 패널 전환만 교체하고 원본의 드래그와 높이 계산은 유지한다.
	const pan = stLayer.panning;
	let currentSheet;
	pan.close = (target, callback) => {
		const sheet = $(target).closest('.layer-panning')[0];
		if (!sheet || sheet !== currentSheet) return;
		currentSheet = null;
		const panel = sheet.querySelector('.layer-layer');
		sheet.inert = true;
		sheet.classList.remove('ani');
		$(sheet).find('.el-bottom-area').removeClass('fixed');
		$(panel).removeClass('expand in-mvmt').removeAttr('style');
		$('.layout, .layout .container').attr('aria-hidden', 'false');
		Promise.allSettled(panel.getAnimations().map(a => a.finished)).then(() => {
			if (sheet !== currentSheet) {
				sheet.classList.remove('active');
				panel.querySelector('.layer-container').scrollTop = 0;
			}
		});
		callback?.();
	};
	pan.open = (target, callback) => {
		const next = target && $(target)[0];
		if (currentSheet === next) return;
		if (currentSheet) pan.close(currentSheet);
		if (!next) return;
		currentSheet = next;
		next.inert = false;
		next.classList.add('active');
		const panel = next.querySelector('.layer-layer');
		void panel.offsetHeight;
		next.classList.add('ani');
		pan.fold($(panel));
		$(next).find('.el-bottom-area').addClass('fixed');
		next.querySelector('[data-wai-focus="start"]')?.focus({preventScroll:true});
		callback?.();
	};
	document.querySelectorAll('.btn-layer-panning').forEach(btn => btn.title = '팝업 펼치기 또는 접기');
	const minutes = [5, 10, 15, 30, 60];
	msRuler(minutes.length, 3, minutes);
	const slider = document.querySelector('#slider').noUiSlider;
	const ruler = document.querySelector('.ms-ruler');
	const handle = document.querySelector('.noUi-handle');
	const bars = [...ruler.querySelectorAll('.bar')];
	// 원본 720 × 1600 지도 샘플에 인쇄된 마커에 원본 상세 팝업을 연결한다.
	// 각 핀의 원 중심 좌표와 시연용 개수. 빈 핀은 단일 지점으로 표시한다.
	const pins = [
		[[190,656,4],[426,651,17],[608,747,2],[251,960,6],[481,920,30]],
		[[234,606,7,true],[402,522,1],[464,621,12],[144,842,8],[590,788,1],[528,897,25,true]],
		[[99,899,12,true],[228,575,1,true],[270,615,3],[531,442,1,true],[550,745,1,true],[499,956,1]]
	];
	const maps = pins.map((points, index) => {
		const n = index + 1;
		const layer = document.createElement('div');
		layer.className = 'sample-layer';
		const img = new Image();
		img.alt = '';
		img.src = '../../mobile_app/page/template/image/temp_map' + n + '.png';
		layer.append(img);
		points.forEach(([x, y, count, solid], i) => {
			const button = document.createElement('button');
			button.type = 'button';
			button.dataset.count = count;
			button.className = index === 0 ? 'cluster' : solid ? 'solid' : 'outlined';
			button.style.left = x / 720 * 100 + '%';
			button.style.top = y / 1600 * 100 + '%';
			const action = index === 0 ? '지도 확대' : count === 1 ? '상세 보기' : '목록 보기';
			button.setAttribute('aria-label', count + '건, ' + action);
			if (index === 0) button.style.width = button.style.height = [16,22,14,16,31][i] + 'cqw';
			button.onclick = () => {
				if (index === 0) {
					pan.open(null);
					settle(3);
				} else if (count === 1) {
					document.getElementById('temp100').click();
				} else {
					pan.open('#tempPop20');
				}
			};
			layer.append(button);
		});
		return document.querySelector('#map').appendChild(layer);
	});
	ruler.insertAdjacentHTML('afterend', `<svg class="profile" aria-hidden="true">
		<defs><linearGradient id="line" gradientUnits="userSpaceOnUse" x1="0" x2="100%">
			<stop stop-color="#ff9954"/><stop offset=".52" stop-color="#ff4074"/><stop offset="1" stop-color="#9760e5"/>
		</linearGradient></defs>
		<path fill="white"/><path stroke="url(#line)" stroke-width="3" fill="none"/>
	</svg>`);
	const [fill, edge] = document.querySelectorAll('.profile path');
	const clamp = n => Math.max(0, Math.min(1, n));
	let current = 3, animation, selected;
	function paint(level) {
		current = level;
		const w = ruler.clientWidth;
		const cx = w * (level - .55) / 5;
		// 원본 104px 너비의 홈을 기준으로 선과 각 눈금이 같은 높이 함수를 사용한다.
		function depth(x) {
			const t = clamp(1 - Math.abs(x - cx) / 52);
			// 원본 볼 이미지처럼 바닥은 넓고 완만하게, 양쪽 어깨는 수평으로 연결한다.
			const u = t + .34 * t * (1 - t);
			return 26 * u * u * (3 - 2 * u);
		}
		let path = 'M0 ' + (1.5 + depth(0));
		for (let x = Math.max(1, Math.floor(cx - 52)); x <= Math.min(w, Math.ceil(cx + 52)); x++) {
			path += 'L' + x + ' ' + (1.5 + depth(x)).toFixed(2);
		}
		edge.setAttribute('d', path + 'H' + w);
		fill.setAttribute('d', path + 'H' + w + 'V-3H0Z');
		bars.forEach((bar, i) => {
			bar.style.top = (2 + depth((i + .5) * w / bars.length)) + 'px';
		});
		const closest = Math.round(level);
		if (selected !== closest) {
			selected = closest;
			rulerSet(closest);
			timeSet(closest);
		}
		handle.setAttribute('aria-valuetext', minutes[closest - 1] + '분');
		// 시간 범위가 넓어지면 축척이 다른 부산 지도 샘플로 이어진다.
		maps.forEach((layer, i) => {
			layer.inert = i !== (level < 2.5 ? 2 : level < 3.5 ? 1 : 0);
			const scale = 1 + Math.max(0, [5, 4, 3][i] - level) * .28;
			layer.style.transform = 'translate(-50%, -50%) scale(' + scale + ')';
			layer.style.setProperty('--pin-size', (i === 0 ? 15 : 12) / scale + 'px');
			layer.style.opacity = i === 0 ? 1 : clamp((i === 1 ? 4 : 3) - level);
		});
	}
	function settle(target) {
		cancelAnimationFrame(animation);
		const from = current, start = performance.now();
		const dest = Math.min(5, Math.max(1, target));
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) return slider.set(dest, false);
		function step(now) {
			const ratio = clamp((now - start) / 240);
			slider.set(from + (dest - from) * (1 - (1 - ratio) ** 3), false);
			if (ratio < 1) animation = requestAnimationFrame(step);
		}
		animation = requestAnimationFrame(step);
	}
	// 트랙 탭은 기본 즉시 이동 대신 시간 버튼과 같은 보간을 사용한다.
	const track = document.querySelector('.ms-slider');
	function tapRuler(event) {
		if (event.target.closest('.noUi-touch-area') || event.button > 0) return;
		event.preventDefault();
		event.stopPropagation();
		const x = event.clientX;
		const rect = ruler.getBoundingClientRect();
		settle(Math.round((x - rect.left) / rect.width * minutes.length + .55));
	}
	// Touch drags can start anywhere along the track, even during a snap.
	let drag;
	function rulerTouch(event) {
		if (!drag && event.type !== 'touchstart') return;
		event.stopPropagation();
		if (event.cancelable) event.preventDefault();
		if (event.type === 'touchstart' && !drag) {
			const touch = event.changedTouches[0];
			cancelAnimationFrame(animation);
			drag = { id: touch.identifier, x: touch.clientX, value: current };
			return;
		}
		const touch = [...event.changedTouches].find(point => point.identifier === drag.id);
		if (!touch) return;
		const rect = ruler.getBoundingClientRect();
		const delta = touch.clientX - drag.x;
		const value = (touch.clientX - rect.left) / rect.width * minutes.length + .5;
		if (event.type === 'touchmove') {
			if (Math.abs(delta) > 3) drag.moved = true;
			if (drag.moved) slider.set(value, false);
			return;
		}
		settle(Math.round(event.type === 'touchcancel' ? drag.value : drag.moved ? current : value));
		drag = null;
	}
	for (const type of ['touchstart', 'touchmove', 'touchend', 'touchcancel']) {
		track.addEventListener(type, rulerTouch, {capture: true, passive: false});
	}
	for (const type of ['mousedown', 'MSPointerDown']) {
		track.addEventListener(type, tapRuler, {capture: true, passive: false});
	}
	slider.off('update');
	slider.updateOptions({step: .001, animate: false}, false);
	slider.on('update', (values, index, raw) => paint(raw[index]));
	slider.on('start', () => cancelAnimationFrame(animation));
	slider.on('change', () => settle(Math.round(current)));
	$('.ms-ruler .btn.number').off('click').on('click', function () { settle(Number(this.dataset.target)); });
	handle.setAttribute('aria-label', '이동 시간');
	handle.addEventListener('keydown', e => {
		const next = {ArrowRight: selected + 1, ArrowUp: selected + 1, ArrowLeft: selected - 1, ArrowDown: selected - 1, Home: 1, End: 5};
		if (!Object.hasOwn(next, e.key)) return;
		e.preventDefault();
		e.stopImmediatePropagation();
		settle(next[e.key]);
	}, true);
	window.addEventListener('resize', () => paint(current));
})();
