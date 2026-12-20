/* v1.0 | 2025-08-22 */

/*
	※ 주석가이드
	줄간격 = 대/중/소 : 3/2/1 (*중분류 생략 가능)
*/
/* #################################################################################
	대분류
################################################################################# */
/* -----------------------------------------
	중분류
----------------------------------------- */
/* 소분류 */
//기타

/* #################################################################################
	테스트용임시소스
################################################################################# */
var ui_testMode = false; // 테스트모드(배포시 false)
if (ui_testMode == true) console.log('ui_testMode: ' + ui_testMode);

/* #################################################################################
	초기이벤트
################################################################################# */
$(window).on('load', function () {
	uiSetup.reload();
});

// $(window).on('scroll', function() {
// 	stSelect.close();
// });

// $(document).ready(function(){
// 	if( $('.layout').find('[data-mvmtTitle="contents"]').length > 0 ){
// 		$('.header').find('.header-titl').attr('data-mvmtTitle', 'header')
// 	}
// })

var uiSetup = (function () {
	return {
		init: function () {},
		reload: function () {
			stLayout.init();
			stInput.init();
			stRange.singleSlider();
			stRange.doubleSlider();
			stSelect.init();
			stRolldate.init();
			stAccordion.init();
		},
	};
})();

/* #################################################################################
	Layout #레이아웃
################################################################################# */
var stLayout = (function () {
	return {
		init: function () {
			var $layout = $('.layout');
			var $header = $('.layout .header');
			var $contentFrame = $('.layout .content-frame');
			var $contentsBottomArea = $('.layout .contents-bottom-area');

			var headerH = $header.outerHeight();

			var contenstBottomH = $contentsBottomArea.outerHeight();

			$contentFrame.css({
				'padding-top': headerH,
				'padding-bottom': contenstBottomH,
				// 'padding-top' : 'calc('+ headerH + 'px + env(safe-area-inset-top))',
				// 'padding-bottom' : 'calc('+ contenstBottomH + 'px + env(safe-area-inset-bottom))'
			});

			$contentsBottomArea.css({
				'margin-top': -contenstBottomH,
			});

			// bg-gray
			var containerLyType = $('.content-frame:visible').attr('data-layout');
			var layoutClassMap = {
				'bg-gray01': 'bg-gray01',
				'bg-gray02': 'bg-gray02',
			};

			$layout.removeClass(Object.values(layoutClassMap).join(' ')); // 기존 클래스 제거
			$header.removeClass(Object.values(layoutClassMap).join(' ')); // 기존 클래스 제거

			if (containerLyType && layoutClassMap[containerLyType]) {
				// 해당 layout이 존재하면 클래스 추가
				var _layoutClass = layoutClassMap[containerLyType];
				$header.addClass(_layoutClass);
				$layout.addClass(_layoutClass);
			}
		},
		scroll: function () {
			// 스크롤인터렉션
			var $header = $('.layout .header');
			var scrT = $(window).scrollTop();

			// 일반페이지 헤더고정
			if (scrT > 0) {
				$header.addClass('fixed');
			} else {
				$header.removeClass('fixed');
			}

			// 인터렉션타이틀
			var $mvmtTitle = $('.layout').find('[data-mvmtTitle]');
			var spotTitleMvmt = null;

			if ($mvmtTitle.length > 0) {
				var $mvmtTitleHeader = $header.find('[data-mvmtTitle="header"]');
				var $mvmtTitleContents = $('.layout').find('[data-mvmtTitle="contents"]');
				var spotRange = $header.outerHeight() / 2;
				spotTitleMvmt = $mvmtTitleContents.offset().top - spotRange;

				if (scrT > spotTitleMvmt) {
					if (ui_testMode == true) console.log('인터렉션헤더 노출');

					$mvmtTitleHeader.addClass('mvmt');
				} else {
					if (ui_testMode == true) console.log('인터렉션헤더 숨김');

					$mvmtTitleHeader.removeClass('mvmt');
				}
			}

			// 테스트모드
			if (ui_testMode == true) {
				console.log('------------------------------------------');
				console.log('scrT : ' + scrT);
				console.log('spotTitleMvmt : ' + spotTitleMvmt);
			}

			// if( $header.is('.ty-shadow-black') == true ){// 페이지타이틀에 걸치면 header fixed

			// 	if( $('.layout').find('.el-titl-area .page-titl').length > 0 ){
			// 		var spotPoint = $('.layout').find('.el-titl-area .page-titl').offset().top - 40;

			// 	}else if( $('.layout').find('.board-list.ty-box .board-titl').length > 0 ){
			// 		var spotPoint = $('.layout').find('.board-list.ty-box .board-titl').offset().top - 40;

			// 	}else if( $('.layout').find('.policy-list.ty-box .page-titl').length > 0 ){
			// 		var spotPoint = $('.layout').find('.policy-list.ty-box .page-titl').offset().top - 40;
			// 	};

			// 	if( scrT > spotPoint ){
			// 		$header.addClass('fixed');
			// 	}else{
			// 		$header.removeClass('fixed');
			// 	};

			// }else{
			// 	// 일반페이지
			// 	if( scrT > 0 ){
			// 		$header.addClass('fixed');

			// 	}else{
			// 		$header.removeClass('fixed');
			// 	};
			// };
		},
	};
})();

$(window).on('scroll', function () {
	stLayout.scroll();
});

/* #################################################################################
	BodyScroll #바디스크롤
################################################################################# */
var stBodyScroll = (function () {
	return {
		lock: function () {
			$('body').addClass('scrlock');
			$('.header-wrap').attr('aria-hidden', true);
			$('.content-frame').attr('aria-hidden', true);
		},
		unlock: function () {
			$('body').removeClass('scrlock');
			$('.header-wrap').attr('aria-hidden', false);
			$('.content-frame').attr('aria-hidden', false);
		},
	};
})();

/* #################################################################################
	전체메뉴
################################################################################# */
var stTotalmenu = (function () {
	return {
		open: function (_target) {
			if (ui_testMode == true) console.log('전체메뉴 열기');

			var $tm = $(_target);
			var $tmContainer = $tm.find('.tm-container');

			if ($tm.hasClass('active') === true) return;
			if ($tm.attr('data-animation') == 'off') {
				$tm.addClass('active');
			} else {
				$tm.addClass('active');
				setTimeout(function () {
					$tm.addClass('ani');
				});
			}

			// 바디스크롤 제어
			stBodyScroll.lock();

			// 접근성
			$(_target).find('[data-wai-focus="start"]').attr('tabindex', -1).focus();
		},
		close: function (_target) {
			if (ui_testMode == true) console.log('전체메뉴 닫기');

			var $tm = $(_target).closest('.totalmenu');
			var $tmContainer = $tm.find('.tm-container');

			if ($tm.attr('data-animation') == 'off') {
				$tm.removeClass('active');

				// 바디스크롤 제어
				if ($('body').find('.sl-modal.active').length == 0) stBodyScroll.unlock();
			} else {
				// animation
				$tm.removeClass('ani');

				setTimeout(function () {
					$tm.removeClass('active');

					// 바디스크롤 제어
					if ($('body').find('.sl-modal.active').length == 0) stBodyScroll.unlock();
				}, 300); //.totalmenu-layer의 transition-duration 만큼 값 넣어서 사용
			}

			// 접근성
			$('.layout').find('.se-btn.btn-menu').focus();
		},
	};
})();

/* #################################################################################
	Input #인풋
################################################################################# */
/* 함수 */
var stInput = (function () {
	var stInputIsClear = false; // 인풋clear 체크용

	return {
		init: function () {
			$('.se-textfield').each(function () {
				var $this = $(this);
				var $input = $this.find('input');
				var $fake = $this.find('.input-fake span');

				// input 또는 input-fake 값 체크
				if (($input.length > 0 && $input.val().length > 0) || ($fake.length > 0 && $.trim($fake.text()).length > 0)) {
					$this.addClass('has-value');
				}

				// sp-formset-full 처리
				if ($this.closest('.sp-formset-full').length > 0) {
					var $formset = $this.closest('.sp-formset-full');
					var $allInputs = $formset.find('input');
					var $allFakes = $formset.find('.input-fake span');
					var hasVal = false;

					$allInputs.each(function () {
						if ($(this).val().length > 0) hasVal = true;
					});
					$allFakes.each(function () {
						if ($.trim($(this).text()).length > 0) hasVal = true;
					});

					if (hasVal) {
						$formset.addClass('has-value');
						$this.removeClass('has-value');
					}
				}
			});
		},
		focus: function () {
			stInputIsClear = true;
		},
		focusout: function () {
			stInputIsClear = false;
		},
		clear: function (_target) {
			var $input = $(_target);
			var $inputP = $input.closest('.se-textfield');
			var $inputClear = $inputP.find('.textfield-clear');

			$('.se-textfield').removeClass('clear');

			$inputP.removeClass('clear'); // 활성화된 인풋만 문구삭제버튼 활성화
			if (stInputIsClear == true) {
				if ($input.prop('readonly') || $input.prop('disabled')) return;

				if ($inputP.find('input').val().length > 0 && $inputClear.length > 0) {
					// 인풋에 값이 있고 문구삭제 버튼이 있을 때
					$inputP.addClass('clear');
				} else {
					$inputP.removeClass('clear');
				}

				// sp-formset-full 있는 경우 문구삭제버튼 활성화
				if ($input.closest('.sp-formset-full').length > 0 && $inputP.find('input').val().length > 0) {
					$inputP.closest('.sp-formset-full').find('.se-textfield').addClass('clear');
				}
			} else {
				$inputP.removeClass('clear');
			}
		},
		value: function (_target) {
			var $input = $(_target);
			var $inputP = $input.closest('.se-textfield');

			if ($input.val().length > 0) {
				$inputP.addClass('has-value');
			} else {
				$inputP.removeClass('has-value');
			}

			// sp-formset-full 있는 경우 value 확인
			if ($input.closest('.sp-formset-full').length > 0) {
				var $inputs = $input.closest('.sp-formset-full').find('input');
				var num = 0;

				$inputs.each(function () {
					num += Number($(this).val().length);
				});

				if (num > 0) {
					$input.closest('.sp-formset-full').addClass('has-value');
					$inputP.removeClass('has-value');
				} else {
					$input.closest('.sp-formset-full').removeClass('has-value');
					$inputP.removeClass('has-value');
				}
			}
		},
	};
})();

/* 이벤트 */
$(document).on('focus keydown keyup', '.se-textfield input', function () {
	var $this = $(this);
	setTimeout(function () {
		stInput.focus();
		stInput.clear($this);
		stInput.value($this);
	}, 60);
});

$(document).on('click', '.se-textfield .textfield-clear', function () {
	// sp-formset-full 있는 경우
	if ($(this).closest('.sp-formset-full').length > 0) {
		var inputnum = $(this).closest('.sp-formset-full').find('input').length;
		var clearnum = $(this).closest('.sp-formset-full').find('.textfield-clear').length;

		if (inputnum > clearnum) {
			$(this).closest('.sp-formset-full').find('input').val('');
			$(this).closest('.sp-formset-full').removeClass('has-value');
		}
	}

	$(this).closest('.se-textfield').find('input').val('');
	stInput.focusout();
	stInput.clear($(this));
	stInput.value($(this));
});

$(document).on('focusout', '.se-textfield .textfield-clear', function () {
	stInput.focusout();
	stInput.clear($(this));
});

// 인풋이외 영역 클릭시 문구삭제 버튼 숨김
$(document).on('click', function (e) {
	if (e.target.nodeName.toLowerCase() != 'input' && !$(e.target).hasClass('textfield-clear') && !$(e.target).hasClass('se-textfield')) {
		$('.se-textfield').removeClass('clear');
	}
});

/* #################################################################################
	프로세스폼요소 추가처리
################################################################################# */
// 프로세스폼요소
$(document).on('focus click', '.sp-formset-full input, .sp-formset-full textarea, .sp-formset-full button', function () {
	var $this = $(this);
	// if( $this.attr('data-actform-option') == 'trigger' ) return false

	$('body').find('.sp-formset-full.focus').removeClass('focus'); // 전역삭제

	if (!$this.prop('readonly') && !$this.prop('disabled')) {
		$this.closest('.sp-formset-full').addClass('focus');
	}
});

$(document).on('focusout', '.sp-formset-full input, .sp-formset-full textarea, .sp-formset-full button', function () {
	var $this = $(this);
	// if( $this.attr('data-actform-option') == 'trigger' ) return false

	var $formset = $this.closest('.sp-formset-full');
	var picker = $('body').find('.sl-modal.modal-picker.active');
	var select = $('body').find('.sl-modal.modal-select.active');

	// 포커스 아웃된 다음 타겟이 내부 폼 요소면 제거 안함
	setTimeout(function () {
		var activeEl = document.activeElement;
		var isStillInside = $(activeEl).closest('.sp-formset-full')[0] === $formset[0];

		if (!isStillInside) {
			if (picker.length === 0 && select.length === 0) {
				$formset.removeClass('focus');
			}
			// if (!picker.hasClass('ani') && !select.hasClass('ani')) {
			// 	$('.sp-formset-full').removeClass('focus');
			// }
		}
	}, 0);
});

/* #################################################################################
	swiper
################################################################################# */
/* 스와이퍼 공통 */

// 활성 슬라이드 제외 aria-hidden 처리
function updateAriaHidden(swiper) {
	var slides = swiper.slides;

	// 모든 슬라이드 aria-hidden 초기화
	$(slides).attr('aria-hidden', 'true');

	// 현재 활성 슬라이드만 aria-hidden="false"
	$(slides).each(function () {
		if ($(this).hasClass('swiper-slide-active')) {
			$(this).attr('aria-hidden', 'false');
		}
	});
}

// pagination 업데이트
function updatePaginationInfo(swiper) {
	var $swiperEl = $(swiper.el);
	var current = swiper.realIndex; // 0 기반 index
	var total = swiper.slides.length;

	// aria-label, info 텍스트 업데이트
	$swiperEl.find('.swiper-pagination').attr('aria-label', `총 ${total}개 슬라이드 중 ${current + 1}번째 슬라이드`);
	$swiperEl.find('.swiper-pagination-info').text(`총 ${total}개 슬라이드 중 ${current + 1}번째 슬라이드`);

	// bullet 활성화 상태 업데이트
	var $bullets = $swiperEl.find('.swiper-pagination-bullet');
	$bullets.removeClass('swiper-pagination-bullet-active');
	$bullets.eq(current).addClass('swiper-pagination-bullet-active');
}

var stSwipe;
function stSwiper(slide) {
	stSwipe = new Swiper(slide, {
		slidesPerView: 1,
		spaceBetween: 16,
		watchOverflow: true, // 슬라이드 1개일 때 스크롤 막힘
		a11y: {
			enabled: true,
			prevSlideMessage: '이전 슬라이드',
			nextSlideMessage: '다음 슬라이드',
		},
		navigation: {
			prevEl: slide + ' .swiper-button-prev',
			nextEl: slide + ' .swiper-button-next',
		},
		pagination: {
			el: slide + ' .swiper-pagination',
			clickable: true,
			// pagination bullet 한국어로 변경
			renderBullet: function (index, className) {
				return `<span class="${className}" role="button" aria-label="${index + 1}번째 슬라이드로 이동"></span>`;
			},
		},
		on: {
			init: function () {
				updateAriaHidden(this);
				updatePaginationInfo(this);
			},
			slideChange: function () {
				updateAriaHidden(this);
				updatePaginationInfo(this);
			},
			slideChangeTransitionEnd: function () {
				updateAriaHidden(this);
				updatePaginationInfo(this);
			},
			paginationUpdate: function () {
				updatePaginationInfo(this);
			},
		},
	});
}

/* #################################################################################
	메인화면
################################################################################# */
// main-foldcard의 height만큼 padding-bottom 설정
function updateBodyPadding() {
	var $foldcards = $('.main-foldcard');
	let padding = $foldcards.length * 72;

	// 열려있는 카드가 있으면 padding값 442px
	if ($('.main-foldcard-target.active').length > 0) {
		padding = 442;
	}

	$('.main-contents').css('padding-bottom', padding + 'px');
}

function mainInteraction() {
	stBodyScroll.lock(); // 스크롤막기
	updateBodyPadding(); // padding-bottom
	ui_chruchBgCvrt(); // 배경용img태그CSS전환
	mainSwiper('.main-swiper'); // my헌금 스와이퍼

	setTimeout(() => {
		$('.page-main').addClass('active');
		stBodyScroll.unlock();
	}, 500);

	// 스크롤 시 배너 z-index 조정
	$(window).scroll(function () {
		var rect = $('.main-user-info')[0].getBoundingClientRect();

		if (rect.top <= 64) {
			$('.main-banner').addClass('active');
		}
		if (rect.top >= 65) {
			$('.main-banner').removeClass('active');
		}
	});
}

$(document).on('click', '.se-btn.btn-fold-toggle', function () {
	var $target = $('.main-foldcard-target');
	$target.toggleClass('active');

	var isActive = $target.hasClass('active');
	$(this).attr('aria-expanded', isActive);

	if (isActive) {
		foldSwiper('.main-fold-swiper'); // 목표헌금 swiper 실행
	} else {
		// setTimeout(() => {
		// 	foldSwipe.slideTo(0, 0);
		// }, 100);
	}

	updateBodyPadding(); // 하단 padding값 조정
});

/* -----------------------------------------
	메인화면 스와이프
----------------------------------------- */
var mainSwipe;
var foldSwipe;

// 그래프 인터렉션
var updateGraph = (function (swiper) {
	return {
		varGraph: function (swiper) {
			// 1. 현재 활성화된 슬라이드 찾기
			var $activeSlide = $(swiper.slides[swiper.activeIndex]);

			// 2. 현재 활성화된 슬라이드 그래프 채우기
			$activeSlide.find('.graph-reach').each(function () {
				uiGraphbar(this);
			});
		},
		circleGrpah: function (swiper) {
			// 1. 현재 활성화된 슬라이드 찾기
			var $activeSlide = $(swiper.slides[swiper.activeIndex]);

			setTimeout(function () {
				$activeSlide.find('.progress-graph').each(function () {
					// 2. 현재 활성화된 슬라이드 그래프 찾기
					var $graph = $(this);

					if ($graph.data('animated')) return; // 이미 실행된 그래프라면 건너뜀

					// 3. 현재 활성화 된 슬라이드 내의 그래프에서 data-graph-reach 읽기
					var percent = parseInt($graph.data('graph-reach'), 10) || 0;

					// 4. 그래프 실행
					ui_circleGraph.init($graph, percent, 1000);
					$graph.data('animated', true); // 실행 완료 표시
				});
			}, 100);
		},
	};
})();

function mainSwiper(slide) {
	mainSwipe = new Swiper(slide, {
		slidesPerView: 1,
		spaceBetween: 16,
		watchOverflow: true, // 슬라이드 1개일 때 스크롤 막힘
		pagination: {
			el: slide + ' .swiper-pagination',
			clickable: true,
			// pagination bullet 한국어로 변경
			renderBullet: function (index, className) {
				return `<span class="${className}" role="button" aria-label="${index + 1}번째 슬라이드로 이동"></span>`;
			},
		},
		on: {
			init: function () {
				updateAriaHidden(this);
				updatePaginationInfo(this);
				updateGraph.varGraph(this);
			},
			slideChange: function () {
				updateAriaHidden(this);
				updatePaginationInfo(this);
				updateGraph.varGraph(this);
			},
			slideChangeTransitionEnd: function () {
				updateAriaHidden(this);
				updatePaginationInfo(this);
			},
			paginationUpdate: function () {
				updatePaginationInfo(this);
			},
		},
	});
}

function foldSwiper(slide) {
	foldSwipe = new Swiper(slide, {
		slidesPerView: 1,
		watchOverflow: true, // 슬라이드 1개일 때 스크롤 막힘
		effect: 'fade',
		fadeEffect: {
			crossFade: true, // 이전 슬라이드 완전히 사라지게
		},
		pagination: {
			el: slide + ' .swiper-pagination',
			clickable: true,
			// pagination bullet 한국어로 변경
			renderBullet: function (index, className) {
				return `<span class="${className}" role="button" aria-label="${index + 1}번째 슬라이드로 이동"></span>`;
			},
		},
		on: {
			init: function () {
				updateAriaHidden(this);
				updatePaginationInfo(this);
				updateGraph.circleGrpah(this);
			},
			slideChange: function () {
				updateAriaHidden(this);
				updatePaginationInfo(this);
				updateGraph.circleGrpah(this);
				stSnackbar.close($('.se-snackbar'));
			},
			slideChangeTransitionEnd: function () {
				updateAriaHidden(this);
				updatePaginationInfo(this);
			},
			paginationUpdate: function () {
				updatePaginationInfo(this);
			},
		},
	});
}

/* #################################################################################
	월별 헌금액/누적 헌금액
################################################################################# */
$(document).on('click', '.se-btn.btn-graph-detail', function () {
	var $this = $(this);
	var _gapSize = 8;
	var _ulH = $('.offrhis-graph-list li').length * $('.offrhis-graph-list li').outerHeight() + ($('.offrhis-graph-list li').length - 1) * _gapSize;

	if ($this.hasClass('active')) {
		$this.removeClass('active');
		$this.text('열기');
		$this.attr('aira-expand', 'false');

		$('.offrhis-graph-list').removeAttr('style').removeClass('show');
	} else {
		$this.addClass('active');
		$this.text('닫기');
		$this.attr('aira-expand', 'true');

		$('.offrhis-graph-list').css({ height: _ulH });
		$('.offrhis-graph-list').addClass('show');
	}
});

/* 바그래프 인터렉션 */
function uiGraphbar(_target) {
	var $bars = $(_target);

	// 1) 전부 트랜지션 끄고 0으로 리셋
	$bars.addClass('lock-mvmt').css('width', '0');

	// 2) 한 번만 리플로우(배치 확정)
	document.body.offsetHeight;

	// 3) 다음 프레임에 전부 트랜지션 켜고 목표치로
	requestAnimationFrame(function () {
		$bars.each(function () {
			var $bar = $(this);
			var targetWidth = $bar.attr('data-graph-reach') || $bar.data('graph-reach');
			$bar.removeClass('lock-mvmt').css('width', targetWidth);
		});
	});
}

/* #################################################################################
	약관상세
################################################################################# */
function termsdetailSwiper() {
	var $modalContainer = $('.sl-modal.modal-full.ty-termsdetail .modal-container');

	termsdetailSwipe = new Swiper('[data-swiper="termsdetail"]', {
		slidesPerView: 1,
		spaceBetween: 20,
		autoHeight: true,
		touchRatio: 0,
		on: {
			init: function () {
				var pageLeng = $('.swiper-slide-active').find('li').length;
				termsPagiSync(1, pageLeng);

				updateAriaHidden(this);
			},
			slideChange: function () {
				$modalContainer.scrollTop(0);

				updateAriaHidden(this);
			},
			slideChangeTransitionStart: function () {
				var pageLeng = $('.swiper-slide-active').find('li').length;
				termsPagiSync(1, pageLeng);

				updateAriaHidden(this);
			},
		},
	});

	$modalContainer.off('scroll.termsdetail').on('scroll.termsdetail', function () {
		var $items = $('.swiper-slide-active li');
		var contTop = $modalContainer.offset().top + 55; // 탭 높이 보정
		var current = 1;
		var minDist = Infinity;

		// 스크롤이 끝까지 갔는지 체크
		var isAtBottom = $modalContainer.scrollTop() + $modalContainer.innerHeight() >= $modalContainer[0].scrollHeight;

		if (isAtBottom) {
			current = $items.length; // 마지막 페이지
		} else {
			$items.each(function (idx) {
				var itemTop = $(this).offset().top;

				if (itemTop <= contTop) {
					var dist = Math.abs(itemTop - contTop);
					if (dist < minDist) {
						minDist = dist;
						current = idx + 1;
					}
				}
			});
		}

		termsPagiSync(current, $items.length);
	});
}

function termsPagiSync(_now, _current) {
	$('.termspagi .curnt').text(_now);
	$('.termspagi .total').text(_current);
}

$(document).on('click', '[data-tab-id="tab-termsdetail"] .se-btn', function () {
	termsdetailSwipe.slideTo($(this).closest('li').index());
});

/* #################################################################################
	sortable
################################################################################# */
var isDragging = false;

function sortableFunc() {
	$('.sortable-list').each(function () {
		var el = this;

		new Sortable(el, {
			animation: 400,
			ghostClass: 'ghost',
			chosenClass: 'chosen',
			handle: '.btn-move-myoffr',
			onStart: () => {
				isDragging = true;
			},
			onEnd: () => {
				isDragging = false;
			},
		});
	});

	document.addEventListener(
		'touchmove',
		function (e) {
			if (isDragging) {
				e.preventDefault();
			}
		},
		{ passive: false },
	);
}

/* #################################################################################
	Datepicker
################################################################################# */
/* 함수 */
var activeDateInput;
var disabledDates = [];
var stDatepicker = (function () {
	return {
		init: function () {
			/* 날짜 선택 */
			var $datepicker = $('[data-datepicker="el"] input');

			if ($datepicker.attr('data-mindate') !== undefined || $datepicker.attr('data-maxdate') !== undefined) {
				mindate = $datepicker.attr('data-mindate');
				maxdate = $datepicker.attr('data-maxdate');
			} else {
				mindate = null;
				maxdate = null;
			}

			$datepicker.each(function () {
				var $this = $(this);
				var $seDate = $this.closest('.se-date');

				// 프로세스폼 : sp-formset-full 있는 경우 value 확인
				if ($(this).closest('.sp-formset-full').length > 0 && $(this).closest('.sp-formset-full').find('input').val().length > 0) {
					$(this).closest('.sp-formset-full').addClass('has-value');
					$(this).removeClass('has-value');
				}

				// option 설정
				var options = {
					dateFormat: 'yy-mm-dd', //날짜 표시 형식
					monthNames: ['1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월'], //달력의 월 부분 텍스트
					monthNamesShort: ['1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월'], //달력의 월 부분 title 텍스트(OR 셀렉트)
					dayNamesMin: ['일', '월', '화', '수', '목', '금', '토'], //달력의 요일 부분 텍스트
					dayNames: ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'], //달력의 요일 부분 title

					minDate: mindate, //최소날짜
					maxDate: maxdate, //최대날짜

					showOn: 'button', //달력열기 트리거요소
					buttonText: '', // 달력열기 트리거요소 대체텍스트
					// showButtonPanel: true,//하단버튼
					// closeText: '확인',//하단 페널버튼 텍스트
					showAnim: false, //달력에니메이션

					showOtherMonths: true, //다른 월 날짜 표시
					showMonthAfterYear: true, //년도 먼저 표시
					// changeYear: true,//셀렉트로 년 선택 가능
					// changeMonth: true,//셀렉트로 월 선택 가능
					// selectYearLabel: '연도선택',//년선택 셀렉트 대체텍스트
					// selectMonthLabel: '월선택',//월선택 셀렉트 대체텍스트
					yearSuffix: '년', // 달력의 년도 부분 뒤에 붙는 텍스트
					// varrainInput : false,//입력string 종류 제한 없음

					prevText: '이전달', //이전달 버튼 대체텍스트
					nextText: '다음달', //다음달 버튼 대체텍스트

					beforeShowDay: function (_date) {
						var ymd = $.datepicker.formatDate('yy-mm-dd', _date);

						var isDisabled = Array.isArray(disabledDates) && disabledDates.includes(ymd);

						return [!isDisabled, isDisabled ? 'dsgn-disabled' : '', isDisabled ? '선택 불가' : ''];
					},
					beforeShow: function () {
						stDatepicker.open($this);
						changeYearButtons($this);
					},
					onSelect: function (_date, _inst) {
						// 프로세스폼
						if (_date.length > 0) {
							activeDateInput.closest('.sp-formset-full').addClass('has-value');
						} else {
							activeDateInput.closest('.sp-formset-full').removeClass('has-value');
						}
					},
					onClose: function (_date, _inst) {
						stDatepicker.close($('.modal-picker'));

						// 접근성
						// $btnDatetrigger.attr('aria-label', _date);
					},
					onUpdateDatepicker: function () {
						changeYearButtons($this);
					},
					// onChangeMonthYear:function(){/* 년,월 셀렉트 일때 */
					// 	setTimeout(function(){
					// 		$('.ui-datepicker-title').attr('tabindex','-1').focus();
					// 	})
					// },
				};

				$this.datepicker(options);

				// 접근성
				// if ( !$seDate.hasClass('readonly') && !$seDate.hasClass('disabled') ){
				// 	$this.attr('aria-hidden', true);
				// };
				var $btnDatetrigger = $seDate.find('.ui-datepicker-trigger');
				var waiTitle = $this.attr('title') + ' 달력 열기';
				// var waiVal = $this.val();
				$btnDatetrigger.attr('title', waiTitle);
				// if( $this.val().length > 0 ) $btnDatetrigger.attr('aria-label', waiVal);
			});
		},
		open: function (_target) {
			if ($('body').find('#modalpicker').length > 0 === true) return false;

			activeDateInput = $(_target);
			var $seDate = $(_target).closest('.se-date');
			var seDateLabel = '날짜선택';

			var datePopupHtml = '<div id="modalpicker" class="sl-modal modal-picker">';
			datePopupHtml += '<div class="modal-layer">';
			datePopupHtml += '<div class="modal-header">';
			datePopupHtml += '<h5 class="modal-title" data-wai-focus="start">' + seDateLabel + '</h5>';
			datePopupHtml += '<button type="button" class="se-btn btn-dialog-close" title="팝업닫기"></button>';
			datePopupHtml += '</div>';
			datePopupHtml += '<div class="modal-container">';
			datePopupHtml += '<div class="modal-inner"></div>';
			datePopupHtml += '</div>';
			datePopupHtml += '</div>';
			datePopupHtml += '</div>';

			$('body').append(datePopupHtml);
			$('.sl-modal.modal-picker').addClass('active');
			$seDate.addClass('active');

			setTimeout(function () {
				$('#ui-datepicker-div').appendTo($('.modal-picker .modal-inner'));
			});
			setTimeout(function () {
				$('.sl-modal.modal-picker').addClass('ani');

				// 접근성
				$('.sl-modal.modal-picker [data-wai-focus="start"]').attr('tabindex', -1).focus();
			}, 300);

			// 바디스크롤 제어
			stBodyScroll.lock();
		},
		close: function (_target) {
			var $thisModal = $(_target).closest('.sl-modal');
			var $modalLayer = $thisModal.find('.modal-layer');
			var transitionDurationTime = parseFloat($modalLayer.css('transition-duration')) * 1000;

			if (activeDateInput.val().length == 0) {
				// 프로세스폼
				activeDateInput.closest('.sp-formset-full').removeClass('has-value');
			}

			$modalLayer.css('bottom', -stDatepicker.modalHeight(_target));
			$thisModal.removeClass('ani');
			setTimeout(function () {
				$thisModal.remove();

				// 바디스크롤 제어
				if ($('body').find('.sl-modal.active').length === 0) stBodyScroll.unlock();
			}, transitionDurationTime);

			// 접근성
			activeDateInput.next('.ui-datepicker-trigger').focus().trigger('click');
		},
		modalHeight: function (_target) {
			/**
			 *  커스텀 셀렉트를 사용 할 경우 애니메이션을 transform으로 조절하면
				modal-layer에 있는 overflow: hidden; 으로 인해서
				모달 바깥 커스텀 셀렉트 영역이 안보이는 현상이 있음.
				그러므로 modal-bottom을 transition으로 이용해 조절하기 위해 필요한 함수
			 */
			var $thisModal = $(_target).closest('.sl-modal');
			var modalH = $thisModal.find('.modal-layer').outerHeight();

			return modalH;
		},
	};
})();

$(document).on('click', '.sl-modal.modal-picker .btn-dialog-close', function () {
	stDatepicker.close($(this));
});

$(document).on('focusout', '.se-date .ui-datepicker-trigger', function () {
	if ($('body').find('.sl-modal.modal-picker.active').length === 0) {
		$(this).closest('.se-date').removeClass('active');
	}
});

// 기본 동작 막기 (달력 닫힘 방지)
$(document)
	.off('mousedown.ui-datepicker')
	.on('mousedown.ui-datepicker', function (e) {
		if ($(e.target).closest('.ui-datepicker, .hasDatepicker, .ui-datepicker-trigger').length === 0) {
			e.stopImmediatePropagation();
		}
	});

/* 년도버튼 */
var changeYearButtons = function (target) {
	var inputDate = target;
	var widgetHeader = inputDate.datepicker('widget').find('.ui-datepicker-header');

	widgetHeader.prepend($('.ui-datepicker-title')); // 버튼 배치 변경

	// 년도선택버튼
	// var prevYrBtn = $('<a class="ui-datepicker-prev-year" href="javascript:void(0)" title="이전년"></a>');
	// var nextYrBtn = $('<a class="ui-datepicker-next-year" href="javascript:void(0)" title="다음년"></a>');
	// widgetHeader.find('.ui-datepicker-prev').before(prevYrBtn);
	// widgetHeader.find('.ui-datepicker-next').after(nextYrBtn);

	// prevYrBtn.on('click', function(){
	// 	$.datepicker._adjustDate(inputDate, -1, 'Y');
	// });
	// nextYrBtn.on('click', function(){
	// 	$.datepicker._adjustDate(inputDate, +1, 'Y');
	// });

	// 접근성-달력헤더
	$('.ui-datepicker .ui-datepicker-prev, .ui-datepicker .ui-datepicker-next').attr('href', 'javascript:void(0)');
	$('.ui-datepicker .ui-datepicker-prev, .ui-datepicker .ui-datepicker-next').attr('role', 'button');

	// 접근성-달력
	$('.ui-datepicker-calendar').prepend('<caption><strong>달력</strong>월, 화, 수, 목, 금, 토, 일 정보 제공</caption>');
	$('.ui-datepicker-calendar a').each(function () {
		$(this).attr('role', 'button');
	});
	$('.ui-datepicker-calendar .ui-state-highlight').attr('title', '오늘날짜');
	$('.ui-datepicker-calendar .ui-state-active').attr('title', '선택됨');
};

// 접근성
// 이전 달, 이전 년 버튼 클릭
$(document).on('click', '.ui-datepicker-prev, .ui-datepicker-next, .ui-datepicker-prev-year, .ui-datepicker-next-year', function () {
	var prevM = $(this).hasClass('ui-datepicker-prev');
	var nextM = $(this).hasClass('ui-datepicker-next');
	var prevY = $(this).hasClass('ui-datepicker-prev-year');
	var nextY = $(this).hasClass('ui-datepicker-next-year');

	setTimeout(function () {
		if (prevM == true) $('.ui-datepicker-prev').focus();
		if (nextM == true) $('.ui-datepicker-next').focus();
		if (prevY == true) $('.ui-datepicker-prev-year').focus();
		if (nextY == true) $('.ui-datepicker-next-year').focus();
	});
});

// 셀렉트 변경시
// $(document).on('change', 'select.ui-datepicker-year, select.ui-datepicker-month', function(){
// 	console.log('ss')
// 	var changeY = $(this).hasClass('ui-datepicker-year');
// 	var changeM = $(this).hasClass('ui-datepicker-month');

// 	setTimeout(function(){
// 		if( changeY === true ) $('.ui-datepicker-year').focus();
// 		if( changeM === true ) $('.ui-datepicker-month').focus();
// 	});
// });

/* #################################################################################
	modal 모달
################################################################################# */
/* 접근성-다중팝업초점제어 */
var waiPopupFocusCtrl = {
	open: function (_target) {
		if ($('.sl-modal.active').length > 1) {
			$('.sl-modal.active').each(function (a, b) {
				if ($('.sl-modal.active').length == a + 1) {
					$(_target).attr('aria-hidden', false);
					$(b).removeAttr('aria-hidden');
				} else {
					$(b).attr('aria-hidden', true);
				}
			});
		}
	},
	close: function () {
		if ($('.sl-modal.active').length > 1) {
			$('.sl-modal.active').each(function (a, b) {
				if ($('.sl-modal.active').length == a + 1) {
					$('.sl-modal.active')
						.eq(a - 1)
						.removeAttr('aria-hidden');
					$('.sl-modal.active')
						.eq(a - 1)
						.find('[data-wai-focus="start"]')
						.attr('tabindex', -1)
						.focus();
				}
			});
		}
	},
};

/* #################################################################################
	Select
################################################################################# */
/* 함수 */
var activeSelect;
var stSelect = (function () {
	var ticking = false;

	/* ===============================================================
		스크롤시 선택 업데이트
	=============================================================== */
	function updateSelected(_target) {
		var $cell = _target;
		var $opt = $cell.find('.btn-option');
		var centerY = $cell.offset().top + $cell.outerHeight() / 2;

		var closest = null;
		var minDist = Infinity;

		$opt.each(function () {
			var $btn = $(this);
			var dist = Math.abs($btn.offset().top + $btn.outerHeight() / 2 - centerY);
			if (dist < minDist) {
				minDist = dist;
				closest = $btn;
			}
		});

		// 기존 selected 제거
		$opt.removeClass('selected').removeAttr('title');
		if (closest) closest.addClass('selected').attr('title', '선택됨');

		var $container = $cell.closest('.sl-modal');
		if ($container.length) {
			stSelect.syncCellTarget($container);
		}
	}

	/* ===============================================================
		롤링셀렉트 초기화(스크롤 핸들러 바인딩)
	=============================================================== */
	function initRollingSelect(_target) {
		var $cell = _target.find('.cell');
		var $cellScrArea = $cell.find('ul');

		$cellScrArea.each(function () {
			var $thisUl = $(this);
			var $thisCell = $thisUl.closest('.cell');

			$thisUl.on('scroll', function () {
				if (!ticking && !$thisUl.hasClass('lock-snap')) {
					ticking = true;
					requestAnimationFrame(function () {
						updateSelected($thisCell);
						ticking = false;
					});
				}
			});
		});
	}

	/* ===============================================================
		API
	=============================================================== */
	return {
		init: function () {
			$('.se-select').each(function () {
				var $thisSlt = $(this);
				var $selected = $thisSlt.find('.option-area .btn-option.selected');

				// selected 있을 때만 title 처리 같은 후속 로직
				if ($selected.length) {
					if ($thisSlt.hasClass('ty-rolling')) {
						var selectedValues = [];
						$thisSlt.find('.option-area .cell').each(function () {
							var $cell = $(this);
							var $sel = $cell.find('.btn-option.selected');
							if (!$sel.length) return;

							var val = $sel.attr('data-rollselect-val') || $sel.text().trim();
							if (!$sel.is('[data-rollselect-option="hide"]')) {
								selectedValues.push(val);
							}

							$cell.find('.btn-option').removeAttr('title');
							$sel.attr('title', '선택됨');
						});
						$thisSlt.find('.btn-select').text(selectedValues.join(' '));
						$thisSlt.addClass('selected');
					} else {
						var optionVal = $selected.attr('data-option-val') || $selected.text().trim();
						$thisSlt.find('.btn-select').text(optionVal);
						$thisSlt.addClass('selected').siblings().removeClass('selected');
						$selected.attr('title', '선택됨').siblings().removeAttr('title');
					}
				}

				if ($thisSlt.closest('.sp-formset-full').length > 0 && $thisSlt.find('.btn-select').text().trim().length > 0) {
					$thisSlt.closest('.sp-formset-full').addClass('has-value');
				}
			});
		},
		open: function (_target) {
			activeSelect = $(_target);
			var $thisSlt = $(_target).closest('.se-select');
			var selectLabel = $(_target).attr('title');
			var selectcontHtml = $thisSlt.find('.option-area').html();

			var selectPopupHtml = `
				<div id="uiCustomSelect" class="sl-modal modal-select">
					<div class="modal-layer">
						<div class="modal-header">
							<h5 class="modal-title" data-wai-focus="start">${selectLabel}</h5>
						</div>
						<div class="modal-container">
							<div class="modal-inner">${selectcontHtml}</div>
						</div>
						<div class="modal-control">
							<button type="button" class="se-btn btn-dialog-close" title="팝업닫기"></button>
						</div>
					</div>
				</div>`;

			$('body').append(selectPopupHtml);
			$('.sl-modal.modal-select').addClass('active');
			setTimeout(function () {
				$('.sl-modal.modal-select').addClass('ani');
			}, 60);

			stBodyScroll.lock();
			waiPopupFocusCtrl.open();

			setTimeout(function () {
				$('[data-wai-focus="start"]').attr('tabindex', -1).focus();
				activeSelect.addClass('active');

				if ($thisSlt.hasClass('ty-rolling')) {
					var $modalSelect = $('.sl-modal.modal-select');
					initRollingSelect($modalSelect);
					stSelect.syncCellTarget($modalSelect);

					$modalSelect.find('.cell').each(function () {
						var $cell = $(this);
						var $ul = $cell.find('ul');
						var $selected = $ul.find('.btn-option.selected');

						if ($selected.length) {
							$selected.addClass('selected').attr('title', '선택됨');

							var centerY = $cell.height() / 2;
							var btnOffset = $selected.position().top + $selected.outerHeight() / 2;
							var scrollTop = btnOffset - centerY;

							$ul.scrollTop(scrollTop);
						} else {
							setTimeout(function () {
								updateSelected($cell);
							}, 0);
						}
					});
				}
			}, 60);
		},
		close: function (_target) {
			var $thisModal = $(_target).closest('.sl-modal');
			var $modalLayer = $thisModal.find('.modal-layer');
			var transitionDurationTime = parseFloat($modalLayer.css('transition-duration')) * 1000;

			$modalLayer.css('bottom', -stSelect.modalHeight(_target));
			$thisModal.removeClass('ani');
			setTimeout(function () {
				$thisModal.remove();
				if ($('body').find('.sl-modal.active').length === 0) stBodyScroll.unlock();
				waiPopupFocusCtrl.close();
			}, transitionDurationTime);

			activeSelect.focus();
		},
		change: function (_target) {
			if (ui_testMode === true) console.log('일반셀렉트 change');

			var $opt = $(_target);
			var $thisSlt = activeSelect.closest('.se-select');

			$opt.addClass('selected').siblings().removeClass('selected');
			var selectedOptHtml = $opt.html();
			var selectedOptIdx = $opt.index();

			$thisSlt.addClass('selected');
			$thisSlt.find('.btn-select').html(selectedOptHtml);

			$thisSlt.find('.option-area .btn-option').eq(selectedOptIdx).addClass('selected').siblings().removeClass('selected');
			$thisSlt.find('.option-area .btn-option').eq(selectedOptIdx).attr('title', '선택됨').siblings().removeAttr('title');

			if ($thisSlt.closest('.sp-formset-full').length > 0) {
				$thisSlt.closest('.sp-formset-full').addClass('has-value');
			}

			this.close(_target);
		},
		rollingChange: function (_target) {
			if (ui_testMode === true) console.log('롤링셀렉트 change');

			var $thisSlt = activeSelect.closest('.se-select');
			var $popup = $('#uiCustomSelect');
			var selectedValues = [];

			$popup.find('.cell').each(function (cellIdx) {
				var $popupCell = $(this);

				var $visibleUl = $popupCell.find('ul:visible');
				var $selected = $visibleUl.find('.btn-option.selected');
				if (!$selected.length) return;

				var selectedVal = $selected.attr('data-rollselect-val') || $selected.text().trim();
				if (!$selected.is('[data-rollselect-option="hide"]')) {
					selectedValues.push($selected.text().trim());
				}

				var $thisSltCell = $thisSlt.find('.option-area .cell').eq(cellIdx);
				var $thisSltOpts = $thisSltCell.find('.btn-option');

				var matchedIdx = -1;

				$thisSltOpts.each(function (optIdx) {
					var val = $(this).attr('data-rollselect-val') || $(this).text().trim();
					if (val === selectedVal) {
						matchedIdx = optIdx;
						return false;
					}
				});

				$thisSltOpts.removeClass('selected').removeAttr('title');
				if (matchedIdx >= 0) {
					$thisSltOpts.eq(matchedIdx).addClass('selected').attr('title', '선택됨');
				}
			});

			$thisSlt.addClass('selected');
			$thisSlt.find('.btn-select').text(selectedValues.join(' '));

			if ($thisSlt.closest('.sp-formset-full').length > 0) {
				$thisSlt.closest('.sp-formset-full').addClass('has-value');
			}

			this.close(_target);
		},
		syncScrollOption: function (_target) {
			var $opt = $(_target);
			var $cell = $opt.closest('.cell');
			var $cellScrArea = $cell.find('ul:visible');

			var centerY = $cell.height() / 2;
			var btnCenter = $opt.position().top + $opt.outerHeight() / 2;
			var scrollTop = btnCenter - centerY;

			$cellScrArea.find('.btn-option').removeClass('selected').removeAttr('title');
			$opt.addClass('selected').attr('title', '선택됨');

			var $container = $cell.closest('.sl-modal');
			if ($container.length) {
				stSelect.syncCellTarget($container);
			}

			$cellScrArea.addClass('lock-snap');
			$cellScrArea.stop().animate(
				{
					scrollTop: $cellScrArea.scrollTop() + scrollTop,
				},
				500,
				'easeOutCubic',
				function () {
					$cellScrArea.removeClass('lock-snap');
					updateSelected($cell);
				},
			);
		},
		syncCellTarget: function ($container) {
			var $firstCell = $container.find('.cell').eq(0);
			var $secondCell = $container.find('.cell').eq(1);
			var $selected = $firstCell.find('.btn-option.selected');

			if (!$selected.length) return;

			var targetKey = $selected.attr('data-rollselect-cell-id');
			if (!targetKey) return;

			$secondCell.find('ul[data-rollselect-cell-target]').each(function () {
				var $ul = $(this);
				var shouldShow = $ul.attr('data-rollselect-cell-target') === targetKey;

				if (shouldShow) {
					if (!$ul.is(':visible')) {
						$ul.show().siblings('ul').hide();
						var $cell = $ul.closest('.cell');
						updateSelected($cell);
					}
				} else {
					$ul.hide();
				}
			});
		},
		modalHeight: function (_target) {
			return $(_target).closest('.sl-modal').find('.modal-layer').outerHeight();
		},
	};
})();

/* 이벤트(공통) */
$(document).on('click', '.se-select .btn-select:not(.ty-fake)', function () {
	stSelect.open($(this));
});

$(document).on('focusout', '.se-select .btn-select', function () {
	$(this).removeClass('active');
});

$(document).on('click', '#uiCustomSelect .btn-dialog-close', function () {
	stSelect.close($(this));
});

/* 이벤트(일반셀렉트) */
$(document).on('click', '#uiCustomSelect .option-wrap.ty-default .btn-option', function () {
	stSelect.change($(this));
});

$(document).on('click', '#uiCustomSelect .option-wrap.ty-default .btn-main.ty-primary', function () {
	stSelect.change($(this));
});

/* 이벤트(롤링셀렉트) */
$(document).on('click', '#uiCustomSelect .option-wrap.ty-rolling .btn-option', function () {
	stSelect.syncScrollOption($(this));
});

$(document).on('click', '#uiCustomSelect .option-wrap.ty-rolling .btn-main.ty-primary', function () {
	stSelect.rollingChange($(this));
});

/* #################################################################################
	rolldate
################################################################################# */
var stRolldateTemplate = {
	getOptionAreaHtml: function ($input) {
		/* ===============================================================
			상수/간단 유틸
		=============================================================== */
		function pad2(n) {
			return (n < 10 ? '0' : '') + n;
		}
		function daysInMonth(y, m) {
			return new Date(y, m, 0).getDate();
		}

		/* ===============================================================
			포맷/구분자 유틸  (지원 구분자: -, /, .)
		=============================================================== */
		function detectDelimiterFromFormat(fmt) {
			if (!fmt) return null;
			if (fmt.indexOf('-') > -1) return '-';
			if (fmt.indexOf('/') > -1) return '/';
			if (fmt.indexOf('.') > -1) return '.';
			return null;
		}

		function detectDelimiterFromString(s) {
			if (!s) return null;
			var m = String(s).match(/[^0-9]/);
			return m ? m[0] : null;
		}

		function inferFormatFromInput(val) {
			if (/^\d{4}[-./]\d{2}$/.test(val)) {
				var d = detectDelimiterFromString(val) || '.';
				return 'yyyy' + d + 'mm';
			}
			if (/^\d{4}[-./]\d{2}[-./]\d{2}$/.test(val)) {
				var d = detectDelimiterFromString(val) || '.';
				return 'yyyy' + d + 'mm' + d + 'dd';
			}
			return null;
		}

		function inferFormatFromConstraints(minStr, maxStr) {
			var pick = minStr || maxStr;
			if (!pick) return null;
			if (/^\d{4}[-./]\d{2}[-./]\d{2}$/.test(pick)) {
				var d = detectDelimiterFromString(pick) || '.';
				return 'yyyy' + d + 'mm' + d + 'dd';
			}
			if (/^\d{4}[-./]\d{2}$/.test(pick)) {
				var d = detectDelimiterFromString(pick) || '.';
				return 'yyyy' + d + 'mm';
			}
			return null;
		}

		/* ===============================================================
			원자료 취득
			- 포맷 우선순위: data-format > value > data-min/maxdate
		=============================================================== */
		var rawFormat = ($input.attr('data-format') || '').trim();
		var inputVal = ($input.val() || '').trim();
		var minDateStr = ($input.attr('data-mindate') || '').trim();
		var maxDateStr = ($input.attr('data-maxdate') || '').trim();
		var isReverse = $input.attr('data-list-type') === 'reverse';

		/* ===============================================================
			제약 문자열 정규화 (내부 계산은 dot 고정)
		=============================================================== */
		function normalizeToday(str) {
			if (!str) return str;
			var s = String(str).trim().toLowerCase();
			if (s === 'today') {
				var t = new Date();
				return t.getFullYear() + '.' + pad2(t.getMonth() + 1) + '.' + pad2(t.getDate());
			}
			return str;
		}

		function canonicalizeConstraint(str) {
			if (!str) return '';
			str = normalizeToday(str);
			var nums = str.match(/\d+/g) || [];
			if (nums.length >= 3) return nums[0] + '.' + pad2(+nums[1]) + '.' + pad2(+nums[2]); // yyyy.mm.dd
			if (nums.length === 2) return nums[0] + '.' + pad2(+nums[1]); // yyyy.mm
			return '';
		}

		minDateStr = canonicalizeConstraint(minDateStr);
		maxDateStr = canonicalizeConstraint(maxDateStr);

		/* ===============================================================
			포맷/구분자 결정  (hasDay: 일 셀 생성 여부)
		=============================================================== */
		var format = rawFormat || inferFormatFromInput(inputVal) || inferFormatFromConstraints(minDateStr, maxDateStr) || 'yyyy.mm.dd';
		var delimiter = detectDelimiterFromFormat(format) || detectDelimiterFromString(inputVal) || detectDelimiterFromString(minDateStr) || detectDelimiterFromString(maxDateStr) || '.';
		var hasDay = /dd/.test(format);

		/* ===============================================================
			min/max 계산 (내부는 dot 파싱, yyyy.mm은 1일/말일로 확장)
		=============================================================== */
		function expandConstraint(str, isMax) {
			if (!str) return str;
			if (/^\d{4}\.\d{2}$/.test(str)) {
				var a = str.split('.');
				var y = +a[0],
					m = +a[1];
				var d = isMax ? daysInMonth(y, m) : 1;
				return y + '.' + pad2(m) + '.' + pad2(d);
			}
			return str;
		}

		function parseFullDot(str, defY, defM, defD) {
			if (!str || !/^\d{4}\.\d{2}\.\d{2}$/.test(str)) return { y: defY, m: defM, d: defD };
			var s = str.split('.');
			return { y: +s[0], m: +s[1], d: +s[2] };
		}

		var now = new Date();
		var minYear = 1900,
			maxYear = now.getFullYear();

		minDateStr = expandConstraint(minDateStr, false);
		maxDateStr = expandConstraint(maxDateStr, true);

		var minFull = parseFullDot(minDateStr, minYear, 1, 1);
		var maxFull = parseFullDot(maxDateStr, maxYear, 12, 31);

		// min > max 방지
		if (minFull.y > maxFull.y || (minFull.y === maxFull.y && minFull.m > maxFull.m) || (minFull.y === maxFull.y && minFull.m === maxFull.m && minFull.d > maxFull.d)) {
			var tmp = minFull;
			minFull = maxFull;
			maxFull = tmp;
		}

		/* ===============================================================
			옵션 생성 (reverse면 내림차순)
		=============================================================== */
		var yearOptionsHtml = '';
		if (isReverse) {
			for (var y = maxFull.y; y >= minFull.y; y--) yearOptionsHtml += '<li><button type="button" class="se-btn btn-option" data-rollselect-val="' + y + '">' + y + '년</button></li>';
		} else {
			for (var y = minFull.y; y <= maxFull.y; y++) yearOptionsHtml += '<li><button type="button" class="se-btn btn-option" data-rollselect-val="' + y + '">' + y + '년</button></li>';
		}

		var monthOptionsHtml = '';
		if (isReverse) {
			for (var m = 12; m >= 1; m--) monthOptionsHtml += '<li><button type="button" class="se-btn btn-option" data-rollselect-val="' + pad2(m) + '">' + m + '월</button></li>';
		} else {
			for (var m = 1; m <= 12; m++) monthOptionsHtml += '<li><button type="button" class="se-btn btn-option" data-rollselect-val="' + pad2(m) + '">' + m + '월</button></li>';
		}

		var dayCellHtml = '';
		if (hasDay) {
			var dayOptionsHtml = '';
			if (isReverse) {
				for (var d = 31; d >= 1; d--) dayOptionsHtml += '<li><button type="button" class="se-btn btn-option" data-rollselect-val="' + pad2(d) + '">' + d + '일</button></li>';
			} else {
				for (var d = 1; d <= 31; d++) dayOptionsHtml += '<li><button type="button" class="se-btn btn-option" data-rollselect-val="' + pad2(d) + '">' + d + '일</button></li>';
			}
			dayCellHtml = '<div class="cell" data-rollselect-option="day">' + '<button type="button" class="wai-sentinel-before fake-anchor htxt"></button>' + '<ul>' + dayOptionsHtml + '</ul>' + '<button type="button" class="wai-sentinel-after fake-anchor htxt"></button>' + '</div>';
		}

		/* ===============================================================
			DOM 반환 (format 그대로, delim도 내려줌)
		=============================================================== */
		return (
			'' +
			'<div class="option-wrap ty-rolling">' +
			'<div class="se-select-rolling" data-rollselect-type="date"' +
			' data-min-y="' +
			minFull.y +
			'" data-min-m="' +
			minFull.m +
			'" data-min-d="' +
			minFull.d +
			'"' +
			' data-max-y="' +
			maxFull.y +
			'" data-max-m="' +
			maxFull.m +
			'" data-max-d="' +
			maxFull.d +
			'"' +
			' data-format="' +
			format +
			'"' +
			' data-delim="' +
			(delimiter || '.') +
			'">' +
			'<div class="cellbox">' +
			'<div class="cell" data-rollselect-option="year">' +
			'<button type="button" class="wai-sentinel-before fake-anchor htxt"></button>' +
			'<ul>' +
			yearOptionsHtml +
			'</ul>' +
			'<button type="button" class="wai-sentinel-after fake-anchor htxt"></button>' +
			'</div>' +
			'<div class="cell" data-rollselect-option="month">' +
			'<button type="button" class="wai-sentinel-before fake-anchor htxt"></button>' +
			'<ul>' +
			monthOptionsHtml +
			'</ul>' +
			'<button type="button" class="wai-sentinel-after fake-anchor htxt"></button>' +
			'</div>' +
			dayCellHtml +
			'</div>' +
			'</div>' +
			'<div class="btn-wrap"><button type="button" class="se-btn btn-main ty-primary">확인</button></div>' +
			'</div>'
		);
	},
};

/* 함수 */
var activeRolldate;
var stRolldate = (function () {
	var ticking = false;

	/* ===============================================================
		저수준 유틸/상태
	=============================================================== */
	function _daysInMonth(y, m) {
		return new Date(y, m, 0).getDate();
	}

	function getTodayString() {
		var t = new Date();
		var yyyy = t.getFullYear();
		var mm = ('0' + (t.getMonth() + 1)).slice(-2);
		var dd = ('0' + t.getDate()).slice(-2);
		return '' + yyyy + mm + dd;
	}

	function getBounds($container) {
		var $root = $container.find('.se-select-rolling');
		return {
			minY: +$root.attr('data-min-y'),
			minM: +$root.attr('data-min-m'),
			minD: +$root.attr('data-min-d'),
			maxY: +$root.attr('data-max-y'),
			maxM: +$root.attr('data-max-m'),
			maxD: +$root.attr('data-max-d'),
			format: $root.attr('data-format') || 'yyyy.mm.dd',
		};
	}

	// 버튼에서 숫자값 추출 (data-rollselect-val 우선)
	function _readNum($btn) {
		var v = $btn.attr('data-rollselect-val');
		if (v != null && v !== '') return parseInt(v, 10);
		var m = String($btn.text()).match(/\d+/);
		return m ? parseInt(m[0], 10) : NaN;
	}

	/* ===============================================================
		인풋 값으로 팝업 선택 세팅
	=============================================================== */
	function setDateFromInputVal($modal, yyyymmdd) {
		if (!yyyymmdd || typeof yyyymmdd !== 'string') return;
		var digitsOnly = yyyymmdd.replace(/\D/g, '');
		if (digitsOnly.length !== 8) return;

		var year = parseInt(digitsOnly.slice(0, 4), 10);
		var month = parseInt(digitsOnly.slice(4, 6), 10);
		var day = parseInt(digitsOnly.slice(6, 8), 10);

		var $yearCell = $modal.find('.cell').eq(0);
		var $monthCell = $modal.find('.cell').eq(1);
		var $dayCell = $modal.find('.cell').eq(2);

		$modal.find('.btn-option').removeClass('selected').removeAttr('title');

		$yearCell.find('.btn-option').each(function () {
			var n = parseInt($(this).attr('data-rollselect-val') || $(this).text(), 10);
			if (n === year) $(this).addClass('selected').attr('title', '선택됨');
		});
		$monthCell.find('.btn-option').each(function () {
			var n = parseInt($(this).attr('data-rollselect-val') || $(this).text(), 10);
			if (n === month) $(this).addClass('selected').attr('title', '선택됨');
		});
		if ($dayCell.length) {
			$dayCell.find('.btn-option').each(function () {
				var n = parseInt($(this).attr('data-rollselect-val') || $(this).text(), 10);
				if (n === day) $(this).addClass('selected').attr('title', '선택됨');
			});
		}
	}

	function setDateFromYmdVal($modal, inputVal) {
		if (!inputVal) return;
		var $root = $modal.find('.se-select-rolling');
		var format = $root.attr('data-format') || 'yyyy.mm.dd';
		var delim = $root.attr('data-delim') || '.';

		// 구분자를 모를 때 대비(비숫자 split 백업)
		var valArr = inputVal.indexOf(delim) > -1 ? inputVal.split(delim) : inputVal.split(/[^0-9]+/);

		$modal.find('.btn-option').removeClass('selected').removeAttr('title');
		var cellCount = format.indexOf('dd') > -1 ? 3 : 2;

		$modal.find('.cell').each(function (i) {
			if (i >= cellCount) return;
			var $cell = $(this);
			var targetVal = parseInt(valArr[i], 10);
			$cell.find('.btn-option').each(function () {
				var $btn = $(this);
				var btnVal = parseInt($btn.attr('data-rollselect-val') || $btn.text(), 10);
				if (btnVal === targetVal) $btn.addClass('selected').attr('title', '선택됨');
			});
		});
	}

	/* ===============================================================
		스크롤/뷰 동기화
	=============================================================== */
	function scrollToSelected($cell) {
		var $ul = $cell.find('ul');
		var $selected = $ul.find('.btn-option.selected');
		if ($selected.length) {
			$selected.attr('title', '선택됨');
			var centerY = $cell.height() / 2;
			var btnOffset = $selected.position().top + $selected.outerHeight() / 2;
			var scrollTop = btnOffset - centerY;
			$ul.scrollTop(scrollTop);
		} else {
			setTimeout(function () {
				updateSelected($cell);
			}, 0);
		}
	}

	/* ===============================================================
		년/월 선택에 따른 월/일 목록 갱신
	=============================================================== */
	function updateMonthRange($container) {
		var b = getBounds($container);
		var $yearCell = $container.find('.cell').eq(0);
		var $monthCell = $container.find('.cell').eq(1);

		var $ySel = $yearCell.find('.btn-option.selected');
		if (!$ySel.length) return;

		var y = _readNum($ySel);
		if (isNaN(y)) return;

		$monthCell.find('li').each(function () {
			var m = _readNum($(this).find('.btn-option'));
			var show = true;
			if (y === b.minY && m < b.minM) show = false;
			if (y === b.maxY && m > b.maxM) show = false;
			$(this).toggle(show);
		});
	}

	function updateDayRange($container) {
		var b = getBounds($container);
		var $cells = $container.find('.cell');
		var $yearCell = $cells.eq(0);
		var $monthCell = $cells.eq(1);
		var $dayCell = $cells.eq(2);
		if ($dayCell.length === 0) return;

		var $ySel = $yearCell.find('.btn-option.selected');
		var $mSel = $monthCell.find('.btn-option.selected');
		if (!$ySel.length || !$mSel.length) return;

		var year = _readNum($ySel);
		var month = _readNum($mSel);
		if (isNaN(year) || isNaN(month)) return;

		var dim = _daysInMonth(year, month);
		var minD = 1,
			maxD = dim;
		if (year === b.minY && month === b.minM) minD = Math.max(minD, b.minD);
		if (year === b.maxY && month === b.maxM) maxD = Math.min(maxD, b.maxD);

		$dayCell.find('li').each(function () {
			var d = _readNum($(this).find('.btn-option'));
			$(this).toggle(d >= minD && d <= maxD);
		});
	}

	/* ===============================================================
		스크롤시 선택 업데이트
	=============================================================== */
	function updateSelected(_target) {
		var $cell = _target;
		var $opt = $cell.find('ul:visible li:visible .btn-option');
		if (!$opt.length) return;

		var prevVal = _currentSelectedNum($cell);

		var centerY = $cell.offset().top + $cell.outerHeight() / 2;
		var closest = null,
			minDist = Infinity;

		$opt.each(function () {
			var $btn = $(this);
			var off = $btn.offset();
			if (!off) return;
			var dist = Math.abs(off.top + $btn.outerHeight() / 2 - centerY);
			if (dist < minDist) {
				minDist = dist;
				closest = $btn;
			}
		});

		$cell.find('.btn-option').removeClass('selected').removeAttr('title');
		if (closest) closest.addClass('selected').attr('title', '선택됨');

		var $container = $cell.closest('.sl-modal');
		if ($container.length) {
			var idx = $cell.index();
			var $cells = $container.find('.cell');
			var $root = $container.find('.se-select-rolling');

			// 실제 값이 바뀌었으면 범위 갱신
			var newVal = _currentSelectedNum($cell);
			if (Number.isNaN(prevVal) || (!Number.isNaN(newVal) && newVal !== prevVal)) {
				if (idx === 0) {
					updateMonthRange($container);
					updateDayRange($container);
				} else if (idx === 1) {
					updateDayRange($container);
				}
			}

			// ── 마지막 선택값 저장 (루트에 기억)
			if (!Number.isNaN(newVal)) {
				if (idx === 0) $root.attr('data-last-y', String(newVal));
				else if (idx === 1) $root.attr('data-last-m', String(newVal));
				else if (idx === 2) $root.attr('data-last-d', String(newVal));
			}

			// ── 연쇄 스냅: '마지막 값'을 우선으로 중앙 스냅
			if (idx === 0) {
				centerSelectedIfVisible($cells.eq(1), 'month');
				centerSelectedIfVisible($cells.eq(2), 'day');
			} else if (idx === 1) {
				centerSelectedIfVisible($cells.eq(2), 'day');
			}
		}
	}

	function _currentSelectedNum($cell) {
		var $s = $cell.find('.btn-option.selected').eq(0);
		if (!$s.length) return NaN;
		var v = $s.attr('data-rollselect-val') || $s.text();
		return parseInt(v, 10);
	}

	function centerSelectedIfVisible($cell, kind) {
		var $ul = $cell.find('ul:visible');
		if (!$ul.length) return;

		var $root = $cell.closest('.sl-modal').find('.se-select-rolling');

		// 1) 마지막 선택값(pref) 읽기
		var pref = NaN;
		if (kind === 'year') pref = parseInt($root.attr('data-last-y'), 10);
		if (kind === 'month') pref = parseInt($root.attr('data-last-m'), 10);
		if (kind === 'day') pref = parseInt($root.attr('data-last-d'), 10);

		// 2) 타겟 결정: (1) 정확히 같은 값 → (2) day면 가장 가까운 값 → (3) 현재 selected → (4) 재선정 호출
		var $target = $();
		if (!Number.isNaN(pref)) {
			// (1) 정확히 같은 값
			$target = $ul
				.find('li:visible .btn-option')
				.filter(function () {
					return _readNum($(this)) === pref;
				})
				.eq(0);

			// (2) day 전용: 없으면 가장 가까운 값(클램프/근사)
			if (!$target.length && kind === 'day') {
				var $vis = $ul.find('li:visible .btn-option');
				var best = null,
					bestDiff = Infinity,
					bestVal = Infinity;
				$vis.each(function () {
					var v = _readNum($(this));
					var diff = Math.abs(v - pref);
					// diff가 같으면 더 작은 값(= 31→30처럼 아래로 클램프) 선호
					if (diff < bestDiff || (diff === bestDiff && v < bestVal)) {
						bestDiff = diff;
						bestVal = v;
						best = $(this);
					}
				});
				if (best) $target = best;
			}
		}

		// (3) fallback: 지금 보이는 selected
		if (!$target.length) {
			$target = $ul.find('li:visible .btn-option.selected').eq(0);
		}

		// (4) 그래도 없으면 한 번 재선정
		if (!$target.length) {
			updateSelected($cell);
			$target = $ul.find('li:visible .btn-option.selected').eq(0);
			if (!$target.length) return;
		}

		// 선택 표시 + 중앙 스냅
		$cell.find('.btn-option').removeClass('selected').removeAttr('title');
		$target.addClass('selected').attr('title', '선택됨');

		$ul.addClass('lock-snap');
		var centerY = $cell.height() / 2;
		var btnCenter = $target.closest('li').position().top + $target.outerHeight() / 2;
		var newTop = $ul.scrollTop() + (btnCenter - centerY);
		$ul.scrollTop(newTop);
		$ul.removeClass('lock-snap');
	}

	/* ===============================================================
		롤링셀렉트 초기화(스크롤 핸들러 바인딩)
	=============================================================== */
	function initRollingSelect(_target) {
		var $cell = _target.find('.cell');
		var $cellScrArea = $cell.find('ul');

		$cellScrArea.each(function () {
			var $thisUl = $(this);
			var $thisCell = $thisUl.closest('.cell');

			$thisUl.on('scroll', function () {
				if (!ticking && !$thisUl.hasClass('lock-snap')) {
					ticking = true;
					requestAnimationFrame(function () {
						updateSelected($thisCell);
						ticking = false;
					});
				}
			});
		});
	}

	/* ===============================================================
		모달 생성 (data-format만 세팅: 실제 옵션은 Template에서)
	=============================================================== */
	function buildModalHtml(selectLabel, $input) {
		// 원자료
		var rawFormat = ($input.attr('data-format') || '').trim();
		var inputVal = ($input.val() || '').trim();
		var minDateStr = ($input.attr('data-mindate') || '').trim();
		var maxDateStr = ($input.attr('data-maxdate') || '').trim();

		// --- 유틸: 구분자/포맷 판별 ---
		function detectDelim(s) {
			var m = (s || '').match(/[-./]/);
			return m ? m[0] : '.';
		}
		function sanitizeFormat(fmt) {
			// data-format이 들어오면 구분자를 보존하고, dd 포함 여부만 정규화
			if (!fmt) return null;
			var d = detectDelim(fmt);
			if (fmt.indexOf('dd') > -1) return 'yyyy' + d + 'mm' + d + 'dd';
			if (fmt.indexOf('mm') > -1) return 'yyyy' + d + 'mm';
			return null;
		}
		function inferFormatFromInput(val) {
			var d = detectDelim(val);
			if (/^\d{4}[-./]\d{1,2}[-./]\d{1,2}$/.test(val)) return 'yyyy' + d + 'mm' + d + 'dd';
			if (/^\d{4}[-./]\d{1,2}$/.test(val)) return 'yyyy' + d + 'mm';
			return null;
		}
		function inferFormatFromConstraints(minStr, maxStr) {
			function isToday(s) {
				return (s || '').trim().toLowerCase() === 'today';
			}
			if (isToday(minStr) || isToday(maxStr)) return 'yyyy.mm.dd';

			var pick = minStr || maxStr;
			var d = detectDelim(pick);
			var reYMD = /^\d{4}[-./]\d{1,2}[-./]\d{1,2}$/;
			var reYM = /^\d{4}[-./]\d{1,2}$/;

			if (reYMD.test(minStr) || reYMD.test(maxStr)) return 'yyyy' + d + 'mm' + d + 'dd';
			if (reYM.test(minStr) || reYM.test(maxStr)) return 'yyyy' + d + 'mm';
			return null;
		}

		// 우선순위: data-format > value > min/max > 기본
		var modalFormat = sanitizeFormat(rawFormat) || inferFormatFromInput(inputVal) || inferFormatFromConstraints(minDateStr, maxDateStr) || 'yyyy.mm.dd';

		return (
			'' +
			'<div id="uiCustomRolldate" class="sl-modal modal-select" data-format="' +
			modalFormat +
			'">' +
			'<div class="modal-layer">' +
			'<div class="modal-header"><h5 class="modal-title" data-wai-focus="start">' +
			selectLabel +
			'</h5></div>' +
			'<div class="modal-container"><div class="modal-inner">' +
			stRolldateTemplate.getOptionAreaHtml($input) +
			'</div></div>' +
			'<div class="modal-control"><button type="button" class="se-btn btn-dialog-close" title="팝업닫기"></button></div>' +
			'</div>' +
			'</div>'
		);
	}

	/* ===============================================================
		API
	=============================================================== */
	return {
		init: function () {
			$('.se-rolldate').each(function () {
				var $thisSlt = $(this);
				var $input = $thisSlt.find('input');
				var inputVal = ($input.val() || '').trim();

				if (inputVal.length > 0) {
					$thisSlt.addClass('selected');
					if ($thisSlt.closest('.sp-formset-full').length > 0) {
						$thisSlt.closest('.sp-formset-full').addClass('has-value');
					}
				}
			});
		},
		open: function (_target, _callback) {
			activeRolldate = $(_target);
			var $thisSlt = activeRolldate.closest('.se-rolldate');
			var $input = $thisSlt.find('input');
			var inputVal = ($input.val() || '').trim();
			var selectLabel = $input.attr('title') || '날짜 선택';

			var devCallback = function () {
				if (typeof _callback === 'function') _callback();
			};

			// popup
			var selectPopupHtml = buildModalHtml(selectLabel, $input);
			$('body').append(selectPopupHtml);
			var $modal = $('#uiCustomRolldate');
			$modal.addClass('active');
			setTimeout(function () {
				$modal.addClass('ani');
			}, 60);

			// lock & a11y (있을 때만)
			if (typeof stBodyScroll !== 'undefined' && stBodyScroll.lock) stBodyScroll.lock();
			if (typeof waiPopupFocusCtrl !== 'undefined' && waiPopupFocusCtrl.open) waiPopupFocusCtrl.open();
			setTimeout(function () {
				$('[data-wai-focus="start"]').attr('tabindex', -1).focus();
				activeRolldate.addClass('active');
				devCallback();
			}, 350);

			// sync
			setTimeout(function () {
				initRollingSelect($modal);

				// 입력값 선택
				if (inputVal) {
					setDateFromYmdVal($modal, inputVal);
				} else {
					// 없으면 오늘
					setDateFromInputVal($modal, getTodayString());
				}

				// min/max 기반 show/hide 1차 적용
				updateMonthRange($modal);
				updateDayRange($modal);

				// 마지막 선택 값 기록
				var $root = $modal.find('.se-select-rolling');
				var $cells = $modal.find('.cell');
				$root.attr('data-last-y', String(_currentSelectedNum($cells.eq(0))));
				$root.attr('data-last-m', String(_currentSelectedNum($cells.eq(1))));
				if ($cells.eq(2).length) {
					$root.attr('data-last-d', String(_currentSelectedNum($cells.eq(2))));
				}

				// 스크롤 중앙정렬
				$modal.find('.cell').each(function () {
					scrollToSelected($(this));
				});
			}, 60);
		},
		close: function (_target, _callback) {
			var $thisModal = $(_target).closest('.sl-modal');
			var $modalLayer = $thisModal.find('.modal-layer');
			var transitionDurationTime = parseFloat($modalLayer.css('transition-duration')) * 1000;

			var devCallback = function () {
				if (typeof _callback === 'function') _callback();
			};

			if (typeof stSelect !== 'undefined' && stSelect.modalHeight) {
				$modalLayer.css('bottom', -stSelect.modalHeight(_target));
			}
			$thisModal.removeClass('ani');
			devCallback();
			setTimeout(function () {
				$thisModal.remove();
				if ($('body').find('.sl-modal.active').length == 0 && typeof stBodyScroll !== 'undefined' && stBodyScroll.unlock) stBodyScroll.unlock();
				if (typeof waiPopupFocusCtrl !== 'undefined' && waiPopupFocusCtrl.close) waiPopupFocusCtrl.close();
			}, transitionDurationTime);

			if (activeRolldate && activeRolldate.focus) activeRolldate.focus();
		},
		change: function (_target, _callback) {
			var $thisSlt = activeRolldate.closest('.se-rolldate');
			var $popup = $('#uiCustomRolldate');
			var b = getBounds($popup);

			var devCallback = function () {
				if (typeof _callback === 'function') _callback();
			};

			// 선택 추출
			var selectedValues = [];
			$popup.find('.cell').each(function () {
				var $selected = $(this).find('.btn-option.selected');
				if (!$selected.length) return;
				var selectedVal = $selected.attr('data-rollselect-val') || $selected.text().trim();
				selectedValues.push(selectedVal);
			});

			// 구분자 감지: data-delim → format → 기본 '.'
			var $root = $popup.find('.se-select-rolling');
			var delim = $root.attr('data-delim');
			if (!delim) {
				var fmt = $root.attr('data-format') || '';
				delim = fmt.indexOf('-') > -1 ? '-' : fmt.indexOf('/') > -1 ? '/' : '.';
			}

			var optionVal = b.format.indexOf('dd') > -1 ? selectedValues.slice(0, 3).join(delim) : selectedValues.slice(0, 2).join(delim);

			$thisSlt.addClass('selected');
			$thisSlt.find('input').val(optionVal);
			if ($thisSlt.closest('.sp-formset-full').length > 0) {
				$thisSlt.closest('.sp-formset-full').addClass('has-value');
			}

			devCallback();
			this.close(_target);
		},
		syncScrollOption: function (_target) {
			var $opt = $(_target);
			var $cell = $opt.closest('.cell');
			var $ul = $cell.find('ul');
			var $modal = $('#uiCustomRolldate');
			var $root = $modal.find('.se-select-rolling');
			var idx = $cell.index();

			// 선택 즉시 표시/기억
			$cell.find('.btn-option').removeClass('selected').removeAttr('title');
			$opt.addClass('selected').attr('title', '선택됨');

			var v = _readNum($opt);
			if (idx === 0) $root.attr('data-last-y', String(v));
			else if (idx === 1) $root.attr('data-last-m', String(v));
			else if (idx === 2) $root.attr('data-last-d', String(v));

			// 간이 클램프(가시 범위 내에서 pref<=값 중 최대, 없으면 최솟값)
			function clampSelect($cell, pref, lastKey, kind) {
				if (!$cell.length) return;
				var $btns = $cell.find('li:visible .btn-option');
				if (!$btns.length) return;

				// 정확히 동일값
				var $t = $btns
					.filter(function () {
						return _readNum($(this)) === pref;
					})
					.eq(0);
				if (!$t.length) {
					var best = null,
						bestVal = -Infinity,
						minBtn = null,
						minVal = Infinity;
					$btns.each(function () {
						var n = _readNum($(this));
						if (n <= pref && n > bestVal) {
							bestVal = n;
							best = $(this);
						}
						if (n < minVal) {
							minVal = n;
							minBtn = $(this);
						}
					});
					$t = best || minBtn;
				}
				if ($t && $t.length) {
					$cell.find('.btn-option').removeClass('selected').removeAttr('title');
					$t.addClass('selected').attr('title', '선택됨');
					if (lastKey) $root.attr(lastKey, String(_readNum($t)));
					if (kind) centerSelectedIfVisible($cell, kind);
				}
			}

			// 연/월 변경 시 즉시 범위 반영 + 월/일 보정
			if (idx === 0) {
				updateMonthRange($modal);
				var $m = $modal.find('.cell').eq(1);
				var prefM = parseInt($root.attr('data-last-m'), 10);
				if (isNaN(prefM)) prefM = _currentSelectedNum($m);
				clampSelect($m, prefM, 'data-last-m', 'month');

				updateDayRange($modal);
				var $d = $modal.find('.cell').eq(2);
				if ($d.length) {
					var prefD = parseInt($root.attr('data-last-d'), 10);
					if (isNaN(prefD)) prefD = _currentSelectedNum($d);
					clampSelect($d, prefD, 'data-last-d', 'day');
				}
			} else if (idx === 1) {
				updateDayRange($modal);
				var $d2 = $modal.find('.cell').eq(2);
				if ($d2.length) {
					var prefD2 = parseInt($root.attr('data-last-d'), 10);
					if (isNaN(prefD2)) prefD2 = _currentSelectedNum($d2);
					clampSelect($d2, prefD2, 'data-last-d', 'day');
				}
			}

			// 접근성. 다음요소포커스이동
			function wai_focusNext() {
				// 현재 컬럼(idx) 다음 컬럼
				var $cells = $modal.find('.cell');
				var _nextIdx = idx + 1;
				var $nextCell = $cells.eq(_nextIdx);

				if ($nextCell.length) {
					// 다음 셀의 선택된 옵션(보이는 것 우선)
					var $target = $nextCell.find('li:visible .btn-option.selected').eq(0);

					// selected가 없으면 중앙정렬/재선정 시도 → 그래도 없으면 첫 보이는 옵션
					if (!$target.length) {
						var kind = $nextCell.attr('data-rollselect-option'); // 'year' | 'month' | 'day'
						if (typeof centerSelectedIfVisible === 'function' && kind) {
							centerSelectedIfVisible($nextCell, kind);
							$target = $nextCell.find('li:visible .btn-option.selected').eq(0);
						}
						if (!$target.length) {
							$target = $nextCell.find('li:visible .btn-option').eq(0);
						}
					}

					if ($target && $target.length) {
						$target.focus();
						return;
					}
				}

				// 다음 셀이 없으면 버튼 영역 첫 번째 버튼으로
				var $btnConfirm = $modal.find('.btn-wrap .btn-main:visible').eq(0);
				if ($btnConfirm.length) {
					$btnConfirm.focus();
				}
			}

			// 클릭 컬럼만 짧게 중앙 이동(로직은 이미 확정됨)
			var centerY = $cell.offset().top + $cell.outerHeight() / 2;
			var btnC = $opt.offset().top + $opt.outerHeight() / 2;
			var delta = btnC - centerY;

			// 접근성. 다음요소포커스이동
			if (Math.abs(delta) < 1) {
				setTimeout(wai_focusNext, 60);
				return;
			}

			$ul.addClass('lock-snap')
				.stop(true, false)
				.animate({ scrollTop: $ul.scrollTop() + delta }, 500, 'easeOutCubic', function () {
					$ul.removeClass('lock-snap');

					setTimeout(wai_focusNext, 60); // 접근성. 다음요소포커스이동
				});
		},
		modalHeight: function (_target) {
			var $thisModal = $(_target).closest('.sl-modal');
			var modalH = $thisModal.find('.modal-layer').outerHeight();
			return modalH;
		},
	};
})();

/* 이벤트(공통) */
$(document).on('click', '.se-rolldate .btn-rolldate', function () {
	stRolldate.open($(this));
});
$(document).on('focusout', '.se-rolldate .btn-rolldate', function () {
	$(this).removeClass('active');
});
$(document).on('click', '#uiCustomRolldate .btn-dialog-close', function () {
	stRolldate.close($(this));
});

/* 이벤트(롤링셀렉트) */
$(document).on('click', '#uiCustomRolldate .option-wrap.ty-rolling .btn-option', function () {
	stRolldate.syncScrollOption($(this));
});

$(document).on('click', '#uiCustomRolldate .option-wrap.ty-rolling .btn-main.ty-primary', function () {
	stRolldate.change($(this));
});

/* 이벤트(롤링셀렉트/접근성) */
$(document).on('focus', '.wai-sentinel-before', function (e) {
	var $cell = $(this).closest('.cell');
	if ($cell.prev().length > 0) var $cell = $cell.prev();

	var $sel = $cell.find('li:visible .btn-option.selected').eq(0);
	if (!$sel.length) $sel = $cell.find('li:visible .btn-option').eq(0);

	if ($sel.length) {
		setTimeout(function () {
			$sel[0].focus();
		}, 0);
	}
});

$(document).on('focus', '.wai-sentinel-after', function (e) {
	var $cell = $(this).closest('.cell');
	if ($cell.next().length > 0) var $cell = $cell.next();

	var $sel = $cell.find('li:visible .btn-option.selected').eq(0);
	if (!$sel.length) $sel = $cell.find('li:visible .btn-option').eq(0);

	if ($sel.length) {
		setTimeout(function () {
			$sel[0].focus();
		}, 0);
	}
});

$(document).on('focusin', '#uiCustomRolldate .option-wrap.ty-rolling .btn-option', function (e) {
	var $cell = $(this).closest('.cell');
	if ($cell.next().length == 0) $cell.find('.wai-sentinel-after').hide();
	if ($cell.prev().length == 0) $cell.find('.wai-sentinel-before').hide();
});

/* #################################################################################
	월별 헌금액/누적 헌금액 MGPMNG000100V00M
################################################################################# */
/* =========================================================================
	헌금액캘린더제어
	- prev/next 버튼으로 월 이동
	- 롤데이트팝업 날짜 선택시 바닥화면 년월 텍스트 변경 및 롤데이트 인풋 동기화
	- 외부 콜백: stOffrhisDate.change(fn)
========================================================================= */
var stOffrhisDate = (function () {
	var _onChange = null;

	// ===== 유틸 =====
	function _pad2(n) {
		return (n < 10 ? '0' : '') + n;
	}

	function _sepOf($input) {
		var fmt = $input.attr('data-format');
		if (fmt) {
			var s = fmt.replace(/[yMd]/gi, '').match(/[^yMd]/);
			if (s && s[0]) return s[0];
		}
		var v = $input.val();
		var m = (v || '').match(/[^0-9]/);
		return m ? m[0] : '.';
	}

	function _yyyymmFromStr(str) {
		if (!str) return null;
		var m = String(str).match(/(\d{4})\D?(\d{2})/);
		if (!m) return null;
		return parseInt(m[1], 10) * 100 + parseInt(m[2], 10);
	}

	function _yyyymmFromBtn($btn) {
		var t = $btn.text(); // '2025년 8월'
		var m = t.match(/(\d{4})\D+(\d{1,2})/);
		if (!m) return null;
		return parseInt(m[1], 10) * 100 + parseInt(m[2], 10);
	}

	function _todayYYYYMM() {
		var d = new Date();
		return d.getFullYear() * 100 + (d.getMonth() + 1);
	}

	function _addMonths(yyyymm, delta) {
		var y = Math.floor(yyyymm / 100);
		var m = yyyymm % 100;
		var idx = y * 12 + (m - 1) + delta;
		var ny = Math.floor(idx / 12);
		var nm = (idx % 12) + 1;
		return ny * 100 + nm;
	}

	function _boundYYYYMM($input, attr) {
		var raw = $input.attr(attr);
		if (!raw) return null;
		if (raw === 'today') return _todayYYYYMM();
		var m = String(raw).match(/(\d{4})\D?(\d{2})/); // yyyy.mm / yyyy.mm.dd
		return m ? parseInt(m[1], 10) * 100 + parseInt(m[2], 10) : null;
	}

	function _formatBtnText(val) {
		// 'yyyy.sep.mm' → 'YYYY년 M월'
		var a = String(val).split(/\D+/);
		var y = parseInt(a[0], 10);
		var m = parseInt(a[1], 10);
		return y + '년 ' + m + '월';
	}

	function _currentYYYYMM($wrap) {
		var $input = $wrap.find('.se-rolldate input');
		return _yyyymmFromStr($input.val()) || _yyyymmFromBtn($wrap.find('.btn-offrhis-date'));
	}

	function _clampToBounds($input, yyyymm) {
		var minYM = _boundYYYYMM($input, 'data-mindate');
		var maxYM = _boundYYYYMM($input, 'data-maxdate');
		if (minYM != null && yyyymm < minYM) yyyymm = minYM;
		if (maxYM != null && yyyymm > maxYM) yyyymm = maxYM;
		return yyyymm;
	}

	// 롤데이트 input val과 헌금캘린더 날짜 싱크
	function _initSyncFromInput($scope) {
		$scope.find('.offrhis-graph-date').each(function () {
			var $w = $(this);
			var $input = $w.find('.se-rolldate input');
			var raw = ($input.val() || '').trim();
			var cur = _yyyymmFromStr(raw);
			if (!cur) return;

			cur = _clampToBounds($input, cur);
			_setMonth($w, cur, true); // silent 동기화
		});
	}

	function _setMonth($wrap, yyyymm, silent) {
		if (!yyyymm) return;

		var $input = $wrap.find('.se-rolldate input');
		var sep = _sepOf($input);
		var y = Math.floor(yyyymm / 100);
		var m = yyyymm % 100;
		var val = y + sep + _pad2(m);

		$input.val(val);

		if (typeof formatYearMonth === 'function') {
			$wrap.find('.btn-offrhis-date').text(formatYearMonth(val));
		} else {
			$wrap.find('.btn-offrhis-date').text(_formatBtnText(val));
		}

		if (!silent) {
			$wrap.trigger('offrhis:monthchange', [val, yyyymm]);
			if (typeof _onChange === 'function') _onChange(val, yyyymm, $wrap[0]);
		}
	}

	function _changeMonth($wrap, delta) {
		var $input = $wrap.find('.se-rolldate input');
		var cur = _currentYYYYMM($wrap);
		if (!cur) return;

		var minYM = _boundYYYYMM($input, 'data-mindate');
		var maxYM = _boundYYYYMM($input, 'data-maxdate');

		var next = _addMonths(cur, delta);
		if (minYM != null && next < minYM) return;
		if (maxYM != null && next > maxYM) return;

		_setMonth($wrap, next);
	}

	return {
		init: function (scope) {
			var $scope = scope ? $(scope) : $(document);

			// 바인딩 정리 후 재바인딩(네임스페이스)
			$scope.off('click.offrhisDate', '.offrhis-graph-date .btn-offrhis-prev');
			$scope.off('click.offrhisDate', '.offrhis-graph-date .btn-offrhis-next');
			$(document).off('click.offrhisDate', '#uiCustomRolldate .se-btn.ty-primary');

			_initSyncFromInput($scope);

			$scope.on('click.offrhisDate', '.offrhis-graph-date .btn-offrhis-prev', function () {
				_changeMonth($(this).closest('.offrhis-graph-date'), -1);
			});

			$scope.on('click.offrhisDate', '.offrhis-graph-date .btn-offrhis-next', function () {
				_changeMonth($(this).closest('.offrhis-graph-date'), +1);
			});

			// 롤데이트 확정 버튼과의 동기화
			$(document).on('click.offrhisDate', '#uiCustomRolldate .se-btn.ty-primary', function () {
				$('.offrhis-graph-date').each(function () {
					var $w = $(this);
					var cur = _currentYYYYMM($w);
					if (cur) _setMonth($w, cur);
				});
			});
		},

		change: function (fn) {
			_onChange = fn;
		},

		set: function (target, yyyymm) {
			var $wrap = $(target).closest('.offrhis-graph-date');
			_setMonth($wrap, yyyymm);
		},

		get: function (target) {
			var $wrap = $(target).closest('.offrhis-graph-date');
			return _currentYYYYMM($wrap);
		},

		prev: function (target) {
			var $wrap = $(target).closest('.offrhis-graph-date');
			_changeMonth($wrap, -1);
		},

		next: function (target) {
			var $wrap = $(target).closest('.offrhis-graph-date');
			_changeMonth($wrap, +1);
		},
	};
})();

/* #################################################################################
	range #슬라이더
################################################################################# */
/* 함수 */
var stRange = (function () {
	return {
		singleSlider: function () {
			// single handle
			var range = document.querySelectorAll('.se-range[data-handle="single"]');

			for (var i = 0; i < range.length; i++) {
				noUiSlider.create(range[i], {
					connect: [true, false], // 핸들/슬라이더 사이의 막대제어
					behaviour: 'tap-drag', // 핸들인터렉션
					range: {
						// 범위
						min: Number(range[i].getAttribute('data-min')),
						max: Number(range[i].getAttribute('data-max')),
					},
					start: Number(range[i].getAttribute('data-start')), // 초기핸들 위치
					step: Number(range[i].getAttribute('data-step')), // 변경간격
				});

				// 이벤트
				range[i].noUiSlider.on('update', function (values) {
					if ($(this.target).attr('data-disabled') == 'true') {
						// 비활성화
						this.target.setAttribute('disabled', true);

						// $(this.target).closest('.sp-range').addClass('disabled');
					}
					// $(this.target).closest('.sp-range').find('.max').text(stRange.numberWithCommas(values));
				});
				// range[i].noUiSlider.on('change', function(values) {
				// 	$(this.target).closest('.sp-range').find('.max').text(stRange.numberWithCommas(values));
				// });
			}
		},
		doubleSlider: function () {
			// double handle
			var range = document.querySelectorAll('.se-range[data-handle="double"]');

			for (var i = 0; i < range.length; i++) {
				noUiSlider.create(range[i], {
					connect: true,
					behaviour: 'tap-drag',
					range: {
						min: Number(range[i].getAttribute('data-min')),
						max: Number(range[i].getAttribute('data-max')),
					},
					start: [Number(range[i].getAttribute('data-start-left')), Number(range[i].getAttribute('data-start-right'))],
					step: Number(range[i].getAttribute('data-step')),
				});

				// 이벤트
				range[i].noUiSlider.on('update', function (values) {
					if ($(this.target).attr('data-disabled') == 'true') {
						// 비활성화
						this.target.setAttribute('disabled', true);

						// $(this.target).closest('.se-range').addClass('disabled');
					}
					// $(this.target).closest('.sp-range').find('.min').text(stRange.numberWithCommas(values[0]));
					// $(this.target).closest('.sp-range').find('.max').text(stRange.numberWithCommas(values[1]));
				});
				// range[i].noUiSlider.on('change', function(values) {
				// 	$(this.target).closest('.sp-range').find('.min').text(stRange.numberWithCommas(values[0]));
				// 	$(this.target).closest('.sp-range').find('.max').text(stRange.numberWithCommas(values[1]));
				// });
			}
		},
		singleSliderUpdate: function () {
			// single handle update
			var range = document.querySelectorAll('.sp-range [data-handle="single"]');

			for (var i = 0; i < range.length; i++) {
				range[i].noUiSlider.updateOptions({
					connect: [true, false], // 핸들/슬라이더 사이의 막대제어
					behaviour: 'tap-drag', // 핸들인터렉션
					range: {
						// 범위
						min: Number(range[i].getAttribute('data-min')),
						max: Number(range[i].getAttribute('data-max')),
					},
					start: Number(range[i].getAttribute('data-start')), // 초기핸들 위치
					step: Number(range[i].getAttribute('data-step')), // 변경간격,
				});
			}
		},
		doubleSliderUpdate: function () {
			// double handle update
			var range = document.querySelectorAll('.sp-range [data-handle="double"]');

			for (var i = 0; i < range.length; i++) {
				range[i].noUiSlider.updateOptions({
					connect: true,
					behaviour: 'tap-drag',
					range: {
						min: Number(range[i].getAttribute('data-min')),
						max: Number(range[i].getAttribute('data-max')),
					},
					start: [Number(range[i].getAttribute('data-start-left')), Number(range[i].getAttribute('data-start-right'))],
					step: Number(range[i].getAttribute('data-step')),
				});
			}
		},
		numberWithCommas: function (_n) {
			var n = Math.floor(_n);
			return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
		},
	};
})();

/* #################################################################################
	Dialog
################################################################################# */
/* 함수 */
var stModal = (function () {
	// panning 이동거리 확인용
	var tsY, teY;

	return {
		common: {},
		alert: {
			open: function (_target) {
				if ($(_target).hasClass('active') === true) return;

				if ($(_target).attr('data-animation') == 'off') {
					$(_target).addClass('active');
				} else {
					$(_target).addClass('active');
					setTimeout(function () {
						$(_target).addClass('ani');
					});
				}

				// 바디스크롤 제어
				stBodyScroll.lock();

				// 접근성
				$(_target).find('[data-wai-focus="start"]').attr('tabindex', -1).focus();
				// $('.layout').attr('aria-hidden', true);
			},
			close: function (_target) {
				var $thisModal = $(_target).closest('.sl-modal');

				if ($thisModal.hasClass('modal-alert')) {
					/* animation option */
					// default
					if ($thisModal.attr('data-animation') == 'off') {
						$thisModal.removeClass('active');
						// 바디스크롤 제어
						if ($('body').find('.sl-modal.active').length == 0) stBodyScroll.unlock();
					} else {
						// animation
						$thisModal.removeClass('ani');
						setTimeout(function () {
							$thisModal.removeClass('active');
							// 바디스크롤 제어
							if ($('body').find('.sl-modal.active').length == 0) stBodyScroll.unlock();
						}, 300); //.modal-layer의 transition-duration 만큼 값 넣어서 사용
					}
				}
			},
		},
		popup: {
			open: function (_target) {
				if ($(_target).hasClass('active')) return;
				if ($(_target).attr('data-animation') == 'off') {
					$(_target).addClass('active');
				} else {
					$(_target).addClass('active');
					setTimeout(function () {
						$(_target).addClass('ani');
					});
				}

				// 바디스크롤 제어
				stBodyScroll.lock();

				// 접근성
				$(_target).find('[data-wai-focus="start"]').attr('tabindex', -1).focus();
				// $('.layout').attr('aria-hidden', true);
			},
			close: function (_target) {
				var $thisModal = $(_target).closest('.sl-modal');
				if ($thisModal.hasClass('modal-popup') === true) {
					/* animation option */
					// default
					if ($thisModal.attr('data-animation') == 'off') {
						$thisModal.removeClass('active');
						// 바디스크롤 제어
						if ($('body').find('.sl-modal.active').length == 0) stBodyScroll.unlock();
					} else {
						// animation
						$thisModal.removeClass('ani');
						setTimeout(function () {
							$thisModal.removeClass('active');
							// 바디스크롤 제어
							if ($('body').find('.sl-modal.active').length == 0) stBodyScroll.unlock();
						}, 300); //.modal-layer의 transition-duration 만큼 값 넣어서 사용
					}
				}
			},
		},
		full: {
			open: function (_target, _callback) {
				var $thisModal = $(_target);
				var $modalContainer = $thisModal.find('.modal-container');

				if ($thisModal.hasClass('active') === true) return;
				var devCallback = function () {
					if (typeof _callback === 'function') {
						_callback();
					}
				};

				if ($thisModal.attr('data-animation') == 'off') {
					$thisModal.addClass('active');

					$modalContainer.scrollTop(0);
					devCallback();
				} else {
					$thisModal.addClass('active');
					setTimeout(function () {
						$thisModal.addClass('ani');

						$modalContainer.scrollTop(0);
						devCallback();
					});
				}

				// 바디스크롤 제어
				stBodyScroll.lock();

				// 스크롤인터렉션
				$modalContainer.off('scroll.full').on('scroll.full', function () {
					stModal.full.scroll(_target);
				});

				// 접근성
				$(_target).find('[data-wai-focus="start"]').attr('tabindex', -1).focus();
				// $('.layout').attr('aria-hidden', true);
			},
			close: function (_target, _callback) {
				var $thisModal = $(_target).closest('.sl-modal');
				var $modalContainer = $thisModal.find('.modal-container');

				var devCallback = function () {
					if (typeof _callback === 'function') {
						_callback();
					}
				};

				if ($thisModal.hasClass('modal-full') === true) {
					/* animation option */
					// default
					if ($thisModal.attr('data-animation') == 'off') {
						$thisModal.removeClass('active');
						// 바디스크롤 제어
						if ($('body').find('.sl-modal.active').length == 0) stBodyScroll.unlock();

						devCallback();
					} else {
						// animation
						$thisModal.removeClass('ani');
						setTimeout(function () {
							$thisModal.removeClass('active');
							// 바디스크롤 제어
							if ($('body').find('.sl-modal.active').length == 0) stBodyScroll.unlock();

							devCallback();
						}, 300); //.modal-layer의 transition-duration 만큼 값 넣어서 사용
					}
				}

				// 스크롤인터렉션
				$modalContainer.off('scroll.full');
			},
			scroll: function (_target) {
				// 스크롤인터렉션
				var $thisModal = $(_target).closest('.sl-modal');
				var $modalHeader = $thisModal.find('.modal-header');
				var $modalContainer = $thisModal.find('.modal-container');
				var scrT = $modalContainer.scrollTop();

				// 일반페이지 헤더고정
				if (scrT > 0) {
					$modalHeader.addClass('fixed');
				} else {
					$modalHeader.removeClass('fixed');
				}

				// 인터렉션타이틀
				var $modalMvmtTitle = $thisModal.find('[data-mvmtTitle]');
				var spotTitleMvmt = null;

				if ($modalMvmtTitle.length > 0) {
					var $mvmtTitleHeader = $modalHeader.find('[data-mvmtTitle="header"]');
					var $mvmtTitleContents = $thisModal.find('[data-mvmtTitle="contents"]');
					var spotRange = $modalHeader.outerHeight() / 2;
					var spotTitleMvmt = $mvmtTitleContents.offset().top + scrT - spotRange;

					if (scrT > spotTitleMvmt) {
						if (ui_testMode == true) console.log('인터렉션헤더 노출');

						$mvmtTitleHeader.addClass('mvmt');
					} else {
						if (ui_testMode == true) console.log('인터렉션헤더 숨김');

						$mvmtTitleHeader.removeClass('mvmt');
					}
				}

				// 테스트모드
				if (typeof ui_testMode !== 'undefined' && ui_testMode) {
					console.log('------------------------------------------');
					console.log('target : ' + _target);
					console.log('scrT : ' + scrT);
					console.log('spotTitleMvmt2 : ' + spotTitleMvmt);
				}
			},
		},
		bottom: {
			open: function (_target, _callback) {
				var $thisModal = $(_target).closest('.sl-modal');
				var $modalLayer = $thisModal.find('.modal-layer');
				var $modalContainer = $thisModal.find('.modal-container');

				if ($(_target).hasClass('active')) return;
				var devCallback = function () {
					if (typeof _callback === 'function') {
						_callback();
					}
				};

				if ($(_target).attr('data-animation') == 'off') {
					$(_target).addClass('active');
					$modalLayer.css('bottom', -stModal.bottom.modalHeight(_target));
					setTimeout(function () {
						$modalLayer.css('bottom', 0);

						devCallback();
					});
				} else {
					$(_target).addClass('active');
					$modalLayer.css('bottom', -stModal.bottom.modalHeight(_target));
					setTimeout(function () {
						$modalLayer.css('bottom', 0);
						$(_target).addClass('ani');

						devCallback();
					});
				}

				// 바디스크롤 제어
				stBodyScroll.lock();

				// 스크롤인터렉션
				$modalContainer.off('scroll.bottom').on('scroll.bottom', function () {
					stModal.bottom.scroll(_target);
				});

				// 접근성
				$(_target).find('[data-wai-focus="start"]').attr('tabindex', -1).focus();
				// $('.layout').attr('aria-hidden', true);
			},
			close: function (_target, _callback) {
				var $thisModal = $(_target).closest('.sl-modal');
				var $modalLayer = $thisModal.find('.modal-layer');
				var $modalContainer = $thisModal.find('.modal-container');

				var devCallback = function () {
					if (typeof _callback === 'function') {
						_callback();
					}
				};

				if ($thisModal.hasClass('modal-bottom')) {
					if ($thisModal.attr('data-animation') == 'off') {
						$modalLayer.css('bottom', -stModal.bottom.modalHeight(_target));
						$thisModal.removeClass('active on');

						// 바디스크롤 제어
						if ($('body').find('.sl-modal.active').length == 0) stBodyScroll.unlock();

						devCallback();
					} else {
						$thisModal.removeClass('ani');
						$modalLayer.css('bottom', -stModal.bottom.modalHeight(_target));

						setTimeout(function () {
							$thisModal.removeClass('active on');

							// 바디스크롤 제어
							if ($('body').find('.sl-modal.active').length == 0) stBodyScroll.unlock();

							devCallback();
						}, 300); // .modal-layer의 transition-duration에 맞춤
					}
				}

				// 스크롤인터렉션 해제
				$modalContainer.off('scroll.bottom');
			},
			scroll: function (_target) {
				// 스크롤인터렉션
				var $thisModal = $(_target).closest('.sl-modal');
				var $modalHeader = $thisModal.find('.modal-header');
				var $modalContainer = $thisModal.find('.modal-container');
				var scrT = $modalContainer.scrollTop();

				// 일반페이지 헤더고정
				if (scrT > 0) {
					$modalHeader.addClass('fixed');
				} else {
					$modalHeader.removeClass('fixed');
				}

				// 인터렉션타이틀
				var $modalMvmtTitle = $thisModal.find('[data-mvmtTitle]');
				var spotTitleMvmt = null;

				if ($modalMvmtTitle.length > 0) {
					var $mvmtTitleHeader = $modalHeader.find('[data-mvmtTitle="header"]');
					var $mvmtTitleContents = $thisModal.find('[data-mvmtTitle="contents"]');
					var spotRange = $modalHeader.outerHeight() / 2;
					var spotTitleMvmt = $mvmtTitleContents.offset().top + scrT - spotRange;

					if (scrT > spotTitleMvmt) {
						if (ui_testMode == true) console.log('인터렉션헤더 노출');

						$mvmtTitleHeader.addClass('mvmt');
					} else {
						if (ui_testMode == true) console.log('인터렉션헤더 숨김');

						$mvmtTitleHeader.removeClass('mvmt');
					}
				}

				// 테스트모드
				if (typeof ui_testMode !== 'undefined' && ui_testMode) {
					console.log('------------------------------------------');
					console.log('target : ' + _target);
					console.log('scrT : ' + scrT);
					console.log('spotTitleMvmt2 : ' + spotTitleMvmt);
				}
			},
			panningStart: function (_event) {
				tsY = _event.originalEvent.changedTouches[0].screenY;
			},
			panningEnd: function (_event) {
				teY = _event.originalEvent.changedTouches[0].screenY;
				var movement = tsY - teY;
				if (movement > 50) {
					$('body').find('.sl-modal.ty-panning').addClass('on');
				} else if (movement < 0) {
					$('body').find('.sl-modal.ty-panning').removeClass('on');
				}
			},
			modalHeight: function (_target) {
				/**
				 *  커스텀 셀렉트를 사용 할 경우 애니메이션을 transform으로 조절하면
					modal-layer에 있는 overflow: hidden; 으로 인해서
					모달 바깥 커스텀 셀렉트 영역이 안보이는 현상이 있음.
					그러므로 modal-bottom을 transition으로 이용해 조절하기 위해 필요한 함수
				 */
				var $thisModal = $(_target).closest('.sl-modal');
				var modalH = $thisModal.find('.modal-layer').outerHeight();

				return modalH;
			},
		},
	};
})();

// modal-bottom ty-panning
// 터치 방향 감지
$(document).on('touchstart', '.se-btn.btn-modal-panning', function (_event) {
	stModal.bottom.panningStart(_event);
});

$(document).on('touchend', '.se-btn.btn-modal-panning', function (_event) {
	stModal.bottom.panningEnd(_event);
});

/* #################################################################################
	Toast
################################################################################# */
/* 함수 */
var stToast = (function () {
	return {
		open: function ({
			_target, // 셀렉터
			_conts = '', // 메세지 null 시 마크업에 있는 내용 노출
			_duration = 3000, // 노출시간(ms) 후 자동닫힘 (5000ms(def))
			_position = '', // 노출위치 : bottom(def), top
		}) {
			var $target = $(_target);
			if ($target.hasClass('active') === true) return;

			// 컨텐츠영역
			if (_conts) {
				var $msgBox = $target.find('.toast-conts');
				$msgBox.empty().html(_conts);
			}

			if (_position) {
				$target.attr('data-position', _position);
			}

			var oldTimer = $target.data('toast-timer');
			if (oldTimer) {
				clearTimeout(oldTimer);
			}

			$target.addClass('active');
			setTimeout(function () {
				$target.addClass('ani');
			});
			var timer = setTimeout(function () {
				stToast.close($target);
			}, _duration);
			$target.data('toast-timer', timer);
		},
		close: function (_target) {
			var $target = $(_target).closest('.se-toast');
			var aniDuration = parseFloat(getComputedStyle($target[0]).transitionDuration) * 1000;

			var oldTimer = $target.data('toast-timer');
			if (oldTimer) {
				clearTimeout(oldTimer);
				$target.removeData('toast-timer');
			}

			/* animation */
			$target.removeClass('ani');
			setTimeout(function () {
				$target.removeClass('active').removeAttr('data-position');
			}, aniDuration || 300);
		},
	};
})();

/* #################################################################################
	Snackbar
################################################################################# */
/* 함수 */
var stSnackbar = (function () {
	return {
		open: function ({
			_target, // 셀렉터
			_duration, // 노출시간(ms) 후 자동닫힘 (3000ms(def))
			_position = '', // 노출위치 : bottom(def), top
		}) {
			var $target = $(_target);
			if ($target.hasClass('active') === true) return;

			if (_position) {
				$target.attr('data-position', _position);
			}

			$target.addClass('active');
			setTimeout(function () {
				$target.addClass('ani');
			});

			var oldTimer = $target.data('snackbar-timer');
			if (oldTimer) {
				clearTimeout(oldTimer);
			}

			if (_duration) {
				var timer = setTimeout(function () {
					stSnackbar.close($target);
				}, _duration);
				$target.data('snackbar-timer', timer);
			}

			// 접근성
			// $target.find('[data-wai-focus="start"]').attr('tabindex',-1).focus();
		},
		close: function (_target) {
			var $target = $(_target).closest('.se-snackbar');
			var aniDuration = parseFloat(getComputedStyle($target[0]).transitionDuration) * 1000;

			var oldTimer = $target.data('snackbar-timer');
			if (oldTimer) {
				clearTimeout(oldTimer);
				$target.removeData('snackbar-timer');
			}

			/* animation */
			$target.removeClass('ani');
			setTimeout(function () {
				$target.removeClass('active').removeAttr('data-position');
			}, aniDuration || 300);
		},
	};
})();

/* #################################################################################
	Tooltip
################################################################################# */
/* 함수 */
var stToolip = (function () {
	// var closetime;// 툴팁팁시간설정

	return {
		open: function (_target) {
			var $btn = $(_target);
			var $tooltip = $btn.closest('.se-tooltip');
			var $tooltipLayer = $tooltip.find('.layer-tooltip');

			var layerTopSpace = ($btn.outerHeight() - 16) / 2 + 8; // 툴팁레이어 여유 top 값

			/* 툴팁레이어 노출 */
			if ($tooltip.hasClass('active') === true) {
				// clearTimeout(closetime);// 툴팁팁시간설정
				$tooltip.removeClass('active');

				return;
			} else {
				$('.se-tooltip').removeClass('active');
				$tooltip.addClass('active');

				// 툴팁팁시간설정
				// closetime =  setTimeout(function(){ // 3초 후 사라짐
				// 	$tooltip.removeClass('active');
				// 	clearTimeout(closetime);
				// },3000)

				// 접근성
				$tooltip.find('[data-wai-focus="start"]').attr('tabindex', '-1').focus();
			}

			if ($btn.closest('.modal-container').length) {
				//modal 안에 툴팁 있는 경우
				var $modal = $btn.closest('.modal-layer'),
					$modalHeader = $modal.find('.modal-header'),
					$modalContainer = $modal.find('.modal-container');

				var layoutSpace = 20; // modal container 기본 좌우 여백
				var layerW = $modalContainer.outerWidth() - layoutSpace * 2;
				var layerL = $btn.offset().left - $modal.offset().left - layoutSpace;
				var tooltipTopH = $tooltip.offset().top - ($modal.offset().top + $modalHeader.outerHeight());
				var tooltipBottomH = $modalContainer.outerHeight() - tooltipTopH;
			} else {
				//container 안에 툴팁 있는 경우
				var layoutSpace = 25; // 레이아웃 기본 좌우 여백
				var layerW = $(window).outerWidth() - layoutSpace * 2;
				var layerL = $btn.offset().left - layoutSpace;
				var tooltipTopH = $tooltip.offset().top - $(window).scrollTop() + $tooltip.outerHeight();
				var tooltipBottomH = $(window).outerHeight() - tooltipTopH;
			}

			/* 툴팁레이어 크기, 위치 설정 */
			$tooltipLayer.css({
				width: layerW,
				left: -layerL,
			});

			/* 툴팁레이어 방향 설정 */
			var layerH = $tooltipLayer.outerHeight();

			if (tooltipBottomH <= layerH) {
				// 툴팁 아래 공간 없을 때
				$tooltipLayer.css('top', -layerH - layerTopSpace);
			} else {
				// 툴팁 아래 공간 있을 때
				$tooltipLayer.css('top', $tooltip.outerHeight() + layerTopSpace);
			}
		},
		close: function (_target) {
			var $btn = $(_target);
			var $tooltip = $btn.closest('.se-tooltip');

			// clearTimeout(closetime);// 툴팁팁시간설정
			$tooltip.removeClass('active');

			// 접근성
			$tooltip.find('[data-tooltip="open"]').focus();
		},
	};
})();

/* 이벤트 */
$(document).on('click', '[data-tooltip="open"]', function () {
	stToolip.open($(this));
});

$(document).on('click', '[data-tooltip="close"]', function () {
	stToolip.close($(this));
});

/* #################################################################################
	Tab
################################################################################# */
var stTab = (function () {
	return {
		init: function () {},
		toggle: function (_target) {
			var $tabBtn = $(_target),
				$tabList = $tabBtn.closest('li'),
				$tab = $tabBtn.closest('.se-tab');

			if (!$tab.data('tab-id') == (null || '')) {
				// data-attribute가 있을 때 탭기능 활성화
				var tabId = $tab.data('tab-id'); // 탭아이디
				var tabIndex = $tabList.index(); // 활성화된 탭인덱스

				// 탭활성화
				$tabList.addClass('active').siblings().removeClass('active');
				$tabBtn.attr('title', '선택됨');
				$tabList.siblings('li').find('.se-btn').removeAttr('title');

				// 탭컨텐츠활성화
				$('.se-tab-conts[data-tab-target="' + tabId + '"]')
					.children('.el-tabcont')
					.eq(tabIndex)
					.addClass('active')
					.siblings()
					.removeClass('active');
			}
		},
	};
})();

/* 이벤트 */
$(document).on('click', '.se-tab .se-btn', function () {
	stTab.toggle($(this));
});

/* #################################################################################
	Accordion
################################################################################# */
/* 함수 */
var stAccordion = (function () {
	return {
		init: function () {
			// 초기화
			$('.se-accordion[data-accordion="wrap"]').each(function () {
				for (var i = 0; i < $(this).find('[data-accordion="list"]').length; i++) {
					var $accordList = $(this).find('[data-accordion="list"]').eq(i);
					var $accordTrigger = $accordList.find('[data-accordion="trigger"]');

					if ($accordList.hasClass('active') === true) {
						$accordTrigger.attr('aria-expanded', true);
					} else {
						$accordTrigger.attr('aria-expanded', false);
					}
				}
			});
		},
		toggle: function (_target) {
			// 토글
			var $accordTrigger = $(_target);
			var $accordList = $accordTrigger.closest('[data-accordion="list"]');

			if ($accordList.hasClass('active') === true) {
				// 닫기
				$accordList.removeClass('active');
				$accordList.find('.accrd-conts-area').slideUp(400, 'easeOutCubic');
				$accordTrigger.attr('aria-expanded', false);
			} else {
				// 열기
				$accordList.addClass('active');
				$accordList.find('.accrd-conts-area').slideDown(400, 'easeOutCubic');
				$accordTrigger.attr('aria-expanded', true);
			}
		},
		accordion: function (_target) {
			var $accordTrigger = $(_target);
			var $accordList = $accordTrigger.closest('[data-accordion="list"]');
			var $accordOtherList = $accordTrigger.closest('[data-accordion="wrap"]').find('[data-accordion="list"]');

			if ($accordList.hasClass('active') === true) {
				$accordList.removeClass('active');
				$accordTrigger.attr('aria-expanded', false);
			} else {
				$accordOtherList.removeClass('active');
				$accordList.addClass('active');

				$accordOtherList.find('[data-accordion="trigger"]').attr('aria-expanded', false);
				$accordTrigger.attr('aria-expanded', true);
			}
		},
	};
})();

/* 이벤트 */
$(document).on('click', '[data-accordion-type="toggle"] [data-accordion="trigger"]', function (e) {
	e.preventDefault();
	e.stopPropagation();
	stAccordion.toggle($(this));
});

$(document).on('click', '[data-accordion-type="accord"] [data-accordion="trigger"]', function (e) {
	e.preventDefault();
	e.stopPropagation();
	stAccordion.accordion($(this));
});

/* #################################################################################
	imgConvert
################################################################################# */
// var ui_fnName = (function(){
// 	return {
// 		init: function(){
// 			console.log('init')
// 		},
// 		methodName: function(){
// 			console.log('methodName')
// 		}
// 	};
// })();

// 배경용img태그CSS전환
var ui_chruchBgCvrt = function () {
	var imgSrc = $('body').find('.ch-bgimg img').attr('src');
	var bgAttr = 'url(' + imgSrc + ')';
	$('.ch-bg-area').css({ backgroundImage: bgAttr });
};

/* #################################################################################
	회원가입 본인인증인터렉션
################################################################################# */
var ui_signupList = (function () {
	return {
		// init: function(){
		// 	console.log('init')

		// 	$('.btn-wrap')
		// },
		stepOpen: function (stepNum) {
			$('.signup-formlist [data-signup-step="' + stepNum + '"]').addClass('active');
			setTimeout(function () {
				$('.signup-formlist [data-signup-step="' + stepNum + '"]').addClass('open');
			}, 80);
			setTimeout(function () {
				$('.signup-formlist [data-signup-step="' + stepNum + '"]').addClass('mvmt');
			}, 100);

			setTimeout(function () {
				$('.signup-formlist [data-signup-step="' + stepNum + '"]').addClass('unlock-h');
			}, 500);

			$('.signup-formlist [data-signup-step="' + stepNum + '"]')
				.siblings()
				.find('.focus')
				.removeClass('focus');
		},
	};
})();

/* #################################################################################
	커스텀모바일키보드
################################################################################# */
var stKeyboard = (function () {
	var _config = {
		maxLength: 9,
		selector: {
			numberDisplay: '.se-keyboard-number .val-num',
			unitDisplay: '.se-keyboard-number .val-unit',
			summaryDisplay: '.se-value-summary',
			numButton: '.btn-sekeyboard-num',
			quicknumButton: '.btn-sekeyboard-quicknum',
			delButton: '.btn-sekeyboard-del',
			resetButton: '.btn-sekeyboard-reset',
		},
		root: null, // 옵션으로 넘긴 루트 캐시
	};

	var _state = { value: '' };

	function _formatNumber(val) {
		return val.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
	}

	function _renderValue() {
		var val = _state.value || '0';
		var formatted = _formatNumber(val);

		var $scope = _config.root || $(document);
		$scope.find(_config.selector.numberDisplay).text(formatted);

		// reset 버튼 토글
		_toggleResetButton();

		stKeyboard.renderSummary();
	}

	// reset 버튼 토글 유틸
	function _toggleResetButton() {
		var $scope = _config.root || $(document);
		var $btn = $scope.find(_config.selector.resetButton);
		var hasValue = parseInt(_state.value || '0', 10) > 0;

		if (hasValue) {
			$btn.show();
		} else {
			$btn.hide();
		}
	}

	function _maxValueByLength(len) {
		var s = '';
		for (var i = 0; i < len; i++) s += '9';
		return s;
	}

	function _addAmount(amount) {
		amount = _toInt(amount, 0);
		if (amount <= 0) return;

		var cur = parseInt(_state.value || '0', 10);
		if (isNaN(cur)) cur = 0;

		var nextNum = cur + amount;
		var nextStr = String(nextNum);

		// 자리수 초과 시 최대치로 컷
		var maxStr = _maxValueByLength(_config.maxLength);
		if (nextStr.length > _config.maxLength) {
			_state.value = maxStr;
		} else {
			_state.value = nextStr;
		}
		_renderValue();
	}

	// -------- 유효성 검사 & 설정 유틸 --------
	function _toInt(n, def) {
		n = parseInt(n, 10);
		return isNaN(n) ? def : n;
	}
	function _applyMaxLength(n) {
		var v = _toInt(n, _config.maxLength);
		if (v < 1) v = 1;
		if (v > 16) v = 16;
		_config.maxLength = v;

		if (_state.value && _state.value.length > _config.maxLength) {
			_state.value = _state.value.slice(0, _config.maxLength);
			_renderValue();
		}
	}

	return {
		init: function (options) {
			options = options || {};
			_config.root = options.root ? $(options.root) : null;

			if (typeof options.maxLength !== 'undefined') {
				_applyMaxLength(options.maxLength);
			} else {
				var $scope0 = _config.root || $(document);
				var dataLen = $scope0.attr && $scope0.attr('data-sekeyboard-maxlength');
				if (typeof dataLen !== 'undefined') {
					_applyMaxLength(dataLen);
				}
			}

			var self = this;
			var $scope = _config.root || $(document);

			$scope
				.find(_config.selector.numButton)
				.off('click.stkb')
				.on('click.stkb', function () {
					self.append($(this).data('sekeyboard-val'));
				});
			$scope
				.find(_config.selector.delButton)
				.off('click.stkb')
				.on('click.stkb', function () {
					self.delete();
				});
			$scope
				.find(_config.selector.resetButton)
				.off('click.stkb')
				.on('click.stkb', function () {
					self.reset();
				});

			$scope
				.find(_config.selector.quicknumButton)
				.off('click.stkb')
				.on('click.stkb', function () {
					var inc = $(this).data('sekeyboard-val'); // 예: "100000"
					_addAmount(inc);
				});

			// prefill
			var $target = $('[data-sekeyboard-target="val"]');
			if ($target.length) {
				var targetVal = $target.text().replace(/\D/g, '');
				self.setValue(targetVal || '0');
			} else {
				_renderValue();
			}
		},

		setMaxLength: function (n) {
			_applyMaxLength(n);
		},
		getMaxLength: function () {
			return _config.maxLength;
		},

		append: function (val) {
			var remain = _config.maxLength - _state.value.length;
			if (remain <= 0) return;

			if (val === '00' && (_state.value === '' || _state.value === '0')) return;
			if (val === '0' && _state.value === '') return;
			if (_state.value === '0') _state.value = '';
			if (val.length > remain) {
				val = val.slice(0, remain);
			}

			_state.value += val;
			_renderValue();
		},
		delete: function () {
			_state.value = _state.value.slice(0, -1);
			_renderValue();
		},
		reset: function () {
			_state.value = '';
			_renderValue();
		},
		setValue: function (val) {
			var numeric = String(val).replace(/\D/g, '') || '0';
			_state.value = numeric.slice(0, _config.maxLength);
			_renderValue();
		},
		getValue: function () {
			return _state.value;
		},
		getFormattedValue: function () {
			return _formatNumber(_state.value || '0');
		},

		renderSummary: function () {
			var raw = _state.value;
			var $summary = $(_config.selector.summaryDisplay);
			var $valNum = $summary.find('.val-num');
			var $valUnit = $summary.find('.val-unit');

			var num = parseInt(raw, 10);
			if (isNaN(num) || num <= 0) {
				$valNum.text('0');
				if ($valUnit.length) {
					$valUnit.text('원');
				} else {
					$valNum.text('0원');
				}
				return;
			}
			var fmt = function (n) {
				return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
			};
			var UNIT_JO = 1000000000000;
			var UNIT_EOK = 100000000;
			var UNIT_MAN = 10000;

			var parts = [];
			var rest = num;

			if (rest >= UNIT_JO) {
				var jo = Math.floor(rest / UNIT_JO);
				parts.push(fmt(jo) + '조');
				rest = rest % UNIT_JO;
			}
			if (rest >= UNIT_EOK) {
				var eok = Math.floor(rest / UNIT_EOK);
				parts.push(fmt(eok) + '억');
				rest = rest % UNIT_EOK;
			}
			if (rest >= UNIT_MAN) {
				var man = Math.floor(rest / UNIT_MAN);
				parts.push(fmt(man) + '만');
				rest = rest % UNIT_MAN;
			}
			if (rest > 0) {
				parts.push(fmt(rest));
			}

			var bodyText = parts.join(' ');
			if ($valUnit.length) {
				$valNum.text(bodyText);
				$valUnit.text('원');
			} else {
				$valNum.text(bodyText + '원');
			}
		},
	};
})();

// 접근성
$(document).on('click', '.se-value .btn-sekeyboard-reset', function () {
	$(this).closest('.se-value').find('.val-num').attr('tabindex', -1).focus();
});

/* #################################################################################
	퍼즐 레이어
################################################################################# */
var ui_puzzleLayer = (function () {
	return {
		open: function (_target, _callback) {
			var devCallback = function () {
				if (typeof _callback === 'function') _callback();
			};

			if ($(_target).hasClass('active')) return;
			if ($(_target).attr('data-animation') == 'off') {
				$(_target).addClass('active');
			} else {
				$(_target).addClass('active');
				setTimeout(function () {
					$(_target).addClass('ani');
				});
			}

			// 바디스크롤 제어
			stBodyScroll.lock();

			// 접근성
			$(_target).find('[data-wai-focus="start"]').attr('tabindex', -1).focus();
			// $('.layout').attr('aria-hidden', true);

			devCallback();
		},
		close: function (_target, _callback) {
			var $thisLayer = $(_target).closest('.layer-puzzle');

			var devCallback = function () {
				if (typeof _callback === 'function') _callback();
			};

			if ($thisLayer.attr('data-animation') == 'off') {
				$thisLayer.removeClass('active');
				// 바디스크롤 제어
				if ($('body').find('.sl-modal.active').length == 0) stBodyScroll.unlock();

				devCallback();
			} else {
				// animation
				$thisLayer.removeClass('ani');
				setTimeout(function () {
					console.log($thisLayer);
					$thisLayer.removeClass('active');
					// 바디스크롤 제어
					if ($('body').find('.sl-modal.active').length == 0) stBodyScroll.unlock();

					devCallback();
				}, 300); //.modal-layer의 transition-duration 만큼 값 넣어서 사용
			}
		},
	};
})();

/* #################################################################################
	circleGraph
################################################################################# */
var ui_circleGraph = (function () {
	return {
		init: function ($container, percent = 0, duration = 2000) {
			var radius = 100;
			var circumference = 2 * Math.PI * radius;
			var ratio = percent / 100;
			var offset = circumference * (1 - ratio);

			// 해당 컨테이너 안에서만 찾기
			var $progress = $container.find('.graph-progress');

			$progress.css({
				'stroke-dasharray': circumference,
				'stroke-dashoffset': circumference,
				transition: `stroke-dashoffset ${duration}ms linear`,
			});

			requestAnimationFrame(() => {
				$progress.css('stroke-dashoffset', offset);
			});

			this.circle($container, percent, duration);
		},
		circle: function ($container, percent, duration) {
			var $orbit = $container.find('.graph-circle')[0];
			var $circle = $container.find('.progress-circle');

			var r = $orbit.r.baseVal.value;
			var cx = $orbit.cx.baseVal.value;
			var cy = $orbit.cy.baseVal.value;

			var start = -90; // 12시 방향
			var end = start + 360 * (percent / 100);

			// stroke 애니메이션 끝난 후 점 위치만 잡고 나타내기
			setTimeout(() => {
				var rad = (end * Math.PI) / 180;
				var x = cx + r * Math.cos(rad) - $circle.width() / 2;
				var y = cy + r * Math.sin(rad) - $circle.height() / 2;

				$circle.css({
					left: x + 'px',
					top: y + 'px',
					opacity: 1, // fade in
					transition: 'opacity 0.3s ease',
				});
			}, duration + 100); // stroke 애니메이션 끝난 시점
		},
		reset: function () {
			var radius = 100;
			var circumference = 2 * Math.PI * radius;

			// 모든 stroke 리셋
			$('.graph-progress').each(function () {
				$(this).css({
					'stroke-dasharray': circumference,
					'stroke-dashoffset': circumference,
					transition: 'none',
				});
			});

			// 모든 아이콘을 12시 방향으로 리셋
			$('.progress-circle').each(function (i) {
				var $orbit = $('.graph-circle')[i];
				var r = $orbit.r.baseVal.value;
				var cx = $orbit.cx.baseVal.value;
				var cy = $orbit.cy.baseVal.value;

				var rad = (-90 * Math.PI) / 180; // 12시
				var x = cx + r * Math.cos(rad) - $(this).width() / 2;
				var y = cy + r * Math.sin(rad) - $(this).height() / 2;

				$(this).css({ left: x + 'px', top: y + 'px' });
			});
		},
	};
})();
