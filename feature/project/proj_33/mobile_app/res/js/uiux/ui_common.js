/* v1.0 | 2024-03-11 */
/** -------------------------------------------
    대분류
---------------------------------------------*/
/* 소분류 */

// 기타설명



/** -------------------------------------------
	테스트용 임시소스
---------------------------------------------*/
ui_consoleMode = false // 테스트용 콘솔모드(배포시 false)
// 퍼블화면용임시 com
if( ui_consoleMode == true ){
	var com = {
		datepicEvent:function(){
		},
		datepicInlineEvent:function(){
		}
	};
};

// 삭제예정
/** -------------------------------------------
	임시, 프로토타입을 위한 함수
---------------------------------------------*/
// URL 파라메터 전달
// function getParam(sname) {
// 	var params = location.search.substr(location.search.indexOf("?") + 1);
// 	var sval = "";
// 	params = params.split("&");
// 	for (var i = 0; i < params.length; i++) {
// 		temp = params[i].split("=");
// 		if ([temp[0]] == sname) { sval = temp[1]; }
// 	}
// 	return sval;
// }
// var msMode = getParam('m');
// var msParam = getParam('p');
// if (msMode == 'prototype') {
// 	document.write('<script src="../../res/js/uiux/ui_prototype.js"></script>');
// }



/** -------------------------------------------
    초기이벤트
---------------------------------------------*/
$(window).on('load', function(){
	stLayout.init();//Layout #레이아웃
	stLayer.panning.init();//패닝팝업(15분도시)
	stInput.init();//Input #인풋
	stDatepicker.init();//Date Picker #데이트피커
	stSelect.init();//Select #셀렉트
	stAccordion.init();//Accordion #아코디언
	imgAlign.init();//이미지정렬처리
});

$(window).on('scroll', function() {
});



/** -------------------------------------------
    화면전환시 계속 load할 fn
---------------------------------------------*/
var ui_reload = function(){
	stLayout.init();//Layout #레이아웃
	imgAlign.reload();//이미지정렬처리
};



/** -------------------------------------------
    Layout #레이아웃
---------------------------------------------*/
var stLayout = (function(){
	return {
		init: function(){
			var $layout = $('.layout');
			var $header = $('.layout .header');
			var $contentsArea = $('.layout .contents-area');
			var $contentsBottomArea = $('.layout .contents-bottom-area');

			var headerH = $header.outerHeight();

			var contenstBottomH = $contentsBottomArea.outerHeight();

			/*
				페이지구분
				프로세스화면 : data-layout-type="process"
				15분도시 : data-layout-type="map"
				My플랫폼 : data-layout-type="myplatform"
			*/
			if( $contentsArea.attr('data-layout-type') == 'map'){
				headerH = 0
				$header.addClass('ty-shadow');
			};

			// if( $contentsArea.attr('data-layout-type') == 'myplatform'){
			// 	headerH = 0
			// 	$header.addClass('ty-none-shadow');
			// }

			if( $contentsArea.attr('data-layout-type') == 'top-expand'){
				headerH = 0
			};

			$contentsArea.css({
				'padding-top' : headerH,
				'padding-bottom' : contenstBottomH
				// 'padding-top' : 'calc('+ headerH + 'px + env(safe-area-inset-top))',
				// 'padding-bottom' : 'calc('+ contenstBottomH + 'px + env(safe-area-inset-bottom))'
			});

			$contentsBottomArea.css({
				'margin-top' : -contenstBottomH
			});



			// 기타 레이아웃 요소
			var $fakeArea = $('[data-fake-area="el"]')
			var fakeAreaH = $fakeArea.outerHeight()
			var fakeAreaClassName = $('[data-fake-area="el"]').attr('class')

			if( $fakeArea.length > 0 ){
				setTimeout(function(){
					$('[data-fake-area='+ fakeAreaClassName +']').outerHeight(fakeAreaH)
				});
			}else{
				return false
			}

		},
		scroll: function(){
			var $header = $('.layout .header');
			var scrT = $(window).scrollTop();

			
			if( $header.is('.ty-shadow-black') == true ){// 페이지타이틀에 걸치면 header fixed

				if( $('.layout').find('.el-titl-area .page-titl').length > 0 ){
					var spotPoint = $('.layout').find('.el-titl-area .page-titl').offset().top - 40;

				}else if( $('.layout').find('.board-list.ty-box .board-titl').length > 0 ){
					var spotPoint = $('.layout').find('.board-list.ty-box .board-titl').offset().top - 40;

				}else if( $('.layout').find('.policy-list.ty-box .page-titl').length > 0 ){
					var spotPoint = $('.layout').find('.policy-list.ty-box .page-titl').offset().top - 40;
				};

				if( scrT > spotPoint ){
					$header.addClass('fixed');
				}else{
					$header.removeClass('fixed');
				};

			}else{
				// 일반페이지
				if( scrT > 0 ){
					$header.addClass('fixed');
					
				}else{
					$header.removeClass('fixed');
	
				};
			};
			
		}
	};
})();


$(window).on('scroll', function(){
	stLayout.scroll();
});



// BodyScroll #바디스크롤
var stBodyScroll = (function(){
	return {
		offScroll: function(){
			$('body').addClass('hidden');
			$('.layout').attr('aria-hidden', true)
		},
		onScroll: function(){
			$('body').removeClass('hidden');
			$('.layout').attr('aria-hidden', false)
		}
	};
})();




/** -------------------------------------------
    Input #인풋
---------------------------------------------*/
/* 함수 */
var stInput = (function(){
	var stInputIsClear = false; // 인풋clear 체크용

	return {
		init : function() {
			$('.se-textfield').each(function(){
				// value 확인
				if ( $(this).find('input').val().length > 0 ) {
					$(this).addClass('has-value');
				}

				// sp-formset-full 있는 경우 value 확인
				if ( $(this).closest('.sp-formset-full').length > 0 && $(this).closest('.sp-formset-full').find('input').val().length > 0 ) {
					$(this).closest('.sp-formset-full').addClass('has-value');
					$(this).removeClass('has-value')
				};
			});
		},
		focus : function(){
			stInputIsClear = true;
		},
		focusout : function(){
			stInputIsClear = false;
		},
		clear : function(_target){
			var $input = $(_target),
				$inputP = $input.closest('.se-textfield'),
				$inputClear = $inputP.find('.textfield-clear');

				$inputP.removeClass('clear'); // 활성화된 인풋만 문구삭제버튼 활성화

			if ( stInputIsClear == true ) {
				if ( $input.prop('readonly') || $input.prop('disabled') ) return;

				if ( $inputP.find('input').val().length > 0 && $inputClear.length > 0 ) { // 인풋에 값이 있고 문구삭제 버튼이 있을 때
					$inputP.addClass('clear');
				} else {
					$inputP.removeClass('clear');
				};

				// sp-formset-full 있는 경우 문구삭제버튼 활성화
				if ( $input.closest('.sp-formset-full').length > 0 && $inputP.find('input').val().length > 0 ) {
					$inputP.closest('.sp-formset-full').find('.se-textfield').addClass('clear');
				};
			} else {
				$inputP.removeClass('clear');
			};
		},
		value : function(_target){
			var $input = $(_target),
				$inputP = $input.closest('.se-textfield');

			if ( $input.val().length > 0 ) {
				$inputP.addClass('has-value');
			} else {
				$inputP.removeClass('has-value');
			};

			// sp-formset-full 있는 경우 value 확인
			if ( $input.closest('.sp-formset-full').length > 0 ) {
				var $inputs = $input.closest('.sp-formset-full').find('input');
				var num = 0;

				$inputs.each(function(){
					num += Number($(this).val().length);
				});

				if ( num > 0 ) {
					$input.closest('.sp-formset-full').addClass('has-value');
					$inputP.removeClass('has-value');
				} else {
					$input.closest('.sp-formset-full').removeClass('has-value');
					$inputP.removeClass('has-value');
				};
			};
		}
	};

})();

/* 이벤트 */
$(document).on('focus keyup', '.se-textfield input', function() {
	stInput.focus();
	stInput.clear($(this));
	stInput.value($(this));
});

$(document).on('click', '.se-textfield .textfield-clear', function() {
	// sp-formset-full 있는 경우
	if ( $(this).closest('.sp-formset-full').length > 0 ) {
		var inputnum = $(this).closest('.sp-formset-full').find('input').length;
		var clearnum = $(this).closest('.sp-formset-full').find('.textfield-clear').length;

		if ( inputnum > clearnum ) {
			$(this).closest('.sp-formset-full').find('input').val('');
			$(this).closest('.sp-formset-full').removeClass('has-value');
		};
	};

	$(this).closest('.se-textfield').find('input').val('');
	stInput.focusout();
	stInput.clear($(this));
	stInput.value($(this));
});

$(document).on('focusout','.se-textfield .textfield-clear', function(){
	stInput.focusout();
	stInput.clear($(this));
});

// 인풋이외 영역 클릭시 문구삭제 버튼 숨김
$(document).on('click', function(e){
	if ( e.target.nodeName.toLowerCase() != 'input' && !$(e.target).hasClass('textfield-clear') && !$(e.target).hasClass('se-textfield') ) {
		$('.se-textfield').removeClass('clear');
	};
});


// 삭제예정 240311
/** -------------------------------------------
    range #슬라이더
---------------------------------------------*/
/* 함수 */
// var stRange = (function(){
// 	return {
// 		singleSlider : function() { // single handle
// 			var range = document.querySelectorAll('.sp-range [data-handle="single"]');

// 			for ( var i = 0; i < range.length; i++ ) {
// 				noUiSlider.create( range[i], {
// 					connect: [true,false], // 핸들/슬라이더 사이의 막대제어
// 					behaviour: 'tap-drag', // 핸들인터렉션
// 					range: { // 범위
// 						'min': Number(range[i].getAttribute('data-min')),
// 						'max': Number(range[i].getAttribute('data-max'))
// 					},
// 					start: Number(range[i].getAttribute('data-start')), // 초기핸들 위치
// 					step: Number(range[i].getAttribute('data-step')) // 변경간격
// 				});

// 				// 이벤트
// 				range[i].noUiSlider.on('update', function(values) {
// 					if ( $(this.target).data('disabled') == true ) { // 비활성화
// 						$(this.target).closest('.sp-range').addClass('disabled');
// 						this.target.setAttribute('disabled', true);
// 					}
// 					$(this.target).closest('.sp-range').find('.max').text(stRange.numberWithCommas(values));
// 				});
// 				range[i].noUiSlider.on('change', function(values) {
// 					$(this.target).closest('.sp-range').find('.max').text(stRange.numberWithCommas(values));
// 				});
// 			}
// 		},
// 		doubleSlider : function() { // double handle
// 			var range = document.querySelectorAll('.sp-range [data-handle="double"]');

// 			for ( var i = 0; i < range.length; i++ ) {
// 				noUiSlider.create( range[i], {
// 					behaviour: 'tap-drag',
// 					connect: true,
// 					range: {
// 						'min': Number(range[i].getAttribute('data-min')),
// 						'max': Number(range[i].getAttribute('data-max'))
// 					},
// 					start: [Number(range[i].getAttribute('data-start-left')),Number(range[i].getAttribute('data-start-right'))],
// 					step: Number(range[i].getAttribute('data-step'))
// 				});

// 				// 이벤트
// 				range[i].noUiSlider.on('update', function(values) {
// 					if ( $(this.target).data('disabled') == true ) { // 비활성화
// 						$(this.target).closest('.sp-range').addClass('disabled');
// 						this.target.setAttribute('disabled', true);
// 					}
// 					$(this.target).closest('.sp-range').find('.min').text(stRange.numberWithCommas(values[0]));
// 					$(this.target).closest('.sp-range').find('.max').text(stRange.numberWithCommas(values[1]));
// 				});
// 				range[i].noUiSlider.on('change', function(values) {
// 					$(this.target).closest('.sp-range').find('.min').text(stRange.numberWithCommas(values[0]));
// 					$(this.target).closest('.sp-range').find('.max').text(stRange.numberWithCommas(values[1]));
// 				});
// 			}
// 		},
// 		singleSliderUpdate : function() { // single handle update
// 			var range = document.querySelectorAll('.sp-range [data-handle="single"]');

// 			for ( var i = 0; i < range.length; i++ ) {
// 				range[i].noUiSlider.updateOptions({
// 					connect: [true,false], // 핸들/슬라이더 사이의 막대제어
// 					behaviour: 'tap-drag', // 핸들인터렉션
// 					range: { // 범위
// 						'min': Number(range[i].getAttribute('data-min')),
// 						'max': Number(range[i].getAttribute('data-max'))
// 					},
// 					start: Number(range[i].getAttribute('data-start')), // 초기핸들 위치
// 					step: Number(range[i].getAttribute('data-step')), // 변경간격,
// 				});
// 			}
// 		},
// 		doubleSliderUpdate : function() { // double handle update
// 			var range = document.querySelectorAll('.sp-range [data-handle="double"]');

// 			for ( var i = 0; i < range.length; i++ ) {
// 				range[i].noUiSlider.updateOptions({
// 					behaviour: 'tap-drag',
// 					connect: true,
// 					range: {
// 						'min': Number(range[i].getAttribute('data-min')),
// 						'max': Number(range[i].getAttribute('data-max'))
// 					},
// 					start: [Number(range[i].getAttribute('data-start-left')),Number(range[i].getAttribute('data-start-right'))],
// 					step: Number(range[i].getAttribute('data-step'))
// 				});
// 			}
// 		},
// 		numberWithCommas : function( _n ) {
// 			var n = Math.floor(_n);
// 			return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
// 		}
// 	}
// })();



/** -------------------------------------------
    프로세스폼요소 추가처리
---------------------------------------------*/
// 프로세스폼요소
$(document).on('focus', '.sp-formset-full input, .sp-formset-full textarea, .sp-formset-full button', function(){
	var $this = $(this);
	// if( $this.attr('data-actform-option') == 'trigger' ) return false

	if( $this.attr('readonly') != 'readonly' && $this.attr('disabled') != 'disabled' ){
		$this.closest('.sp-formset-full').addClass('focus');
	};
});

$(document).on('focusout', '.sp-formset-full input, .sp-formset-full textarea, .sp-formset-full button', function(){
	var $this = $(this);
	// if( $this.attr('data-actform-option') == 'trigger' ) return false

	var $formset = $this.closest('.sp-formset-full');
	var picker = $('body').find('.sl-modal.modal-picker.active');
	var select = $('body').find('.sl-modal.modal-select.active');

	if( picker.length == 0 && select.length == 0 ){
		$formset.removeClass('focus');
	};
});


// 프로세스폼요소 - 강제포커스
function actformHasVal(_target){
	var $this = _target
	$this.closest('[data-actform-option="wrap"]').removeClass('valuehidden').addClass('focus');
	$this.closest('[data-actform-option="wrap"]').find('[data-actform-option="hidden"]').attr('aria-hidden', 'false');
	$this.hide();

	// 추후보안키패드트리거버튼 클릭으로 교체
	$this.find('[data-wai-focus="keypad"]').focus();
	setTimeout(function(){ $this.find('.sp-formgrid .se-textfield:last-child input').focus(); },150);
};

var actformHasVal = {
	unlock: function(_target){
		var $this = _target;
		$this.closest('[data-actform-option="wrap"]').removeClass('valuehidden').addClass('focus');
		$this.closest('[data-actform-option="wrap"]').find('[data-actform-option="hidden"]').attr('aria-hidden', 'false');
		$this.hide();
	},
	focus: function(_target){
		var $el = $(_target);
		$el.focus();
		setTimeout(function(){
			$el.focus();
		},150);

	}
};

$(document).on('click', '.btn-faketrigger[data-actform-option="trigger"]', function(){
	actformHasVal.unlock($(this));
	actformHasVal.focus('[data-actform-option="fistfocus"]');
});



/** -------------------------------------------
    Date Picker #데이트피커
---------------------------------------------*/
/* 함수 */
var activeDateInput
var stDatepicker = (function(){
	// 삭제예정
	// var cur = -1, prv = -1;
	// var d1, d2;
	// var tbart = '', end = '';

	return {
		init : function(){
			/* 날짜 선택 */
			var $datepicker = $('[data-datepicker="el"] input');

			if ( $datepicker.attr('data-mindate') !== undefined || $datepicker.attr('data-maxdate') !== undefined ){
				mindate = $datepicker.attr('data-mindate');
				maxdate = $datepicker.attr('data-maxdate');
			} else {
				mindate = null;
				maxdate = null;
			};

			// var disabledDates = ['2023-05-25', '2023-05-28', '2023-06-02']


			$datepicker.each(function(){
				var $this = $(this);
				var $seDate = $this.closest('.se-date');

				// 프로세스폼 : sp-formset-full 있는 경우 value 확인
				if ( $(this).closest('.sp-formset-full').length > 0 && $(this).closest('.sp-formset-full').find('input').val().length > 0 ) {
					$(this).closest('.sp-formset-full').addClass('has-value');
					$(this).removeClass('has-value');
				};

				// option 설정
				var options = {
					dateFormat : 'yy.mm.dd',//날짜 표시 형식
					monthNames : ["1월", "2월", "3월", "4월", "5월", "6월", "7월", "8월", "9월", "10월", "11월", "12월"],//달력의 월 부분 텍스트
					monthNamesShort : ["1월", "2월", "3월", "4월", "5월", "6월", "7월", "8월", "9월", "10월", "11월", "12월"],//달력의 월 부분 title 텍스트(OR 셀렉트)
					dayNamesMin: ['일', '월', '화', '수', '목', '금', '토'], //달력의 요일 부분 텍스트
					dayNames: ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'], //달력의 요일 부분 title

					minDate: mindate,//최소날짜
					maxDate: maxdate,//최대날짜

					showOn: "button",//달력열기 트리거요소
					buttonText: '',// 달력열기 트리거요소 대체텍스트
					// showButtonPanel: true,//하단버튼
					// closeText: '확인',//하단 페널버튼 텍스트
					showAnim: false,//달력에니메이션

					// showOtherMonths: true,//다른 월 날짜 표시
					showMonthAfterYear: true,//년도 먼저 표시
					// changeYear: true,//셀렉트로 년 선택 가능
					// changeMonth: true,//셀렉트로 월 선택 가능
					// selectYearLabel: '연도선택',//년선택 셀렉트 대체텍스트
					// selectMonthLabel: '월선택',//월선택 셀렉트 대체텍스트
					yearSuffix: '년',// 달력의 년도 부분 뒤에 붙는 텍스트
					// constrainInput : false,//입력string 종류 제한 없음

					prevText: '이전 달',//이전달 버튼 대체텍스트
					nextText: '다음 달',//다음달 버튼 대체텍스트

					// beforeShowDay: function(_date){
					// },
					beforeShow:function(){
						stDatepicker.open($this);
						changeYearButtons($this);
					},
					onSelect : function(_date, _inst) {
						// 프로세스폼
						if( _date.length > 0 ){
							activeDateInput.closest('.sp-formset-full').addClass('has-value');
						}else{
							activeDateInput.closest('.sp-formset-full').removeClass('has-value');
						};

					},
					onClose : function(_date, _inst) {
						stDatepicker.close($('.modal-picker'));

						// 접근성
						$btnDatetrigger.attr('aria-label', _date);
					},
					onUpdateDatepicker :function(){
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
					$this.attr('aria-hidden', true);
				// };
				var $btnDatetrigger = $seDate.find('.ui-datepicker-trigger');
				var waiTitle = $this.attr('title');
				var waiVal = $this.val();
				$btnDatetrigger.attr('title', waiTitle);
				if( $this.val().length > 0 ) $btnDatetrigger.attr('aria-label', waiVal);

			});



			// 삭제예정
			/* 기간 선택 */
			// var $rangepicker = $('[data-datepicker="range"] input');

			// if ( $rangepicker.attr('data-mindate') !== undefined || $datepicker.attr('data-maxdate') !== undefined ){
			// 	mindate = $datepicker.attr('data-mindate');
			// 	maxdate = $datepicker.attr('data-maxdate');
			// } else {
			// 	mindate = null;
			// 	maxdate = null;
			// }

			// $rangepicker.each(function(){
			// 	var $this = $(this);
			// 	var $seDate = $this.closest('.se-date');

			// 	// if ( $this.attr('readonly') || $this.attr('disabled') ) return;

			// 	// 프로세스폼 : sp-formset-full 있는 경우 value 확인
			// 	if ( $(this).closest('.sp-formset-full').length > 0 && $(this).closest('.sp-formset-full').find('input').val().length > 0 ) {
			// 		$(this).closest('.sp-formset-full').addClass('has-value');
			// 		$(this).removeClass('has-value')
			// 	}

			// 	// option 설정
			// 	var options = {
			// 		dateFormat : 'yy.mm.dd',//날짜 표시 형식
			// 		monthNames : ["1월", "2월", "3월", "4월", "5월", "6월", "7월", "8월", "9월", "10월", "11월", "12월"],//달력의 월 부분 텍스트
			// 		monthNamesShort : ["1월", "2월", "3월", "4월", "5월", "6월", "7월", "8월", "9월", "10월", "11월", "12월"],//달력의 월 부분 title 텍스트(OR 셀렉트)
			// 		dayNamesMin: ['일', '월', '화', '수', '목', '금', '토'], //달력의 요일 부분 텍스트
			// 		dayNames: ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'], //달력의 요일 부분 title

			// 		minDate: mindate,//최소날짜
			// 		maxDate: maxdate,//최대날짜

			// 		showOn: "button",//달력열기 트리거요소
			// 		buttonText: '',// 달력열기 트리거요소 대체텍스트
			// 		// showButtonPanel: true,//하단버튼
			// 		closeText: '확인',//하단 페널버튼 텍스트
			// 		showAnim: false,//달력에니메이션

			// 		showOtherMonths: true,//다른 월 날짜 표시
			// 		showMonthAfterYear: true,//년도 먼저 표시
			// 		// changeYear: true,//셀렉트로 년 선택 가능
			// 		// changeMonth: true,//셀렉트로 월 선택 가능
			// 		selectYearLabel: '연도선택',//년선택 셀렉트 대체텍스트
			// 		selectMonthLabel: '월선택',//월선택 셀렉트 대체텍스트
			// 		yearSuffix: '년',// 달력의 년도 부분 뒤에 붙는 텍스트
			// 		// constrainInput : false,//입력string 종류 제한 없음

			// 		prevText: '이전 달',//이전달 버튼 대체텍스트
			// 		nextText: '다음 달',//다음달 버튼 대체텍스트


			// 		beforeShow: function ( _date, _inst ) {
			// 			stDatepicker.open($this);
			// 		},
			// 		beforeShowDay: function ( _date ) {
			// 			start = d1;
			// 			end = d2;

			// 			if ( $this.datepicker('getDate') == null ) {
			// 				return [true, ''];
			// 			}
			// 			if ( _date.getTime() == Math.max(prv, cur) ) {
			// 				return [true, 'ui-state-range-from'];
			// 			}
			// 			if ( _date.getTime() == Math.min(prv, cur) ) {
			// 				return [true, 'ui-state-range-to'];
			// 			}
			// 			if ( _date.getTime() > Math.min(prv, cur) && _date.getTime() < Math.max(prv, cur) ) {
			// 				return [true, 'ui-state-range'];
			// 			} else {
			// 				return [true, ''];
			// 			}
			// 		},
			// 		onSelect: function ( _dateText, _inst, el ) {
			// 			// console.log('1')
			// 			prv = cur;
			// 			cur = (new Date(_inst.selectedYear, _inst.selectedMonth, _inst.selectedDay)).getTime();

			// 			if ( prv == -1 ) { // 한개 선택
			// 				// console.log('2')
			// 				prv = cur;
			// 				$this.val( _dateText );
			// 				_inst.inline = true;
			// 			} else { // 두개선택
			// 				// console.log('3')
			// 				if ( d1 != '' && d1 != d2 ) { //기간 변경 시
			// 					// console.log('4')
			// 					$(this).datepicker('setDate', $.datepicker.formatDate( 'yy.mm.dd', new Date(cur), {}));
			// 					d1 = $.datepicker.formatDate( 'yy.mm.dd', new Date(cur), {} );
			// 					d2 = $.datepicker.formatDate( 'yy.mm.dd', new Date(cur), {} );

			// 					$this.val( d1 );
			// 					_inst.inline = true;
			// 				}
			// 				else {
			// 					// console.log('5')
			// 					d1 = $.datepicker.formatDate( 'yy.mm.dd', new Date(Math.min(prv,cur)), {} );
			// 					d2 = $.datepicker.formatDate( 'yy.mm.dd', new Date(Math.max(prv,cur)), {} );

			// 					$this.val( d1+' ~ '+d2 );
			// 					_inst.inline = false;
			// 				}
			// 			}

			// 			// 프로세스폼
			// 			if( _dateText.length > 0 ){
			// 				activeDateInput.closest('.sp-formset-full').addClass('has-value')
			// 			}else{
			// 				activeDateInput.closest('.sp-formset-full').removeClass('has-value')
			// 			}
			// 		},
			// 		onUpdateDatepicker :function(){
			// 			changeYearButtons($this);
			// 		},
			// 		onClose : function(_date, _inst) {
			// 			stDatepicker.close($('.modal-picker'));

			// 			// 접근성
			// 			$btnDatetrigger.attr('aria-label', _date);
			// 		}
			// 	}

			// 	$this.datepicker(options);

			// 	// 접근성
			// 	if ( !$seDate.hasClass('readonly') && !$seDate.hasClass('disabled') ){
			// 		$this.attr('aria-hidden', true);
			// 	};
			// 	var $btnDatetrigger = $seDate.find('.ui-datepicker-trigger')
			// 	var waiTitle = $this.attr('title');
			// 	var waiVal = $this.val();
			// 	$btnDatetrigger.attr('title', waiTitle + ' 날짜선택');
			// 	if( $this.val().length > 0 ) $btnDatetrigger.attr('aria-label', waiVal);
			// });

			// // 이벤트
			// $(document).on('click focus mousedown', '.ui-datepicker-trigger', function (e) {
			// 	dateRangeInit(e);
			// });

			// function dateRangeInit(e) {
			// 	if (e.target.classList.contains('ui-datepicker-trigger')) {
			// 		var inputElement = e.target.previousElementSibling;

			// 		var v = inputElement.value,
			// 			d;

			// 		try {
			// 			if (v.indexOf(' ~ ') > -1) {
			// 				d = v.split(' ~ ');

			// 				prv = $.datepicker.parseDate('yy.mm.dd', d[0]).getTime();
			// 				cur = $.datepicker.parseDate('yy.mm.dd', d[1]).getTime();

			// 			} else if (v.length > 0) {
			// 				prv = cur = $.datepicker.parseDate('yy.mm.dd', v).getTime();
			// 			}
			// 		} catch (e) {
			// 			cur = prv = -1;
			// 		}
			// 	}
			// }

		},
		open: function(_target){
			var $this = _target;
			activeDateInput = $this;
			var $seDate = $this.closest('.se-date');
			var seDateLabel = '날짜선택'

			var datePopupHtml = 	'<div id="modalpicker" class="sl-modal modal-picker">'
				datePopupHtml +=		'<div class="modal-layer">'
				datePopupHtml +=			'<div class="modal-header">'
				datePopupHtml +=				'<h4 class="modal-title" data-wai-focus="start">'+ seDateLabel +'</h4>'
				datePopupHtml +=			'</div>'
				datePopupHtml +=			'<div class="modal-container">'
				datePopupHtml +=				'<div class="modal-inner"></div>'
				datePopupHtml +=			'</div>'
				datePopupHtml +=			'<div class="modal-control">'
				datePopupHtml +=				'<button type="button" class="se-btn btn-modal-close" title="팝업닫기"></button>'
				datePopupHtml +=			'</div>'
				datePopupHtml +=		'</div>'
				datePopupHtml +=	'</div>'


			$('body').append(datePopupHtml);
			$('.sl-modal.modal-picker').addClass('active');

			setTimeout(function(){
				$('#ui-datepicker-div').appendTo($('.modal-picker .modal-inner'));
				$seDate.addClass('active');
			});

			setTimeout(function(){
				$('.sl-modal.modal-picker').addClass('ani');
			},300);


			// 바디스크롤 제어
			stBodyScroll.offScroll();

			// 접근성
			waiPopupFocusCtrl.open();// 접근성-다중팝업초점제어
			$('[data-wai-focus="start"]').attr('tabindex',-1).focus();
			setTimeout(function(){ $('[data-wai-focus="start"]').attr('tabindex',-1).focus(); },300);


			// 삭제예정
			// setTimeout(function(){// 접근성
			// 	// // $('.ui-datepicker .ui-datepicker-title').attr('tabindex', -1).focus();
			// 	// $('.ui-datepicker-calendar').prepend('<caption><strong>달력</strong>월, 화, 수, 목, 금, 토, 일 정보 제공</caption>');
			// 	// $('.ui-datepicker-calendar .ui-state-highlight').attr('title', '오늘날짜');
			// 	// $('.ui-datepicker-calendar .ui-state-active').attr('title', '선택됨');
			// });

		},
		close: function(_target){
			var $thisModal = $(_target).closest('.sl-modal'),
				$modalLayer = $thisModal.find('.modal-layer');
			var transitionDurationTime = parseFloat($modalLayer.css('transition-duration')) * 1000

			if( activeDateInput.val().length == 0 ){// 프로세스폼
				activeDateInput.closest('.sp-formset-full').removeClass('has-value');
			};

			$modalLayer.css('bottom', -stSelect.modalHeight(_target));
			$thisModal.removeClass('ani');
			setTimeout(function(){
				$thisModal.remove();

				// 바디스크롤 제어
				if ( $('body').find('.sl-modal.active').length == 0 ) stBodyScroll.onScroll();

				// 접근성
				waiPopupFocusCtrl.close();// 접근성-다중팝업초점제어
			}, transitionDurationTime);

			// 접근성
			activeDateInput.next('.ui-datepicker-trigger').focus();
			setTimeout(function(){ activeDateInput.next('.ui-datepicker-trigger').focus(); },150); // iOS포커스시차적용

			// 이상근 OU14480 데이트 박스 이벤트를 추가합니다.
			com.datepicEvent(activeDateInput);

		},
		modalHeight: function(_target){
			/**
			 *  커스텀 셀렉트를 사용 할 경우 애니메이션을 transform으로 조절하면
				modal-layer에 있는 overflow: hidden; 으로 인해서
				모달 바깥 커스텀 셀렉트 영역이 안보이는 현상이 있음.
				그러므로 modla-bottom을 transition으로 이용해 조절하기 위해 필요한 함수
			 */
			var $thisModal = $(_target).closest('.sl-modal');
			var modalH = $thisModal.find('.modal-layer').outerHeight();

			return modalH;
		}
	}
})();

$(document).on('click', '.sl-modal.modal-picker .btn-modal-close', function(){
	stDatepicker.close($(this));
});

/* 년도버튼 */
var changeYearButtons = function(target){
	var inputDate = target
	var widgetHeader = inputDate.datepicker('widget').find('.ui-datepicker-header');

	widgetHeader.prepend($('.ui-datepicker-title'));// 버튼 배치 변경

	// 년도선택버튼
	// var prevYrBtn = $('<a class="ui-datepicker-prev-year" href="javascript:void(0)" title="이전 년도"></a>');
	// var nextYrBtn = $('<a class="ui-datepicker-next-year" href="javascript:void(0)" title="다음 년도"></a>');
	// widgetHeader.find('.ui-datepicker-prev').before(prevYrBtn);
	// widgetHeader.find('.ui-datepicker-next').after(nextYrBtn);

	// prevYrBtn.on('click', function(){
	// 	$.datepicker._adjustDate(inputDate, -1, 'Y');
	// });
	// nextYrBtn.on('click', function(){
	// 	$.datepicker._adjustDate(inputDate, +1, 'Y');
	// });

	// 접근성
	$('.ui-datepicker .ui-datepicker-prev').attr('href','javascript:void(0)');// href추가
	$('.ui-datepicker .ui-datepicker-next').attr('href','javascript:void(0)');// href추가

	// $('.ui-datepicker .ui-datepicker-title').attr('tabindex', -1).focus();
	$('.ui-datepicker-calendar').prepend('<caption><strong>달력</strong>월, 화, 수, 목, 금, 토, 일 정보 제공</caption>');
	$('.ui-datepicker-calendar a').each(function(){
		$(this).attr('role', 'button');
	});
	$('.ui-datepicker-calendar .ui-state-highlight').attr('title', '오늘날짜');
	$('.ui-datepicker-calendar .ui-state-active').attr('title', '선택됨');

};

// 접근성
// 이전 달, 이전 년 버튼 클릭
$(document).on('click', '.ui-datepicker-prev, .ui-datepicker-next, .ui-datepicker-prev-year, .ui-datepicker-next-year', function(){
	var prevM = $(this).hasClass('ui-datepicker-prev');
	var nextM = $(this).hasClass('ui-datepicker-next');
	var prevY = $(this).hasClass('ui-datepicker-prev-year');
	var nextY = $(this).hasClass('ui-datepicker-next-year');

	setTimeout(function(){
		if( prevM == true ) $('.ui-datepicker-prev').focus();
		if ( nextM == true ) $('.ui-datepicker-next').focus();
		if ( prevY == true ) $('.ui-datepicker-prev-year').focus();
		if ( nextY == true ) $('.ui-datepicker-next-year').focus();
	});
});

// 셀렉트 변경시
// $(document).on('change', '.ui-datepicker select.ui-datepicker-year, .ui-datepicker select.ui-datepicker-month', function(){
// 	var changeY = $(this).hasClass('ui-datepicker-year');
// 	var changeM = $(this).hasClass('ui-datepicker-month');

// 	setTimeout(function(){
// 		if( changeY == true ) $('.ui-datepicker-year').focus();
// 		if( changeM == true  ) $('.ui-datepicker-month').focus();
// 	}, 500);
// });



/** -------------------------------------------
    stDatepicker_inline #인라인달력
---------------------------------------------*/
var stDatepicker_inline = (function(){
	return {
		init : function(){
			/* 날짜 선택 */
			var $datepicker = $('[data-datepicker="inline"]');

			if ( $datepicker.attr('data-mindate') !== undefined || $datepicker.attr('data-maxdate') !== undefined ){
				mindate = $datepicker.attr('data-mindate');
				maxdate = $datepicker.attr('data-maxdate');
			} else {
				mindate = null;
				maxdate = null;
			};

			$datepicker.each(function(){
				var $this = $(this);
				var $seDate = $this.closest('.se-date');


				// option 설정
				var options = {
					dateFormat : 'yy.mm.dd',//날짜 표시 형식
					monthNames : ["1월", "2월", "3월", "4월", "5월", "6월", "7월", "8월", "9월", "10월", "11월", "12월"],//달력의 월 부분 텍스트
					monthNamesShort : ["1월", "2월", "3월", "4월", "5월", "6월", "7월", "8월", "9월", "10월", "11월", "12월"],//달력의 월 부분 title 텍스트(OR 셀렉트)
					dayNamesMin: ['일', '월', '화', '수', '목', '금', '토'], //달력의 요일 부분 텍스트
					dayNames: ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'], //달력의 요일 부분 title

					minDate: mindate,//최소날짜
					maxDate: maxdate,//최대날짜

					// showOn: "button",//달력열기 트리거요소
					// buttonText: '',// 달력열기 트리거요소 대체텍스트
					// showButtonPanel: true,//하단버튼
					// closeText: '확인',//하단 페널버튼 텍스트
					showAnim: false,//달력에니메이션

					// showOtherMonths: true,//다른 월 날짜 표시
					showMonthAfterYear: true,//년도 먼저 표시
					// changeYear: true,//셀렉트로 년 선택 가능
					// changeMonth: true,//셀렉트로 월 선택 가능
					// selectYearLabel: '연도선택',//년선택 셀렉트 대체텍스트
					// selectMonthLabel: '월선택',//월선택 셀렉트 대체텍스트
					yearSuffix: '년',// 달력의 년도 부분 뒤에 붙는 텍스트
					// constrainInput : false,//입력string 종류 제한 없음

					prevText: '이전 달',//이전달 버튼 대체텍스트
					nextText: '다음 달',//다음달 버튼 대체텍스트

					// beforeShowDay: function(_date){
					// },
					beforeShow:function(_date, _inst){
					},
					onSelect : function(_date, _inst) {
						// 유정선 OU14558 날짜 선택 시 이벤트를 추가합니다.
						com.datepicInlineEvent($this);
					},
					onUpdateDatepicker :function(){
						changeYearButtons($this);
					},
				}

				$this.datepicker(options);

			});

		},
	}
})();

// 접근성 - 선택된날짜에 title 추가
var wai_selectedDate = function(){
	$('[data-datepicker="inline"] td').each(function(){
		if( $(this).hasClass('is_selected') == true || $(this).children('a').hasClass('ui-state-active') == true ){
			$(this).find('a').attr('title','선택됨');
		}else{
			$(this).find('a').attr('title','');
		};
	});
};



/** -------------------------------------------
    Select #셀렉트
---------------------------------------------*/
/* 함수 */
var activeSelect
var stSelect = (function(){
	return {
		init : function() {
			$('.se-select').each(function(){
				var $thisSlt = $(this),
					$triggerBtn = $thisSlt.find('.btn-select'),
					$opts = $thisSlt.find('.option-area .btn-opt');

				$opts.each(function(){
					var $this = $(this);
					if( $this.hasClass('selected') == true ){
						$this.attr('aria-selected', true).siblings().attr('aria-selected', false);

						$triggerBtn.html($this.html());
						$thisSlt.addClass('selected');
					};
				});

				// 프로세스폼 : sp-formset-full 있는 경우 value 확인
				if ( $(this).closest('.sp-formset-full').length > 0 && $(this).closest('.sp-formset-full').find('.btn-select').text().length > 0 ) {
					$(this).closest('.sp-formset-full').addClass('has-value');
					$(this).removeClass('has-value')
				};

			});

		},
		open : function( _target ) {
			activeSelect = $(_target);
			var $thisSlt = $(_target).closest('.se-select');
			var selectLabel = $(_target).attr('title');

			var selectcontHtml = $thisSlt.find('.option-area').html();
			var selectPopupHtml = 	'<div id="uiCustomSelect" class="sl-modal modal-select">'
				selectPopupHtml +=		'<div class="modal-layer">'
				selectPopupHtml +=			'<div class="modal-header">'
				selectPopupHtml +=				'<h4 class="modal-title" data-wai-focus="start">'+ selectLabel +'</h4>'
				selectPopupHtml +=			'</div>'
				selectPopupHtml +=			'<div class="modal-container">'
				selectPopupHtml +=				'<div class="modal-inner">' + selectcontHtml +'</div>'
				selectPopupHtml +=			'</div>'
				selectPopupHtml +=			'<div class="modal-control">'
				selectPopupHtml +=				'<button type="button" class="se-btn btn-modal-close" title="팝업닫기"></button>'
				selectPopupHtml +=			'</div>'
				selectPopupHtml +=		'</div>'
				selectPopupHtml +=	'</div>'

			$('body').append(selectPopupHtml);
			$('.sl-modal.modal-select').addClass('active');
			setTimeout(function(){
				$('.sl-modal.modal-select').addClass('ani');
			},60);

			// 바디스크롤 제어
			stBodyScroll.offScroll();

			// 접근성
			waiPopupFocusCtrl.open();// 접근성-다중팝업초점제어
			setTimeout(function(){
				$('[data-wai-focus="start"]').attr('tabindex',-1).focus();
				activeSelect.addClass('active');
			},60);

		},
		close : function(_target) {
			var $thisModal = $(_target).closest('.sl-modal'),
				$modalLayer = $thisModal.find('.modal-layer');
			var transitionDurationTime = parseFloat($modalLayer.css('transition-duration')) * 1000

			$modalLayer.css('bottom', -stSelect.modalHeight(_target));
			$thisModal.removeClass('ani');
			setTimeout(function(){
				$thisModal.remove();

				// 바디스크롤 제어
				if ( $('body').find('.sl-modal.active').length == 0 ) stBodyScroll.onScroll();

				// 접근성
				waiPopupFocusCtrl.close();// 접근성-다중팝업초점제어
			}, transitionDurationTime);

			// 접근성
			activeSelect.focus();
			setTimeout(function(){ activeSelect.focus(); }, 150);// iOS포커스시차적용
		},
		change : function( _target ) {
			var $opt = $(_target);
			var $thisSlt = activeSelect.closest('.se-select');

			$opt.addClass('selected').siblings().removeClass('selected');
			var selectedOptIdx = $opt.index();

			$thisSlt.addClass('selected');
			$thisSlt.find('.btn-select').html( $opt.html() );

			$thisSlt.find('.option-area .btn-opt').eq(selectedOptIdx).addClass('selected').siblings().removeClass('selected');
			$thisSlt.find('.option-area .btn-opt').eq(selectedOptIdx).attr('aria-selected', true).siblings().attr('aria-selected', false);

			// 프로세스폼 : sp-formset-full 있는 경우 value 확인
			if ( $thisSlt.closest('.sp-formset-full').length > 0 ) {
				$thisSlt.closest('.sp-formset-full').addClass('has-value');
			};

			this.close(_target);
		},
		modalHeight: function(_target){
			/**
			 *  커스텀 셀렉트를 사용 할 경우 애니메이션을 transform으로 조절하면
				modal-layer에 있는 overflow: hidden; 으로 인해서
				모달 바깥 커스텀 셀렉트 영역이 안보이는 현상이 있음.
				그러므로 modla-bottom을 transition으로 이용해 조절하기 위해 필요한 함수
			 */
			var $thisModal = $(_target).closest('.sl-modal');
			var modalH = $thisModal.find('.modal-layer').outerHeight();

			return modalH;
		}
	};
})();

/* 이벤트 */
$(document).on('click', '.se-select .btn-select', function() {
	stSelect.open($(this));
});

$(document).on('focusout', '.se-select .btn-select', function() {
	$(this).removeClass('active');
});


$(document).on('click', '#uiCustomSelect .btn-modal-close', function() {
	stSelect.close($(this));
});

$(document).on('click', '#uiCustomSelect .opt-wrap .btn-opt', function() {
	stSelect.change($(this));;
});



/** -------------------------------------------
    Tooltip #툴팁
---------------------------------------------*/
/* 함수 */
var stToolip = (function(){
	var closetime;

	return {
		open : function(_target){
			var $btn = $(_target),
				$tooltip = $btn.closest('.sp-tooltip'),
				$tooltipLayer = $tooltip.find('.tooltip-layer');


			var	layerTopSpace = 13; // 툴팁레이어 여유 top 값

			// 삭제예정
			// /* 툴팁레이어 노출 */
			// if ( $tooltip.hasClass('active') ) {
			// 	// clearTimeout(closetime);
			// 	$tooltip.removeClass('active');
			// 	// $btn.find('.hidden-txt').text('말풍선 열기');

			// 	return;
			// } else {
			// 	$('.sp-tooltip').removeClass('active');
			// 	$tooltip.addClass('active');

			// 	// 접근성
			// 	if( $tooltipLayer.find('.tooltip-titl').length > 0 ){
			// 		$tooltipLayer.find('.tooltip-titl').attr('tabindex', -1).focus();
			// 	} else {
			// 		if( $tooltipLayer.find('[data-wai-focus="start"]').length > 0 ){
			// 			setTimeout(function(){ $tooltipLayer.find('[data-wai-focus="start"]').attr('tabindex', -1).focus(); })
			// 		}else{
			// 			setTimeout(function(){ $tooltipLayer.find('.tooltip-body .conts').attr('tabindex', -1).focus(); })
			// 		}
			// 	}


			// 	// $btn.find('.hidden-txt').text('말풍선 닫기');
			// 	// closetime =  setTimeout(function(){ // 3초 후 사라짐
			// 	// 	$tooltip.removeClass('active');
			// 	// 	$btn.find('.hidden-txt').text('말풍선 열기');
			// 	// 	clearTimeout(closetime);
			// 	// },3000)
			// }

			/* 툴팁레이어 노출 */
			$('.sp-tooltip').removeClass('active');
			$tooltip.addClass('active');

			// 접근성
			if( $tooltipLayer.find('.tooltip-titl').length > 0 ){
				$tooltipLayer.find('.tooltip-titl').attr('tabindex', -1).focus();
			} else {
				if( $tooltipLayer.find('[data-wai-focus="start"]').length > 0 ){
					setTimeout(function(){ $tooltipLayer.find('[data-wai-focus="start"]').attr('tabindex', -1).focus(); });
				}else{
					setTimeout(function(){ $tooltipLayer.find('.tooltip-body .conts').attr('tabindex', -1).focus(); });
				};
			};


			if ( $btn.closest('.modal-container').length ) { //modal 안에 툴팁 있는 경우
				var $modal = $btn.closest('.modal-layer'),
					$modalHeader = $modal.find('.modal-header'),
					$modalContainer = $modal.find('.modal-container');

				var layoutSpace = 25; // modal container 기본 좌우 여백
				var layerW = $modalContainer.outerWidth() - (layoutSpace*2);
				var layerL = ($btn.offset().left + 6) - $modal.offset().left - layoutSpace;
				var tooltipTopH = $tooltip.offset().top - ($modal.offset().top + $modalHeader.outerHeight());
				var tooltipBottomH = $modalContainer.outerHeight() -tooltipTopH;
			} else { //container 안에 툴팁 있는 경우
				var fixedBotH = 0;
				if( $('.contents-bottom-area.fixed').length > 0 ) var fixedBotH = $('.contents-bottom-area.fixed').outerHeight() + 10;
				var layoutSpace = 25; // 레이아웃 기본 좌우 여백
				var layerW = $(window).width() - (layoutSpace*2);
				var layerL = ($btn.offset().left) - layoutSpace;
				var tooltipTopH = $tooltip.offset().top - $(window).scrollTop() + $tooltip.outerHeight();
				var tooltipBottomH = $(window).outerHeight() - tooltipTopH - fixedBotH;
			};

			/* 툴팁레이어 크기, 위치 설정 */
			$tooltipLayer.css({
				'width' : layerW,
				'left' : -layerL,
			});

			/* 툴팁레이어 방향 설정 */
			var layerH = $tooltipLayer.outerHeight();

			if ( tooltipBottomH <=  layerH ) { // 툴팁 아래 공간 없을 때
				$tooltipLayer.css('top', - layerH - layerTopSpace);
			} else { // 툴팁 아래 공간 있을 때
				$tooltipLayer.css('top', $tooltip.outerHeight() + layerTopSpace);
			};

		},
		close : function(_target){
			var $btn = $(_target),
				$tooltip = $btn.closest('.sp-tooltip');

			// clearTimeout(closetime);
			$tooltip.removeClass('active');

			// 접근성
			$tooltip.find('.btn-tooltip-open').focus();
			setTimeout(function(){ $tooltip.find('.btn-tooltip-open').focus(); },150)// ios용 setTimeout
		},
	};

})();

/* 이벤트 */
$(document).on('click', '.se-btn.btn-tooltip-open', function(){
	stToolip.open($(this));
});

$(document).on('click', '.btn-tooltip-close', function(){
	stToolip.close($(this));
});



/** -------------------------------------------
    Tab #탭
---------------------------------------------*/
/* 함수 */
var stTab = (function(){
	return {
		init : function() {
		},
		toggle : function(_target){
			var $tabBtn = $(_target),
				$tabList = $tabBtn.closest('li'),
				$tab = $tabBtn.closest('.se-tab');

			if ( !$tab.data('tab-id') == (null || '') ) { // data-attribute가 있을 때 탭기능 활성화
				var tabId = $tab.data('tab-id'); // 탭아이디
				var tabIndex = $tabList.index(); // 활성화된 탭인덱스

				// 탭활성화
				$tabList.addClass('active').siblings().removeClass('active');

				// 탭컨텐츠활성화
				$('.se-tab-conts[data-tab-target="'+tabId+'"]').find('.el-tabcont').eq(tabIndex).addClass('active').siblings().removeClass('active');

				// 접근성
				$tabBtn.attr('aria-selected', true);
				$tabList.siblings('li').find('.se-btn').attr('aria-selected', false);
			};
		},
		open : function(_target, tabidx){
			var $tab = $(_target),
				$tabList = $tab.find('li'),
				$tabBtn = $tabList.find('.se-btn')
			var tabId = $tab.data('tab-id');

			// 탭활성화
			$tabList.eq(tabidx).addClass('active').siblings().removeClass('active');
			$tabBtn.attr('aria-selected', true);
			$tabList.siblings('li').find('.se-btn').attr('aria-selected', false);

			// 탭컨텐츠활성화
			$('.se-tab-conts[data-tab-target="'+tabId+'"]').find('.el-tabcont').eq(tabidx).addClass('active').siblings().removeClass('active');
		},
	}
})();

/* 이벤트 */
$(document).on('click', '.se-tab .se-btn', function() {
	stTab.toggle( $(this) );
});



/** -------------------------------------------
    Accordion #아코디언
---------------------------------------------*/
/* 함수 */
var stAccordion = (function(){
	return {
		init : function() { // 초기화
			// $('.sp-accordion').each(function() {
			// 	// for ( var i = 0; i < $(this).find('[ > li]').length; i++ ) {
			// 	// 	var $accordList = $(this).find(' > li').eq(i),
			// 	// 		$accordTit = $accordList.find('.p-title');

			// 	// 	if ( $accordList.hasClass('active') ) {
			// 	// 		$accordTit.find('.hidden-txt').text('내용닫기');
			// 	// 	} else {
			// 	// 		$accordTit.find('.hidden-txt').text('내용열기');
			// 	// 	}
			// 	// }
			// });
		},
		toggle : function( _target ) { // 토글
			var $accordTrigger = $(_target),
				$accordList = $accordTrigger.closest('[data-accordion="list"]');

			if ( $accordList.hasClass('active') ) { // 닫기
				$accordList.removeClass('active');
				$accordTrigger.attr('aria-expanded', false);

			} else { // 열기
				$accordList.addClass('active');
				$accordTrigger.attr('aria-expanded', true);
			}
		},
		accordion: function(_target){
			var $accordTrigger = $(_target),
				$accordList = $accordTrigger.closest('[data-accordion="list"]')
				$accordOtherList = $accordTrigger.closest('[data-accordion="wrap"]').find('[data-accordion="list"]')

			$accordOtherList.removeClass('active');
			$accordList.addClass('active');

			// 접근성
			$accordOtherList.find('[data-accordion="trigger"]').attr('aria-expanded', false);
			$accordTrigger.attr('aria-expanded', true);

		}
	};
})();

/* 이벤트 */
$(document).on('click', '[data-accordion-type="toggle"] [data-accordion="trigger"]', function(e) {
	e.stopPropagation();
	stAccordion.toggle( $(this) );
});

$(document).on('click', '[data-accordion-type="accord"] [data-accordion="trigger"]', function(e) {
	e.stopPropagation();
	stAccordion.accordion( $(this) );
});



/** -------------------------------------------
	Modal #모달
---------------------------------------------*/
/* 접근성-다중팝업초점제어 */
var waiPopupFocusCtrl = {
	open: function(_target){
		if( $('.sl-modal.active').length > 1){
			$('.sl-modal.active').each(function(a, b){
				if( $('.sl-modal.active').length == a+1 ){
					$(_target).attr('aria-hidden', false);
					$(b).removeAttr('aria-hidden');
				}else{
					$(b).attr('aria-hidden', true);
				};
			});
		};
	},
	close: function(){
		if( $('.sl-modal.active').length > 1){
			$('.sl-modal.active').each(function(a, b){
				if( $('.sl-modal.active').length == a+1 ){
					$('.sl-modal.active').eq(a-1).removeAttr('aria-hidden');
					$('.sl-modal.active').eq(a-1).find('[data-wai-focus="start"]').attr('tabindex', -1).focus();
				};
			});
		};
	}
};

/* 함수 */
var stModal = (function(){
	return {
		common: {
		},
		alert: {
			open: function(_target){
				if ( $(_target).hasClass('active') ) return;

				if ( $(_target).attr('data-animation') == 'off' ) {
					$(_target).addClass('active');
				} else {
					$(_target).addClass('active');
					setTimeout(function(){
						$(_target).addClass('ani');
					},60);
				};

				// 바디스크롤 제어
				stBodyScroll.offScroll();

				// 접근성
				waiPopupFocusCtrl.open();// 접근성-다중팝업초점제어
				$(_target).find('[data-wai-focus="start"').attr('tabindex', -1).focus();

			},
			close: function(_target){
				var $thisModal = $(_target).closest('.sl-modal'),
					$modalLayer = $thisModal.find('.modal-layer');
				var transitionDurationTime = parseFloat($modalLayer.css('transition-duration')) * 1000

				if ( $thisModal.hasClass('modal-alert') ) {
					/* animation option */
					// default
					if ( $thisModal.attr('data-animation') == 'off' ) {
						$thisModal.removeClass('active');

						// 바디스크롤 제어
						if ( $('body').find('.sl-modal.active').length == 0 ) stBodyScroll.onScroll();

						// 접근성
						waiPopupFocusCtrl.close();// 접근성-다중팝업초점제어
					} else {
						// animation
						$thisModal.removeClass('ani');
						setTimeout(function(){
							$thisModal.removeClass('active');

							// 바디스크롤 제어
							if ( $('body').find('.sl-modal.active').length == 0 ) stBodyScroll.onScroll();

							// 접근성
							waiPopupFocusCtrl.close();// 접근성-다중팝업초점제어
						}, transitionDurationTime);
					};
				};

				
			}
		},
		popup: {
			open: function(_target){
				if ( $(_target).hasClass('active') ) return;
				if ( $(_target).attr('data-animation') == 'off' ) {
					$(_target).addClass('active');
				} else {
					$(_target).addClass('active');
					setTimeout(function(){
						$(_target).addClass('ani');
					}, 60);
				};

				// 바디스크롤 제어
				stBodyScroll.offScroll();

				// 접근성
				waiPopupFocusCtrl.open();// 접근성-다중팝업초점제어
				$(_target).find('[data-wai-focus="start"').attr('tabindex', -1).focus();

			},
			close: function(_target){
				var $thisModal = $(_target).closest('.sl-modal'),
					$modalLayer = $thisModal.find('.modal-layer');
				var transitionDurationTime = parseFloat($modalLayer.css('transition-duration')) * 1000

				if ( $thisModal.hasClass('modal-popup') ) {
					/* animation option */
					// default
					if( $thisModal.attr('data-animation') == 'off' ) {
						$thisModal.removeClass('active');

						// 바디스크롤 제어
						if ( $('body').find('.sl-modal.active').length == 0 ) stBodyScroll.onScroll();

						// 접근성
						waiPopupFocusCtrl.close();// 접근성-다중팝업초점제어
					} else {
						// animation
						$thisModal.removeClass('ani');
						setTimeout(function(){
							$thisModal.removeClass('active');

							// 바디스크롤 제어
							if ( $('body').find('.sl-modal.active').length == 0 ) stBodyScroll.onScroll();

							// 접근성
							waiPopupFocusCtrl.close();// 접근성-다중팝업초점제어
						}, transitionDurationTime); //.modal-layer의 transition-duration 만큼 값 넣어서 사용
					};

					
				};
			}
		},
		full: {
			open: function(_target){

				if ( $(_target).hasClass('active') ) return;

				if ( $(_target).attr('data-animation') == 'off' ) {
					$(_target).addClass('active');
					$(_target).addClass('ani');
				} else {
					$(_target).addClass('active');
					setTimeout(function(){
						$(_target).addClass('ani');
					}, 60);
				};

				// 바디스크롤 제어
				stBodyScroll.offScroll();

				// 접근성
				waiPopupFocusCtrl.open();// 접근성-다중팝업초점제어
				if( $(_target).find('[data-wai-focus="start"').is('button, a, input') === false ){
					$(_target).find('[data-wai-focus="start"').attr('tabindex', -1).focus();
				}else{
					$(_target).find('[data-wai-focus="start"').focus();
				};

			},
			close: function(_target){
				var $thisModal = $(_target).closest('.sl-modal'),
					$modalLayer = $thisModal.find('.modal-layer');
				var transitionDurationTime = parseFloat($modalLayer.css('transition-duration')) * 1000

				if ( $thisModal.attr('data-animation') == 'off' ) {
					$thisModal.removeClass('active');

					// 바디스크롤 제어
					if ( $('body').find('.sl-modal.active').length == 0 ) stBodyScroll.onScroll();

					// 접근성
					waiPopupFocusCtrl.close();// 접근성-다중팝업초점제어
				} else {
					// animation
					$thisModal.removeClass('ani');

					setTimeout(function(){
						$thisModal.removeClass('active');

						// 바디스크롤 제어
						if ( $('body').find('.sl-modal.active').length == 0 ) stBodyScroll.onScroll();

						// 접근성
						waiPopupFocusCtrl.close();// 접근성-다중팝업초점제어

					}, transitionDurationTime); //.modal-layer의 transition-duration 만큼 값 넣어서 사용
				};


				

			}
		},
		bottom: {
			open: function(_target){
				var $thisModal = $(_target).closest('.sl-modal'),
					$modalLayer = $thisModal.find('.modal-layer');

				if ( $(_target).hasClass('active') ) return;
				if ( $(_target).attr('data-animation') == 'off' ) {
					$(_target).addClass('active');
					$modalLayer.css('bottom', -stModal.bottom.modalHeight(_target));
					setTimeout(function(){
						$modalLayer.css('bottom', 0);
					});
				} else {
					$(_target).addClass('active');
					$modalLayer.css('bottom', -stModal.bottom.modalHeight(_target));
					setTimeout(function(){
						$modalLayer.css('bottom', 0);
						$(_target).addClass('ani');
					}, 60);
				};

				// 바디스크롤 제어
				stBodyScroll.offScroll();

				// 접근성
				waiPopupFocusCtrl.open();// 접근성-다중팝업초점제어
				$(_target).find('[data-wai-focus="start"').attr('tabindex', -1).focus();

			},
			close: function(_target){
				var $thisModal = $(_target).closest('.sl-modal'),
					$modalLayer = $thisModal.find('.modal-layer');
				var transitionDurationTime = parseFloat($modalLayer.css('transition-duration')) * 1000
				
				if ( $thisModal.hasClass('modal-bottom') ) {
					/* animation option */
					// default
					if ( $thisModal.attr('data-animation') == 'off' ) {
						$modalLayer.css('bottom', -stModal.bottom.modalHeight(_target));
						$thisModal.removeClass('active on');

						// 바디스크롤 제어
						if ( $('body').find('.sl-modal.active').length == 0 ) stBodyScroll.onScroll();

						// 접근성
						waiPopupFocusCtrl.close();// 접근성-다중팝업초점제어
					} else {
						// animation
						$thisModal.removeClass('ani');
						$modalLayer.css('bottom', -stModal.bottom.modalHeight(_target));

						setTimeout(function(){
							$thisModal.removeClass('active on');

							// 바디스크롤 제어
							if ( $('body').find('.sl-modal.active').length == 0 ) stBodyScroll.onScroll();

							// 접근성
							waiPopupFocusCtrl.close();// 접근성-다중팝업초점제어
						}, transitionDurationTime); //.modal-layer의 transition-duration 만큼 값 넣어서 사용
					};
				};

				// 기타-화면별 셋팅
				if( $thisModal.is('[data-modalname="city-filter"]') == true ){// 15분도시-필터검색팝업
					// 접근성
					$('.map-area .btn-filter').focus();
				};

			},
			// 삭제예정
			// panningStart: function(_event){
			// 	tsY = _event.originalEvent.changedTouches[0].screenY;
			// },
			// panningEnd: function(_event){
			// 	teY = _event.originalEvent.changedTouches[0].screenY;
			// 	var movement = tsY - teY;
			// 	if ( movement > 50 ) {
			// 		$('body').find('.sl-modal.ty-panning').addClass('on');
			// 	} else if ( movement < 0 ) {
			// 		$('body').find('.sl-modal.ty-panning').removeClass('on');
			// 	}
			// },
			modalHeight: function(_target){
				/**
				 *  커스텀 셀렉트를 사용 할 경우 애니메이션을 transform으로 조절하면
					modal-layer에 있는 overflow: hidden; 으로 인해서
					모달 바깥 커스텀 셀렉트 영역이 안보이는 현상이 있음.
					그러므로 modla-bottom을 transition으로 이용해 조절하기 위해 필요한 함수
				 */
				var $thisModal = $(_target).closest('.sl-modal');
				var modalH = $thisModal.find('.modal-layer').outerHeight();

				return modalH;
			}
		}

	};

})();

// 삭제예정
// // modal-bottom ty-panning
// // 터치 방향 감지
// $(document).on('touchstart', '.se-btn.btn-modal-panning', function(_event){
// 	stModal.bottom.panningStart(_event);
// });

// $(document).on('touchend', '.se-btn.btn-modal-panning', function(_event){
// 	stModal.bottom.panningEnd(_event);
// });




/** -------------------------------------------
 * 기타
---------------------------------------------*/
/* 슬라이드접근성공통 */
var waiSlider = {
	pagination: {// 슬라이더페이지네이션
		dot: function(_sliderName){
			var $slidePagi = $(_sliderName).find('.swiper-pagination')
			var pagiCrrnt = $(_sliderName).find('.swiper-slide-active').index() + 1;
			var pagiTotal = $(_sliderName).find('.swiper-slide').length;

			$slidePagi.attr('role','img',);
			$slidePagi.attr('aria-label','총 '+ pagiTotal +'개 슬라이드 중 '+ pagiCrrnt +'번째 슬라이드');
		},
		fraction:function(_sliderName){
			var $slidePagi = $(_sliderName).find('.swiper-pagination')

			var currentSlideWaiTxt = '<span class="hidden-txt">현재 선택된 슬라이드 번호</span>'
			var totalSlideWaiTxt = '<span class="hidden-txt">총 슬라이드 개수</span>'
			if( $slidePagi.find('.hidden-txt').length == 0 ){
				$slidePagi.find('.swiper-pagination-current').before(currentSlideWaiTxt)
				$slidePagi.find('.swiper-pagination-total').before(totalSlideWaiTxt)
			}
		}
	},
	focus: function(_sliderName){// 슬라이더포커스
		var $slider = $(_sliderName);
		$slider.find('.swiper-slide-active').attr('aria-hidden', false).siblings().attr('aria-hidden', true);
	}
};

/* 슬라이드자동재생제어 */
var sliderAutoplayCtrl = {
	start: function(_target, _sliderName){
		_target.removeClass('stop');
		_target.attr('title', '자동재생 멈춤');

		if( _sliderName == null) return false
		_sliderName.autoplay.start();
	},
	stop: function(_target, _sliderName){
		_target.addClass('stop');
		_target.attr('title', '자동재생 시작');

		if( _sliderName == null) return false;
		_sliderName.autoplay.stop();
	}
};



/* ##############################################################
	이미지정렬처리
############################################################## */
/*
이미지정렬처리

정책자금지원 : PFS0AA000200M / PFS0AA000300M / PFS0AA000308M
15분 도시 : CIT0AA000201L / CIT0AA000202L
우리, 부산 : TGB0AA000100M / TGB0AA000400M
함께, 부산 : HOB0AA000100M / HOB0AA000200M 
*/
var imgAlign = {
	init: function(){
		imgAlign.background();// 배경처리
	},
	reload: function(){
		imgAlign.background();// 배경처리
	},
	background: function(){// 배경처리
		
		/* 슬라이드이미지류 */
		$('.el-eventdetail .el-img-wrap').each(function(){
			var imgUrl = $(this).find('img').attr('src')
			$(this).css('background-image', 'url('+ imgUrl +')');
		});

		/* 정책자금지원-슬라이드X */
		$('.policy-list.ty-box .policy-img').each(function(){
			var imgUrl = $(this).find('img').attr('src')
			$(this).css('background-image', 'url('+ imgUrl +')');
		});

		/* 함께, 부산 - 목록 카드 */
		$('.board-list.ty-box .board-img').each(function(){
			var imgUrl = $(this).find('img').attr('src')

			$(this).css('background-image', 'url('+ imgUrl +')');
		});

	},
};






















































































/** -------------------------------------------
 * 공통화면
---------------------------------------------*/
/* 서비스소개슬라이드 */
var sliderService = {
	init: function(){

		slider_service = new Swiper('[data-slide-id="slider_service"]', {
			pagination: {
				el: ".swiper-pagination",
				// clickable: true,
			},
			navigation: {
				nextEl: ".swiper-button-next",
				prevEl: ".swiper-button-prev",
			},
			a11y: {
				prevSlideMessage: '이전 슬라이드',
				nextSlideMessage: '다음 슬라이드',
			},
			on: {
				init : function(){
					$('.service-swiper .img-box.slide01 .img-wrap').addClass('ani');

					// 접근성
					waiSlider.pagination.dot('[data-slide-id="slider_service"]');// 슬라이드페이지네이션
					waiSlider.focus('[data-slide-id="slider_service"]');// 슬라이드초점

				},
				slideChange : function(){
					$('.service-swiper .img-wrap').removeClass('ani');
					$('.service-swiper .swiper-slide').eq(this.realIndex).find('.img-wrap').addClass('ani');
				},
				slideChangeTransitionStart: function(){

					// 접근성
					waiSlider.pagination.dot('[data-slide-id="slider_service"]');// 슬라이드페이지네이션
					waiSlider.focus('[data-slide-id="slider_service"]');// 슬라이드초점
				}

			}
		});

	}
};



/** -------------------------------------------
	My플랫폼
---------------------------------------------*/
/* 내정보레이어(패닝팝업) */
var myinfoLayer = {
	init: function(){//내정보레이어-초기셋팅
		if( ui_consoleMode == true ) console.log('init');

		$mainInfoArea = $('.maininfo-area');

		$('.infocard-wrap').draggable({
			// handle: '.btn-layer-panning',
			axis: 'y',
			start: function (event, ui) {
				dragY = ui.position.top;
				startPos = dragY;
			},
			drag: function (event, ui) {
				var deltaY = ui.position.top - dragY;
				if( ui_consoleMode == true ) console.log('drag deltaY : ' + deltaY)

				if (deltaY < 0) {
					lastGesture = 'up';

					infocardFakeAreaCtrl.syncH(dragY);//레이어영역 하단 밀어내기 fakearea
					if($(this).hasClass('expand') == true && deltaY >= 0 || dragY <= 0 ) return false;
				};
				if (deltaY > 0) {
					lastGesture = 'down';

					infocardFakeAreaCtrl.syncH(dragY);//레이어영역 하단 밀어내기 fakearea
					if( $(this).hasClass('expand') == false && deltaY <= 0 || dragY >= $mainInfoArea.outerHeight() ) return false;
				};

				dragY = ui.position.top;

				// 옵션
				$(this).addClass('lock_transition');// drag시 transition막기
				$('.infocard-area .sp-tooltip').removeClass('active');//툴팁닫기
			},
			stop: function (event, ui) {
				// 움직입범위
				if (lastGesture == 'up' ) mvmtRange = +(startPos - dragY);
				if (lastGesture == 'down' ) mvmtRange = -(startPos - dragY);

				$(this).removeClass('lock_transition');// drag시 transition막기 해제

				if (lastGesture === 'up' ){
					if( ui_consoleMode == true ) console.log('stop up fold');

					myinfoLayer.fold($(this));// 내정보레이어-접기
				};

				if (lastGesture === 'down' ) {
					if( ui_consoleMode == true ) console.log('stop down expand');

					myinfoLayer.expand($(this));// 내정보레이어-확장
				};
			},
		});
		
		$(window).on('scroll', function(){
			var scrT = $(window).scrollTop();
			if( scrT >= 0 ){
				$('.maininfo-area').css({ 'top' : -scrT });
			};
		});
	},
	expand: function(_target){// 내정보레이어-확장
		if( ui_consoleMode == true ) console.log('fn expand');

		_target.addClass('expand');
		_target.css({ 'top' : $mainInfoArea.outerHeight() });

		// 옵션
		infocardFakeAreaCtrl.expand();//레이어영역 하단 밀어내기 fakearea

		// 접근성
		$('.infocard-area .btn-layer-panning').attr('aria-expanded', true);
		$('[data-wai-hidden="fold"]').attr('aria-hidden', false);
		$('[data-wai-hidden="fold"] [data-wai-focus="start"]').attr('tabindex', -1).focus();
	},
	fold: function(_target){// 내정보레이어-접기
		if( ui_consoleMode == true ) console.log('fold');

		_target.removeAttr('style');
		_target.removeClass('expand');

		// 옵션
		infocardFakeAreaCtrl.fold();//레이어영역 하단 밀어내기 fakearea

		// 접근성
		$('.infocard-area .btn-layer-panning').attr('aria-expanded', false);
		$('[data-wai-hidden="fold"]').attr('aria-hidden', true);
	}
};


// 접근성 - 내정보레이어-접근성트리거버튼
$(document).on('click', '.infocard-area .btn-layer-panning', function(){
	if( $('.infocard-wrap').hasClass('expand') == false ){
		myinfoLayer.expand($('.infocard-wrap'));// 내정보레이어-확장
	}else{
		myinfoLayer.fold($('.infocard-wrap'));// 내정보레이어-접기
	};
});

// 내정보레이어영역 하단 밀어내기 fakearea
var infocardFakeAreaCtrl = {
	resize: function(){
		// $('.infocard-fake-area').css('padding-top', $('.maininfo-area').outerHeight() );
	},
	syncH: function(dragRange){
		if( $('.infocard-wrap').is('.expand') == true ) var otherH = 18
		else var otherH = 0

		$('.infocard-fake-area').addClass('lock_transition');
		$('.infocard-fake-area').height(dragRange - otherH);
		
	},
	expand: function(){
		$('.infocard-fake-area').removeClass('lock_transition');
		// $('.infocard-fake-area').removeAttr('style');
		// $('.infocard-fake-area').addClass('expand');
		$('.infocard-fake-area').height( $('.subinfo-area').outerHeight() - 18);
		
	},
	fold: function(){
		$('.infocard-fake-area').removeClass('lock_transition');
		// $('.infocard-fake-area').removeAttr('style');
		$('.infocard-fake-area').height(0);
		// setTimeout(function(){
		// 	infocardFakeAreaCtrl.resize();
		// },100);
	}
};


/* 카드슬라이드 */
sliderPlatformCard = {
	init: function(){
		let mainRotate = 0;
		swiperPlatformCard = new Swiper('[data-slide-id="swiper-platform-card"]', {
			loop: true,
			effect: 'creative',
			watchSlidesProgress: true,
			virtualTranslate: true,
			pagination: {
				el: '.swiper-platform-card .swiper-pagination',
				type: 'fraction',
			},
			navigation: {
				nextEl: ".swiper-button-next",
				prevEl: ".swiper-button-prev",
			},
			a11y: {
				enabled: true,
				prevSlideMessage: '이전 슬라이드',
				nextSlideMessage: '다음 슬라이드',
			},
			on: {
				init: function(){
					// 자격안내버튼노출
					linkName = $('.swiper-slide-active').attr('data-cardname');
					$('.se-btn[data-cardname]').hide();
					if( $('.swiper-slide-active').is('[data-cardname]') == true ){
						$('.se-btn[data-cardname='+ linkName +']').show();
					};

					// 접근성
					waiSlider.pagination.fraction('[data-slide-id="swiper-platform-card"]');// 슬라이드페이지네이션
					waiSlider.focus('[data-slide-id="swiper-platform-card"]');// 슬라이드초점
				},
				slideChangeTransitionStart: function(){
					// 자격안내버튼노출
					linkName = $('.swiper-slide-active').attr('data-cardname');
					$('.se-btn[data-cardname]').hide();
					if( $('.swiper-slide-active').is('[data-cardname]') == true ){
						$('.se-btn[data-cardname='+ linkName +']').show();
					};


					// 접근성 - 초점
					waiSlider.focus('[data-slide-id="swiper-platform-card"]');// 슬라이드초점
				},
				realIndexChange(swiper){
					const rtl = swiper.touches.startX > swiper.touches.currentX ? true : false;
					let d = 360 / swiper.slides.length;
					let pagiCircle = document.querySelector('.swiper-pagination-circle');

					if ( rtl || swiper.activeIndex > swiper.previousIndex ){
						// prev
						mainRotate -= d;

					}else {
						// next
						mainRotate += d;
					};

					pagiCircle.style.transform = `rotate(${mainRotate}deg)`;

				},
				setTranslate(swiper, translate){
					/* s: swiper card effect 코어 스크립트 커스텀 */
					let slides = swiper.slides;
					  const params = {
						slideShadow: true,
						rotate: true,
						perSlideRotate: 10, // default: 2 | 10
						perSlideOffset: 0, 	// default: 8 | 4
					};

					const activeIndex = swiper.activeIndex;
					// const rtl = swiper.touches.startX > swiper.touches.currentX ? true : false;
					const rtl = swiper.rtlTranslate;
					const currentTranslate = rtl ? -translate : translate;
					const startTranslate = swiper.touchEventsData.startTranslate;
					const isTouched = swiper.touchEventsData.isTouched;

					for(let i = 0; i < slides.length; i += 1) {
						const slideEl = slides[i];
						const slideProgress = slideEl.progress;
						const progress= Math.min(Math.max(slideProgress, -slides.length), slides.length); // -4 ~ 4
						let offset = slideEl.swiperSlideOffset;

						let tX = -offset; // default, 각 slide offset만큼 빼주기 (카드가 겹치도록)
						let tY = 0;
						const tZ = 0; // custom (카드 크기 고정)
						// const tZ = -100 * Math.abs(progress); // default, 0 ~ -900, (넘길수록 카드 크기 작아짐)
						let scale  = 1;
						// let rotate = -params.perSlideRotate * progress; // default
						let rotate = -params.perSlideRotate * - Math.abs(progress);  // custom


						// custom, 기존 card effect에서 각도 수정(카드 7개까지 잡아놓음)
						if ( progress >= 0 && progress <= 1){
							rotate = rotate * (slides.length -1);

						}else if(progress > 1 && progress <= 2) {
							rotate = (rotate / 2) * (slides.length -2);

						}else if (progress > 2 && progress <= 3){
							rotate = (rotate / 3) * (slides.length -3);

						}else if ( progress > 3 && progress <= 4 ){
							rotate = (rotate / 4) * (slides.length -4);

						}else if ( progress > 4 && progress <= 5 ){
							rotate = (rotate / 5) * (slides.length -5);

						}else if ( progress > 5 && progress <= 6 ){
							rotate = (rotate / 6) * (slides.length -6);

						}else if ( progress > 6 && progress <= 7 ){
							rotate = (rotate / 7) * (slides.length -7);
						}else{
							rotate = (rotate);
						};


						// let tXAdd = params.perSlideOffset - Math.abs(progress) * 0.75; // default, 모든 slide offset 0 인 지점에서 각 slide에 각각 offset 값 더해주기
						let tXAdd = 0;  // custom

						const slideIndex = i;

						const isSwipeToNext = (slideIndex === activeIndex || slideIndex === activeIndex - 1) && progress > 0 && progress < 1 && (isTouched || swiper.params.cssMode) && currentTranslate < startTranslate; // active slide 기준으로 swipe to next

						const isSwipeToPrev = (slideIndex === activeIndex || slideIndex === activeIndex + 1) && progress < 0 && progress > -1 && (isTouched || swiper.params.cssMode) && currentTranslate > startTranslate; // active slide 기준으로 swipe to prev


						if (isSwipeToNext || isSwipeToPrev) { // default, 카드 넘기는 효과, 수정 x
							const subProgress = (1 - Math.abs((Math.abs(progress) - 0.5) / 0.5)) ** 0.5;
							rotate += -50 * progress * subProgress;
							scale += -0.3 * subProgress;
							tXAdd += 100 * subProgress;
							tY = `${-15 * subProgress * Math.abs(progress)}%`;
						};

						// 삭제예정
						// if (progress < 0) { // default, 각 카드 progress에 따른 tX
						// 	// next
						// 	tX = `calc(${tX}px ${rtl ? '-' : '+'} (${tXAdd * Math.abs(progress)}%))`;
						// } else if (progress > 0) {
						// 	// prev
						// 	tX = `calc(${tX}px ${rtl ? '-' : '+'} (-${tXAdd * Math.abs(progress)}%))`;
						// } else {
						// 	tX = `${tX}px`;
						// }


						/*
							card progress
							각 카드가 넘어가는 progress 절대 값 0 ~ 1
							0.5 지점을 지나는 순간 zIndex 및 위치 값이 변경됨
							0.5 지점 이전의 값을 이용해서 위치 조작하면 카드 넘기는 모션에 영향 줌 (default값 유지 할 것)
						*/
						if (progress < 0) { // custom, 카드의 각 progress에 따른 tX
							// next (왼쪽으로 스와이프)
							if ( progress < -0.9 ) {
								tX = `calc(${tX}px + ${Math.abs(progress) * 0}%)`;
							}else {
								tX = `calc(${tX}px + ${tXAdd * Math.abs(progress)}%)`;
							};
						} else if (progress > 0) {
							// prev	(오른쪽으로 스와이프)
							if ( progress > 0.9 ) {	// 카드가 완전히 넘어간 시점에 tX값 약간 오른쪽으로 배치 (디자인)
								tX = `calc(${tX}px + ${(slides.length - Math.abs(progress)) * 0}%)`;
							}else {
								tX = `calc(${tX}px + ${- tXAdd * Math.abs(progress)}%)`;
							};
						} else {
							tX = `${tX}px`;
						};


						if ( progress < 0 ) { // custom, 카드의 각 progress에 따른 tY
							// next (왼쪽으로 스와이프)
							tY = `${slides.length / (slides.length - Math.abs(progress)) * 0}px`;
						}else if ( progress > 0.9 ) {	// 카드가 완전히 넘어간 시점에 tY값 약간 밑으로 배치 (디자인)
							// prev	(오른쪽으로 스와이프)
							tY = `${slides.length / Math.abs(progress) * 0}px`;
						};



						const scaleString =
							  progress < 0 ? `${1 + (1 - scale) * progress}` : `${1 - (1 - scale) * progress}`;

						/* eslint-disable */
						const transform = `
							translate3d(${tX}, ${tY}, ${tZ}px)
							rotateZ(${params.rotate ? (rtl ? -rotate : rotate) : 0}deg)
							scale(${scaleString})
						`;
						/* eslint-enable */
						if ( progress > 0.5 ) {
							// next
							zIndex = Math.abs(Math.round(slideProgress));
						}else {
							// prev
							zIndex = -Math.abs(Math.round(slideProgress)) + slides.length;
						};

						slideEl.style.zIndex = zIndex;
						// slideEl.style.zIndex = -Math.abs(Math.round(slideProgress)) + slides.length;
						const targetEl = slideEl;
						targetEl.style.transform = transform;


						/* e: swiper card effect 코어 스크립트 커스텀 */

						// 삭제예정
						// console.log(rtl, "rotate :"+ rotate, "| tXAdd :"+ tXAdd, "| absProgress :"+ Math.abs(progress), "| tX :"+ tX, "| tY :"+tY);
						// console.log("index :" + i, "| activeIndex : "+ activeIndex, "| slideProgress : "+slideProgress, "| progress. : "+progress, "| offset : " + offset, "| currentTranslate : "+currentTranslate, "| startTranslate : "+startTranslate);
						// slideEl.setAttribute('data-tx', tX);
						// slideEl.setAttribute('data-progress', progress);
					  }
				},
				progress(swiper){
					for ( let i = 0; i < swiper.slides.length; i += 1) {
						const slideEl = swiper.slides[i];
						  const slideProgress = swiper.slides[i].progress;
						const absProgress = Math.abs(slideProgress);

						const opacityEls = slideEl.querySelectorAll(
							'.carousel-slider-animate-opacity',
						);

						  opacityEls.forEach((opacityEl) => {
							// opacityEl.style.opacity = 1 - (1 - slideProgress / 3.5);

							if ( slideProgress === 0 ){
								opacityEl.style.opacity = 1;
							} else if ( slideProgress === 1 || slideProgress === -4) {
								opacityEl.style.opacity = 0.36;
							} else if ( slideProgress === 2 || slideProgress === -3) {
								opacityEl.style.opacity = 0.45;
							} else if ( slideProgress === 3 || slideProgress === -2 ) {
								opacityEl.style.opacity = 0.58;
							} else if ( slideProgress === 4 || slideProgress === -1 ) {
								opacityEl.style.opacity = 0.8;
							};

						});

					}
				},

				// 삭제예정
				// setTransition(swiper, duration) {
				// 	for (let i = 0; i < swiper.slides.length; i += 1) {
				// 		const slideEl = swiper.slides[i];
				// 		const opacityEls = slideEl.querySelectorAll(
				// 			'.carousel-slider-animate-opacity',
				// 		);
				// 		slideEl.style.transitionDuration = `${duration}ms`;
				// 		opacityEls.forEach((opacityEl) => {
				// 			opacityEl.style.transitionDuration = `${duration}ms`;
				// 		});
				// 	  }
				// }
			},
		})
	}
};


/* 이벤트슬라이드 */
sliderPlatformEvent = {
	init: function(){
		swiperPlatformEvent = new Swiper('[data-slide-id="swiper-platform-event"]', {
			loop: true,
			// slidePerView: 1,
			effect:'fade',
			// spaceBetween: 25,
			pagination: {
				el: ".swiper-pagination",
				type: "fraction",
			},
			navigation: {
				nextEl: ".swiper-button-next",
				prevEl: ".swiper-button-prev",
			},
			a11y: {
				enabled: true,
				prevSlideMessage: '이전 슬라이드',
				nextSlideMessage: '다음 슬라이드',
			},
			autoplay: {
				delay: 3000,
				// disableOnInteraction: false
			},
			on:{
				init: function(){

					// 접근성
					waiSlider.pagination.fraction('[data-slide-id="swiper-platform-event"]');// 슬라이드페이지네이션
					waiSlider.focus('[data-slide-id="swiper-platform-event"]');// 슬라이드초점
				},
				slideChangeTransitionStart: function(){
					waiSlider.focus('[data-slide-id="swiper-platform-event"]');// 슬라이드초점
				},
				autoplayStart: function(){
					sliderAutoplayCtrl.start($('.swiper-platform-event .btn-autoplay-ctrl'), null);// 슬라이드자동재생제어
				},
				autoplayStop: function(){
					sliderAutoplayCtrl.stop($('.swiper-platform-event .btn-autoplay-ctrl'), null);// 슬라이드자동재생제어
				},

			}
		});
	}
};

$(document).on('click', '.swiper-platform-event .btn-autoplay-ctrl', function(){
	// swiperPlatformEvent.autoplay.stop()
	sliderAutoplayCtrl.stop($(this), swiperPlatformEvent);// 슬라이드자동재생제어
});

$(document).on('click', '.swiper-platform-event .btn-autoplay-ctrl.stop', function(){
	// swiperPlatformEvent.autoplay.stop()
	sliderAutoplayCtrl.start($(this), swiperPlatformEvent);// 슬라이드자동재생제어
});


/* 보유자격토글 */
$(document).on('click','.el-card-tagicon .se-btn', function(){
	$(this).parent().addClass('active').siblings().removeClass('active');
	// $(this).attr('aria-checked', true).parent().siblings().children().attr('aria-checked', false);
});



/** -------------------------------------------
	정책자금지원
---------------------------------------------*/
/* 다자녀교육지원포인트_확인사항 */
var stepFlow = {
	init: function(){
		stepFlow.open('step01');
	},
	open: function(stepNum){
		$('[data-stepflow='+ stepNum +']').addClass('active');
		setTimeout(function(){
			$('[data-stepflow='+ stepNum +']').addClass('ani');
		},150);
	},
	close: function(stepNum){
		$('[data-stepflow='+ stepNum +']').removeClass('ani');
		setTimeout(function(){
			$('[data-stepflow='+ stepNum +']').removeClass('active');
		},300);
		$('[data-stepflow='+ stepNum +']').find('.se-radio input').prop('checked', false)
	},
};



/** -------------------------------------------
	15분도시
---------------------------------------------*/
/* My15분도시 레이어팝업 */
var stMy15City = (function(){
	return {
		open: function(_target){
			if ( $(_target).hasClass('active') ) return;
			if ( $(_target).attr('data-animation') == 'off' ) {
				$(_target).addClass('active');
			} else {
				$(_target).addClass('active');
				setTimeout(function(){
					$(_target).addClass('ani');
				}, 60);
			};

			// 바디스크롤 제어
			stBodyScroll.offScroll();

			$('.btn-my15city').addClass('active');
			// $('.btn-my15city').attr('aria-expanded', true);

			// 접근성
			$(_target).find('[data-wai-focus="start"').focus();

		},
		close: function(_target){
			var $thisModal = $(_target).closest('.sl-layer'),
				$modalLayer = $thisModal.find('.layer-layer');
			var transitionDurationTime = parseFloat($modalLayer.css('transition-duration')) * 1000

			$thisModal.removeClass('ani');

			// 바디스크롤 제어
			if ( $('body').find('.sl-layer.active').length == 0 ) stBodyScroll.onScroll();
			$('.btn-my15city').removeClass('active');

			setTimeout(function(){
				$thisModal.removeClass('active');

				// 접근성
				$('body').find('.btn-my15city').focus();
			}, transitionDurationTime);

		},
	}
})();

// 외부영역 터치시 레이어 닫기
$(document).on('click', '.sl-layer.layer-my15city', function(e) {
	if ($(e.target).hasClass('layer-my15city')) {
		stMy15City.close('#tempPop100');
		stBodyScroll.onScroll();
	};
});



/* 패닝팝업(ex>15분도시) */
var stLayer = (function(){

	return {
		panning: {
			init: function(){
				var $layerPanning = $('.layer-panning .layer-layer');

				var startPos;
				var $hiddenLayout;

				$layerPanning.each(function(){
					var $thisDraggable = $(this);
					var $thisLayer = $thisDraggable.closest('.sl-layer.layer-panning');

					// 패닝팝업확장시 팝업최대높이 설정
					if( $thisLayer.attr('data-layername') == 'city-list' ){// 이벤트목록
						expandSpot = -($(window).outerHeight() - $('.header').outerHeight());
					}else if( $thisLayer.attr('data-layername') == 'city-detail' ){// 이벤트상세
						expandSpot = -($(window).outerHeight());
					};


					// draggable layer
					$thisDraggable.draggable({
						// handle: '.layer-panning .btn-layer-panning',
						axis: 'y', // 움직임방향
						start: function (event, ui) {
							// isDragging = true; //삭제예정
							dragY = ui.position.top;
							startPos = dragY;
						},
						drag: function (event, ui) {
							var deltaY = ui.position.top - dragY;
							if( ui_consoleMode == true ) console.log(deltaY);

							if (deltaY < 0) {
								lastGesture = 'up';

								if( $thisLayer.is('[data-layername="city-list"]') == true ){// 이벤트목록
									if( dragY <= expandSpot + 20 ) return false;
								};

								if( $thisLayer.is('[data-layername="city-detail"]') == true ){// 이벤트상세
									if( dragY <= expandSpot + 50 ) return false;
								};
							};

							if (deltaY > 0) {
								lastGesture = 'down';
							};

							$thisDraggable.addClass('lock_transition');// drag시 transition막기

							dragY = ui.position.top;

							if( ui_consoleMode == true ){
								console.log('------------------------------------------')
								console.log('최종제스쳐 : ' + lastGesture);
								console.log('드래그방향 : ' + deltaY);
								console.log('레이어Y좌표 : ' + (dragY));
								console.log('드래그한범위 : ' + (dragY - startPos));
								console.log('팝업걸치는 위치 : ' + expandSpot);// 패닝팝업확장시 팝업최대높이 설정
								console.log('------------------------------------------');
							};

						},
						stop: function (event, ui) {
							var rangeY = 100;

							// 움직입범위
							if (lastGesture == 'up' ) mvmtRange = +(startPos - dragY);
							if (lastGesture == 'down' ) mvmtRange = -(startPos - dragY);

							$thisDraggable.removeClass('lock_transition');// drag시 transition막기 해제

							if (lastGesture === 'up' && mvmtRange > rangeY) {
								if( ui_consoleMode == true ) console.log('stop up expand');

								stLayer.panning.expand($(this));

							}else if (lastGesture === 'up' && mvmtRange < rangeY) {
								if( ui_consoleMode == true ) console.log('stop up return');

								if( $(this).hasClass('expand') == false ) {
									if( ui_consoleMode == true ) console.log('stop up return1');

									stLayer.panning.fold($(this));
								}else{
									if( ui_consoleMode == true ) console.log('stop up return2');

									$(this).addClass('expand in-mvmt');
									$(this).css({ 'top' : expandSpot, });
								};
							};


							if (lastGesture === 'down' && mvmtRange > rangeY) {
								if( $(this).hasClass('expand') == true && mvmtRange < 300 ) {
									if( ui_consoleMode == true ) console.log('stop down fold');

									stLayer.panning.fold($(this));
								}else{
									if( ui_consoleMode == true ) console.log('stop down close');

									stLayer.panning.close($(this));
								};
							}else if (lastGesture === 'down' && mvmtRange < rangeY) {
								if( ui_consoleMode == true ) console.log('stop down return');

								stLayer.panning.fold($(this));
							};

						},
					});

					$layerPanning.find('.layer-container').on('scroll', function(){
						var $this = $(this);
						var $thisLayer = $this.closest('.sl-layer.layer-panning')
						var $layerHeader = $thisLayer.find('.layer-header');
						
						var scrT = $(this).scrollTop();
						if( ui_consoleMode == true ) console.log(scrT);

						if( $thisLayer.find('.el-titl-area .page-titl').length > 0 && $thisLayer.find('.el-titl-area .page-titl').offset().top - 40 < 0 ){
							// 헤더타입
							$layerHeader.addClass('fixed');
							if( $layerHeader.hasClass('ty-shadow-black') == true ){
								$thisLayer.find('.btn-layer-close').removeClass('ty-white');
							};

							$thisDraggable.draggable('disable');

							// 접근성
							// $layerHeader.attr('aria-hidden', false);
						}else{
							// 헤더타입
							$layerHeader.removeClass('fixed');
							if( $layerHeader.hasClass('ty-shadow-black') == true ){
								$thisLayer.find('.btn-layer-close').addClass('ty-white');
							};

							$thisDraggable.draggable('enable');

							// 접근성
							// $layerHeader.attr('aria-hidden', true);
						};

					});
				});

			},
			open: function(_target, uicallback){
				if( ui_consoleMode == true ) console.log('panning popup open')

				var $thisLayer = $(_target).closest('.layer-panning');

				$(_target).addClass('active');
				setTimeout(function(){

					// 이벤트상세 레이어
					if( $(_target).find('[data-layerheight="summary"]').length > 0 ){
						$(_target).find('.layer-layer').css({
							top: -($(_target).find('[data-layerheight="summary"]').outerHeight())
						});
					};

					$(_target).addClass('ani');

				}, 60);


				// 이벤트상세 레이어
				if( $thisLayer.is('[data-layername="city-list"]') == true ){// 이벤트목록 레이어
					// stTab.open('[data-tab-id="maplist-tab01"]', 0);
				};

				if( $thisLayer.is('[data-layername="city-detail"]') == true ){// 이벤트상세 레이어
					setTimeout(function(){
						$(_target).find('.el-bottom-area').addClass('fixed');
					},300);
				};


				// 접근성
				if( $(_target).find('[data-wai-focus="start"').is('button, a, input') === false ){
					$(_target).find('[data-wai-focus="start"').attr('tabindex', -1).focus();
				}else{
					$(_target).find('[data-wai-focus="start"').focus();
				};

				if( $thisLayer.is('[data-layername="city-list"]') == true ) $hiddenLayout = $('.layout .container');
				if( $thisLayer.is('[data-layername="city-detail"]') == true ) $hiddenLayout = $('.layout');

				// 콜백
				if (typeof uicallback === 'function') {
					uicallback();
				};
			},
			close: function(_target, uicallback){
				if( ui_consoleMode == true ) console.log('panning popup close');

				var $thisLayer = $(_target).closest('.sl-layer');
				var $layerLayer = $thisLayer.find('.layer-layer');
				var transitionDurationTime = parseFloat($layerLayer.css('transition-duration')) * 1000

				if ( $thisLayer.hasClass('layer-panning') ) {
					$thisLayer.removeClass('ani');
					$thisLayer.find('.el-bottom-area').removeClass('fixed');
					$layerLayer.find('.layer-container').scrollTop(0);

					$layerLayer.removeClass('expand');
					$layerLayer.removeAttr('style');

					setTimeout(function(){
						$thisLayer.removeClass('active');
						// $thisLayer.find('.btn-layer-close').removeClass('ty-white');

						// 바디스크롤 제어
						// if ( $('body').find('.sl-layer.active').length == 0 ) stBodyScroll.onScroll();
					}, transitionDurationTime); //.modal-layer의 transition-duration 만큼 값 넣어서 사용

				};


				// 접근성
				$hiddenLayout.attr('aria-hidden', false);

				if( $thisLayer.is('[data-layername="city-list"]') == true ){// 이벤트목록
					$('.map-area .btn-map-list').focus();
				};


				// 콜백
				if (typeof uicallback === 'function') {
					uicallback();
				};
			},
			expand: function(_target){
				if( ui_consoleMode == true ) console.log('panning popup expand');

				var $thisLayer = _target.closest('.layer-panning');
				var $btnTrigger = $thisLayer.find('.se-btn.btn-layer-panning');
				var $layerHeader = $thisLayer.find('.layer-header');
				var $layerTitl = $thisLayer.find('.layer-titl');
				var $btnMapShow = $thisLayer.find('.btn-map-show');

				// 헤더타입
				if( $layerHeader.hasClass('ty-shadow-black') == true ){
					$thisLayer.find('.btn-layer-close').addClass('ty-white');
				}else{
					$thisLayer.find('.btn-layer-close').removeClass('ty-white');
				};

				// 패닝팝업확장시 팝업최대높이
				if( $thisLayer.attr('data-layername') == 'city-list' ) expandSpot = -($(window).outerHeight() - $('.header').outerHeight());
				if( $thisLayer.attr('data-layername') == 'city-detail' ) expandSpot = -($(window).outerHeight());

				_target.addClass('expand in-mvmt');
				_target.css({ 'top' : expandSpot, });
				$btnMapShow.addClass('active');
				$thisLayer.find('.layer-container').scrollTop(1);
				setTimeout(function(){ $thisLayer.find('.layer-container').scrollTop(0); });


				if( $thisLayer.find('.contents-bottom-area.ty-reserve').length > 0 ){
					reserveBottom.reset();//다중예약영역 노출시 선언
				};


				// 초기화
				setTimeout(function(){
					$thisLayer.find('.layer-container').scrollTop(0);
				});

				// 접근성
				$btnTrigger.attr('aria-expanded', true);
				$hiddenLayout.attr('aria-hidden', true);
				$layerTitl.addClass('hidden-txt');
				$layerTitl.attr('tabindex',-1).focus();
			},
			fold: function(_target){
				var $thisLayer = _target.closest('.layer-panning');
				var $btnTrigger = $thisLayer.find('.se-btn.btn-layer-panning');
				var $btnMapShow = $thisLayer.find('.btn-map-show');


				_target.removeClass('expand in-mvmt');
				_target.removeAttr('style');

				$btnMapShow.removeClass('active');

				// 이벤트상세 - 패닝팝업높이
				if( _target.find('[data-layerheight="summary"]').length > 0 ){
					_target.css({ top: -(_target.find('[data-layerheight="summary"]').outerHeight()) });
				};

				// 접근성
				if( $thisLayer.is('[data-layername="city-list"]') == true ) $hiddenLayout = $('.layout .container');
				if( $thisLayer.is('[data-layername="city-detail"]') == true ) $hiddenLayout = $('.layout');

				$btnTrigger.attr('aria-expanded', false);
				$hiddenLayout.attr('aria-hidden', false);
			},
		}
	};

})();


// 패닝팝업 트리거버튼
$(document).on('click', '.sl-layer.layer-panning .se-btn.btn-layer-panning', function(){
	var $layer = $(this).closest('.layer-layer');

	if( $layer.hasClass('expand') == false ){
		stLayer.panning.expand( $layer );
	}else{
		stLayer.panning.fold( $layer );
	};

});

// 패닝팝업 트리거버튼 - 터치무브
$(document).on('mousedown mousemove', '.sl-layer.layer-panning .se-btn.btn-layer-panning', function(){
	$(this).closest('.ui-draggable').draggable('enable');
});

// 패닝팝업 트리거버튼 - 터치아웃
$(document).on('mouseup', '.sl-layer.layer-panning .se-btn.btn-layer-panning', function(){
	$(this).closest('.ui-draggable').draggable('disable');
});


/* 검색키워드입력 레이어팝업 */
var stCitySearchPop = (function(){
	return {
		open: function(_target){
			if ( $(_target).hasClass('active') ) return;
			if ( $(_target).attr('data-animation') == 'off' ) {
				$(_target).addClass('active');
			} else {
				$(_target).addClass('active');
				setTimeout(function(){
					$(_target).addClass('ani');
				}, 60);
			};

			// 최근검색어영역 노출
			stCitySearchPop.openContainer(_target);

			// 바디스크롤 제어
			stBodyScroll.offScroll();

			// 접근성
			$(_target).find('[data-wai-focus="start"').attr('tabindex', -1).focus();
		},
		close: function(_target){
			var $thisModal = $(_target).closest('.sl-layer');
			// if ( $thisModal.hasClass('modal-popup') ) {
			// 	/* animation option */
			// 	// default
			// 	if( $thisModal.attr('data-animation') == 'off' ) {
			// 		$thisModal.removeClass('active');
			// 		// 바디스크롤 제어
			// 		if ( $('body').find('.sl-modal.active').length == 0 ) stBodyScroll.onScroll();
			// 	} else {
			// 		// animation
			// 		$thisModal.removeClass('ani');
			// 		setTimeout(function(){
			// 			$thisModal.removeClass('active');
			// 			// 바디스크롤 제어
			// 			if ( $('body').find('.sl-modal.active').length == 0 ) stBodyScroll.onScroll();
			// 		}, 300); //.modal-layer의 transition-duration 만큼 값 넣어서 사용
			// 	}

			// }
			$thisModal.removeClass('active');
			// 바디스크롤 제어
			if ( $('body').find('.sl-layer.active').length == 0 ) stBodyScroll.onScroll();

			$('.map-area .btn-map-search').focus();
		},
		openContainer: function(_target){// 최근검색어영역 노출
			// 검색결과
			$(_target).find('.layer-container').show();
		},
		closeContainer: function(_target){// 최근검색어영역 닫기
			$(_target).find('.layer-container').hide();
		}
	};

})();


/* 룰러 */
var customUnit = [5, 10, 15, 30, 60]
function msRuler(max,start,unit) {
	var maxLevel = max+1; // 최대 눈금 (0을포함해야해서 +1)
	var startLevel = start; // 시작 눈금
	var numberLevel = unit; // 숫자 배율

	/* 룰러 생성 */
	for(var i = 1; i < maxLevel; i++){
		if( typeof numberLevel === 'number')var numberUnit = (i*numberLevel);
		if( Array.isArray(numberLevel) === true ) var numberUnit = numberLevel[i-1];
		
		$('.ms-ruler').append(''
			+'<div class="ruler-unit ruler-unit'+i+'">'
			+	'<div class="ruler">'
			+		'<span class="bar"></span>'
			+		'<span class="bar"></span>'
			+		'<span class="bar"></span>'
			+		'<span class="bar"></span>'
			+		'<span class="bar full"></span>'
			+		'<span class="bar"></span>'
			+		'<span class="bar"></span>'
			+		'<span class="bar"></span>'
			+		'<span class="bar"></span>'
			+		'<span class="bar half"></span>'
			+	'</div>'
			+	'<button class="btn number" data-target="'+i+'"" title="'+ numberUnit +'분 선택">'+numberUnit+'</button>'
			+'</div>'
		);
	};

	/* 슬라이더 생성 */
	var $slider = $('#slider');
	var rulerWidth = $('.ruler-unit').outerWidth(); // 눈금 한그룹당 크기 계산
	var sliderWidthBefore = $slider.outerWidth(); // 룰러 크기 계산
	var sliderWidthAfter = sliderWidthBefore+rulerWidth; // 룰러 크기 계산
	var sliderWidth = (sliderWidthAfter/sliderWidthBefore)*100; // 룰러 크기 계산


	$slider.css({ // 룰러 위치 계산 (좌로 밀기)
		'width' : sliderWidth+'%',
		'left' : '-'+(rulerWidth/2+rulerWidth/20)+'px'
	});

	if ( $slider.hasClass('noUi-target') == false) {
		noUiSlider.create(slider, {
			animate: true,
			start: startLevel,
			padding: 1,
			step: 1,
			range: {
				'min': [0],
				'max': [maxLevel]
			}
		});
	};

	slider.noUiSlider.on('update', function (values, handle) {
		var cValue = parseInt(values[handle]);
		rulerSet(cValue);
		timeSet(cValue);
	});

	$('.ruler-unit .btn.number').click(function(){
		slider.noUiSlider.set($(this).attr('data-target'));
	});

};

function rulerSet(set){
	var setLevel = set; // 전체 레벨 (0제외)
	var $rulerUnit = $('.ruler-unit') // 현재선택
	var $rulerUnitActive = $('.ruler-unit'+setLevel+'') // 현재선택
	var rulerQty = $rulerUnit.find('.bar').length; // bar 갯수

	$rulerUnit.removeClass('active') // 초기화
	$rulerUnitActive.addClass('active'); // 중앙 룰러 곡선
	$rulerUnit.removeClass('prev') // 초기화
	$rulerUnitActive.prev().addClass('prev'); // 좌측 룰러 곡선
	$rulerUnit.removeClass('next') // 초기화
	$rulerUnitActive.next().addClass('next'); // 우측 룰러 곡선

};

function timeSet(set){
	var setLevel = set;
	var $rulerUnitActiveNumber = $('.ruler-unit'+setLevel+' .number') // 현재선택된버튼
	var $rangeTime = $('.range-time') // 현재시간txt

	$rangeTime.text($rulerUnitActiveNumber.text());
};





/** -------------------------------------------
 * 오늘,부산
---------------------------------------------*/





/** -------------------------------------------
 * 우리,부산
---------------------------------------------*/
// 내가예약한이벤트슬라이드
var sliderMyReserve = {
	init: function(){
		slider_myReserve = new Swiper('[data-slide-id="slider_my_reserve"]', {
			slidesPerView: 'auto',
			slidesOffsetBefore: 25,
			slidesOffsetAfter: 25,
			spaceBetween: 15,
			pagination: {
				el: ".swiper-pagination",
				// clickable: true,
			},
			navigation: {
				nextEl: ".swiper-button-next",
				prevEl: ".swiper-button-prev",
			  },
			a11y: {
				enabled: true,
				prevSlideMessage: '이전 슬라이드',
				nextSlideMessage: '다음 슬라이드',
			},
			on:{
				init: function(){

					// 접근성
					waiSlider.pagination.dot('[data-slide-id="slider_my_reserve"]');// 슬라이드페이지네이션
					waiSlider.focus('[data-slide-id="slider_my_reserve"]');// 슬라이드초점
				},
				slideChangeTransitionStart: function(){

					// 접근성
					waiSlider.pagination.dot('[data-slide-id="slider_my_reserve"]');// 슬라이드페이지네이션
					waiSlider.focus('[data-slide-id="slider_my_reserve"]');// 슬라이드초점
				}
			}
		});

	}
}


// 이벤트상세이미지슬라이드(각종상세화면 이미지슬라이드에 다 사용)
var sliderEventDetail = {
	init: function(){
		slider_eventDetail = new Swiper('[data-slide-id="slider_event_detail"]', {
			// slidesPerView: 'auto',
			pagination: {
				el: ".swiper-pagination",
				type: "fraction",
			},
			navigation: {
				nextEl: ".swiper-button-next",
				prevEl: ".swiper-button-prev",
			  },
			a11y: {
				enabled: true,
				prevSlideMessage: '이전 슬라이드',
				nextSlideMessage: '다음 슬라이드',
			},
			on:{
				init: function(){

					// 접근성
					waiSlider.pagination.fraction('[data-slide-id="slider_event_detail"]');// 슬라이드페이지네이션
				},
				resize: function(){
					// 접근성
					waiSlider.pagination.fraction('[data-slide-id="slider_event_detail"]');// 슬라이드페이지네이션
				},
				slideChangeTransitionStart: function(){

					// 접근성
					// waiSlider.pagination.dot('[data-slide-id="slider_event_detail"]');// 슬라이드페이지네이션
					waiSlider.focus('[data-slide-id="slider_event_detail"]');// 슬라이드초점
				}
			}
		});

	}
}


// 이벤트상세 다중예약영역
var reserveBottom = {
	init: function(){
		reserveBottom.reset();//레이아웃 하단영역 공간처리(콘텐츠와 버튼영역 겹침방지)
	},
	reset: function(){//레이아웃 하단영역 공간처리(콘텐츠와 버튼영역 겹침방지)
		if( $('.contents-bottom-area.ty-reserve').closest('.sl-layer').length > 0 ){
			$('.evnet-detail-wrap').stop().css({
				'padding-bottom' : $('.reservelist-wrap').outerHeight()
			});
		}else{
			$('.contents-area').stop().css({
				'padding-bottom' : $('.reservelist-wrap').outerHeight()
			});
		};


		if( $('.reservelist-box ul li').length > 2 ){
			$('.btn-reservelist-ctrl').show()
		}else{
			$('.btn-reservelist-ctrl').hide()
		};
	},
	open: function(){
		$('.contents-bottom-area.ty-reserve').addClass('expand')
		$('.reservelist-box').scrollTop(0)
		reserveBottom.reset();

		// 접근성
		$('.btn-reservelist-ctrl').attr('aria-expanded', true);
		$('.reservelist-box ul li').first().find('.cell-category').attr('tabindex',-1).focus();
	},
	close: function(){
		$('.contents-bottom-area.ty-reserve').removeClass('expand')
		$('.reservelist-box').scrollTop(0)
		reserveBottom.reset();

		// 접근성
		$('.btn-reservelist-ctrl').attr('aria-expanded', false)
		$(this).attr('aria-expanded', false)
	},
};


$(document).on('click', '.btn-reservelist-ctrl', function(){
	if( $(this).closest('.contents-bottom-area').hasClass('expand') == false ){
		reserveBottom.open();
	}else{
		reserveBottom.close();
	}
});





/** -------------------------------------------
 * 함께,부산
---------------------------------------------*/
// 이미지뷰어슬라이드
var sliderImgViewer = {
	init: function(){

		slider_imgViewer = new Swiper('[data-slide-id="slider-imgviewer"]', {
			zoom: {
				maxRatio: 10,
				toggle:false
			},
			pagination: {
				el: ".swiper-pagination",
				type: "fraction",
			},
			navigation: {
				nextEl: ".swiper-button-next",
				prevEl: ".swiper-button-prev",
			},
			a11y: {
				enabled: true,
				prevSlideMessage: '이전 이미지',
				nextSlideMessage: '다음 이미지',
			},
			on: {
				init: function(){

					// 접근성
					waiSlider.pagination.fraction('[data-slide-id="slider-imgviewer"]');// 슬라이드페이지네이션
				}
			}
		});
	}
};


































































































































