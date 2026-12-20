/* ※ 분류구분(중분류 생략 가능) ※ */
/* #################################################################################
	대
################################################################################# */
/* ---------------------------------------------------------------------------------
	중
--------------------------------------------------------------------------------- */
/* 소 */

/* #################################################################################
	인트로 사전 준비
################################################################################# */
/* DOM 생성 전 인트로 상태와 비상 종료 타이머를 설정합니다. */
(() => {
	'use strict';
	history.scrollRestoration = 'manual';
	document.documentElement.classList.add('intro_pending');
	window.introWatchdog = setTimeout(() => {
		if (window.finishPortfolioIntro) window.finishPortfolioIntro();
		else {
			document.documentElement.classList.remove('intro_pending');
			document.getElementById('intro-splash')?.remove();
			window.dispatchEvent(new Event('portfolio:intro-complete'));
		}
	}, 8000);
})();
