/* v0.1 | 2023-12-14 */
/** -------------------------------------------
    대분류
---------------------------------------------*/
/* 소분류 */
// 기타설명
$(document).ready(function(){

    var CurrentFileName = document.URL.substring(document.URL.lastIndexOf("/") + 1, document.URL.lastIndexOf("/") + 50);
    var CurrentFileName = CurrentFileName.substring(0,CurrentFileName.lastIndexOf("."));

    var mainUrl = "template/main";
    var mpfUrl1 = "MPF/MPF0AA000101M";
    var mpfUrl2 = "MPF/MPF0BA000100M";
    var mpfUrl3 = "MPF/MPF0CA000100-1M";
    var mpfUrl4 = "MPF/MPF0DA000100-1M";
    var pfsUrl = "PFS/PFS0AA000100M";
    var citUrl = "CIT/CIT0AA000100M";
    var tdbUrl = "TDB/TDB0AA000100M";
    var tgbUrl = "TGB/TGB0AA000100M";
    var hobUrl = "HOB/HOB0AA000100M";

    var msLink = function(selector, path) {
        $(document).on('click', selector, function(){
            location.href='../'+path+'.html?m=prototype&p='+CurrentFileName;        
        
        })
    }
    
    $('.btn-main').removeAttr('disabled')   
    $('.msg-result').remove();
    $('.msg-noresult').remove();
    $('.map-wrap').remove()




    $('body').append(''
        +'<style>'
        +'#totalmenu .modal-header { height: 55px; }'
        +'#totalmenu img { width: 100% }'
        +'#totalmenu span { color: #000000}'
        +'#totalmenu .modal-layer { background-color: #F2F4F9; }'
        +'.sl-modal.modal-full .modal-layer .modal-container.totalmenu { overflow: initial; }'
        +'.modal-container.totalmenu .modal-inner { height: 100%; }'
        +'.menu_header_profile { position: absolute; top: 0; left: 25px; width: 147px !important; height: 32px; }'
        +'.menu-header { position: relative; height: 102px; transition: box-shadow 500ms ease-out; }'
        +'.menu-header.is_scroll { box-shadow: 0px 4px 12px rgba(0, 0, 0, 0.06); }'
        +'.menu-header .tabbtn-wrap { position: absolute; bottom: 0; display: flex; width: 100%; height: 55px; border-bottom: 1px solid #c7cdd7;}'
        +'.menu-header .tabbtn-wrap > li { flex: 1; }'
        +'.menu-header .tabbtn-wrap > li .tab-btn { position: relative; width: 100%; height: 100%; font-size: 17px; }'
        +'.menu-header .tabbtn-wrap > li.active .tab-btn { font-weight: bold; }'
        +'.menu-header .tabbtn-wrap > li.active .tab-btn span { position: relative; }'
        +'.menu-header .tabbtn-wrap > li.active .tab-btn span::after { content: ""; position: absolute; top: 3px; right: -6px; width: 4px; height: 4px; border-radius: 50%; background: #3b5ae5; }'
        +'.menu-header .tab-line { position: absolute; bottom: 0; left: 0; width: 50%; height: 2px; background-color: #202028; transition: left 0.3s; }'
        +'.menu-panel-wrap { overflow: auto; overflow: overlay; height: 100%; }'
        +'.menu-panel { display: none; }'
        +'.menu-panel.active { display: block; }'
        +'.panel-list { position: relative; margin-top: 26px; padding: 0 20px 30px 25px; }'
        +'</style>'
    )


    $('body').append(''
        +'<div id="totalmenu" class="sl-modal modal-full">'
        +'<div class="modal-layer">'
        +'<div class="modal-header" style="padding: 0;">'
        +'<img src="../../page/template/image/menu_header.png" alt="">'    
        +'<button type="button" class="se-btn menu-btn0" style="position: absolute; top: 13px; left: 20px; width: 30px; height: 30px;"></button>'
        +'<button type="button" class="se-btn menu-btn01" style="position: absolute; top: 13px; left: 265px; width: 30px; height: 30px;"></button>'
        +'</div>'
        +'<div class="modal-container totalmenu">'
        +'<div class="modal-inner" style="padding: 0;">'
        +'<div class="menu-header">'
        +'<img src="../../page/template/image/menu_header_profile.png" alt="" class="menu_header_profile">'
        +'<button type="button" class="se-btn btn-custom1-2" title="" style="position: absolute; top: 0px; left: 20px; width: 145px; height: 30px; "></button>'
        +'<ul class="tabbtn-wrap">'
        +'<li>'
        +'<button type="button" class="tab-btn se-btn"><span>동백전</span></button>'
        +'</li>'
        +'<li class="active">'
        +'<button type="button" class="tab-btn se-btn"><span>시민플랫폼</span></button>'
        +'</li>'
        +'</ul>'
        +'<div class="tab-line" style="left: 50%"></div>'
        +'</div>'
        +'<div class="menu-panel-wrap">'
        +'<li class="menu-panel ">'
        +'<img src="../../page/template/image/quick_menu1.png" style="width: 100%">'
        +'<div class="panel-list">'
        +'<img src="../../page/template/image/panel_list01.png" alt="">'
        +'</div>'
        +'</li>'
        +'<li class="menu-panel active">'
        +'<img src="../../page/template/image/quick_menu2.png" style="width: 100%">'
        +'<div class="panel-list">'
        +'<img src="../../page/template/image/panel_list02.png" alt="">'
        +'<button type="button" class="se-btn menu-btn1" style="position: absolute; top: 40px; left: 30px; width: 300px; height: 30px;"></button>'
        +'<button type="button" class="se-btn menu-btn2" style="position: absolute; top: 85px; left: 30px; width: 300px; height: 30px;"></button>'
        +'<button type="button" class="se-btn menu-btn3" style="position: absolute; top: 130px; left: 30px; width: 300px; height: 30px;"></button>'
        +'<button type="button" class="se-btn menu-btn4" style="position: absolute; top: 175px; left: 30px; width: 300px; height: 30px;"></button>'
        +'<button type="button" class="se-btn menu-btn5" style="position: absolute; top: 250px; left: 20px; width: 310px; height: 40px;"></button>'
        +'<button type="button" class="se-btn menu-btn6" style="position: absolute; top: 305px; left: 20px; width: 310px; height: 40px;"></button>'
        +'<button type="button" class="se-btn menu-btn7" style="position: absolute; top: 360px; left: 20px; width: 310px; height: 40px;"></button>'
        +'<button type="button" class="se-btn menu-btn8" style="position: absolute; top: 415px; left: 20px; width: 310px; height: 40px;"></button>'    
        +'<button type="button" class="se-btn menu-btn9" style="position: absolute; top: 470px; left: 20px; width: 310px; height: 40px;"></button>'   
        +'</div>'
        +'</li>'
        +'</div>'
        +'</div>'
        +'</div>'
        +'<div class="modal-control">'
        +'<button type="button" class="se-btn" title="팝업닫기" style="position: absolute; top: 12px; right: 20px;width: 30px; height: 30px;"  onclick="stModal.full.close($(this))"></button>'
        +'</div>'
        +'</div>'
        +'</div>'
    )
    
    var menu = (function(){
        return {
            menuClickActive : function(target){
                var $target = $(target),
                    $slider = $target.parent().siblings('.tab-line');

                if( !$target.hasClass('active') ) {
                    $target.addClass('active').siblings().removeClass('active');
                }

                menu.sliderMotion($target);
            },
            sliderMotion : function(target){
                var $slider = target.closest('ul').siblings('.tab-line');

                var linePosition = target.position().left,
                    lineWidth = target.innerWidth();

                $slider.css({
                    left: linePosition,
                    width: lineWidth
                });
            }
        }
    })();

    $(document).on('click', '#totalmenu .tabbtn-wrap li', function(){
        var btnIndex = $(this).index();

        menu.menuClickActive($(this));

        if(btnIndex == 0) {
            $('#totalmenu .menu-panel').eq(0).addClass('active').siblings().removeClass('active');
        } else {
            $('#totalmenu .menu-panel').eq(1).addClass('active').siblings().removeClass('active');
        }
    })

    function scrollCheck(){
        var $header = $('#totalmenu .menu-header');

        $('#totalmenu .menu-panel-wrap').on('scroll',function(){
            var scrT = $(this).scrollTop();
            if ( scrT > 0 ) {
                $header.addClass('is_scroll');
            } else {
                $header.removeClass('is_scroll');
            }
        })
    }

    scrollCheck();
	
    // 전체메뉴 링크
    $(document).on('click', '.btn-totalmenu', function(){
        stModal.full.open('#totalmenu');
    })   


    msLink('.menu-btn0',mainUrl)
    msLink('.menu-btn1',mpfUrl1)
    msLink('.menu-btn2',mpfUrl2)
    msLink('.menu-btn3',mpfUrl3)
    msLink('.menu-btn4',mpfUrl4)
    msLink('.menu-btn5',pfsUrl)
    msLink('.menu-btn6',citUrl)
    msLink('.menu-btn7',tdbUrl)
    msLink('.menu-btn8',tgbUrl)
    msLink('.menu-btn9',hobUrl)
    msLink('.menu-btn01',mpfUrl1)
    msLink('.btn-custom1-2','MPF/MPF0AA000100M')  
    // 백버튼 기본 링크 (script로드이슈로 수동처리되었으나 없는 경우 작동)
    $(document).on('click', '.btn-back', function(){
        history.back();
        return false;
    })
    // 상단 시민증 링크
    msLink('.btn-idcard',mpfUrl1)






    // console.log(CurrentFileName)

    // 메인
    if ( CurrentFileName == 'main' ) {
        msLink('.btn-custom1',mpfUrl1);
          
        msLink('.btn-custom2',pfsUrl);
        msLink('.btn-custom3',citUrl);
        $(document).on('click', '.btn-custom4', function(){
            stModal.bottom.open('#tempPop01');
        })
        msLink('.btn-custom5',mpfUrl3);
        msLink('.btn-custom6',mpfUrl2);

        msLink('.btn-custom11',tdbUrl);
        msLink('.btn-custom12',tgbUrl);
        msLink('.btn-custom13',hobUrl);
    } 

    // 시민증관리 - 발급전
    if ( CurrentFileName == 'MPF0AA000100M' ) {
        msLink('.btn-back',mainUrl)
        msLink('.btn-maincard','MPF/MPF0AA000900M')     
        msLink('.btn-link','MPF/MPF0AA000800M')      
    } 
    if ( CurrentFileName == 'MPF0AA000800M' ) {
        if ( msParam == 'MPF0AA000101M') {
            msLink('.btn-back',mpfUrl1)
        } else if ( msParam == 'MPF0AA000700M') {
            msLink('.btn-back','MPF/MPF0AA000700M')
        } else {
            msLink('.btn-back','MPF/MPF0AA000100M')
        } 
    } 
    if ( CurrentFileName == 'MPF0AA000900M' ) {
        msLink('.btn-back, .btn-link','MPF/MPF0AA000100M')          
        msLink('.btn-main','MPF/MPF0AA001000M')        

    } 
    if ( CurrentFileName == 'MPF0AA001000M' ) {
        msLink('.btn-back','MPF/MPF0AA000900M')      
        msLink('.btn-main','MPF/MPF0AA001100M')        
    } 
    if ( CurrentFileName == 'MPF0AA001100M' ) {
        msLink('.btn-back','MPF/MPF0AA001000M')      
        msLink('.btn-main','MPF/MPF0AA001400M')        
    } 
    if ( CurrentFileName == 'MPF0AA001400M' ) {   
        msLink('.btn-main',mainUrl)
        msLink('.btn-link','MPF/MPF0AA000700M')
    } 


    // 시민증관리 - 발급후
    if ( CurrentFileName == 'MPF0AA000101M' ) {
        msLink('.btn-back',mainUrl)
        msLink('.el-maincard.ty-digital .btn-maincard','MPF/MPF0AA000700M')
        msLink('.el-maincard.ty-policy .btn-maincard',mpfUrl2)
        msLink('.el-maincard.ty-our .btn-maincard',mpfUrl3)
        msLink('.el-maincard.ty-together .btn-maincard',mpfUrl4)   
        msLink('.btn-link','MPF/MPF0AA000800M')                  
    } 
    if ( CurrentFileName == 'MPF0AA000600M' ) {
        msLink('.btn-back',mpfUrl1) 
        msLink('.btn-main',mpfUrl1)                  
    } 
    
        
    // 시민증관리
    if ( CurrentFileName == 'MPF0AA000700M' ) {
        msLink('.btn-back',mpfUrl1)
        msLink('.btn-main','MPF/MPF0AA000900M')
        msLink('.btn-link','MPF/MPF0AA000800M')   
    } 





    // 정책지원자금
    if ( CurrentFileName == 'PFS0AA000100M') {
        msLink('.btn-back',mainUrl)
        msLink('.policylist-wrap ul li:eq(0) a','PFS/PFS0AA000200M')
        msLink('.policylist-wrap ul li:eq(1) a','PFS/PFS0AA000300M')
        msLink('.link-list a','PFS/PFS0AA000400M')            
    } 
    // 정책지원자금문의    
    if ( CurrentFileName == 'PFS0AA000400M') {
        msLink('.btn-back','PFS/PFS0AA000100M')
        msLink('.btn-main','MPF/MPF0AA000600M')
    }  
        
    // 다자녀
    if ( CurrentFileName == 'PFS0AA000200M') {
        msLink('.btn-back','PFS/PFS0AA000100M')
        msLink('.btn-main','PFS/PFS0AA000201M')
    }     
    if ( CurrentFileName == 'PFS0AA000201M') {
        msLink('.btn-back','PFS/PFS0AA000200M')
        msLink('.btn-main','PFS/PFS0AA000202M')
    }     
    if ( CurrentFileName == 'PFS0AA000202M') {
        msLink('.btn-back','PFS/PFS0AA000201M')
        msLink('.btn-main','PFS/PFS0AA000205M')
    }     
    if ( CurrentFileName == 'PFS0AA000205M') {
        msLink('.btn-back','PFS/PFS0AA000202M')
        msLink('.btn-main','PFS/PFS0AA000209M')
    }     
    if ( CurrentFileName == 'PFS0AA000209M') {
        msLink('.btn-back','PFS/PFS0AA000205M')
        msLink('.btn-main','PFS/PFS0AA000211M')
    }     
    if ( CurrentFileName == 'PFS0AA000211M') {
        msLink('.btn-back','PFS/PFS0AA000209M')
        msLink('.btn-main','PFS/PFS0AA000214M')
    }     
    if ( CurrentFileName == 'PFS0AA000214M') {
        msLink('.btn-main',mainUrl)
    }     

    // 청년만원문화패스
    if ( CurrentFileName == 'PFS0AA000300M') {
        msLink('.btn-back','PFS/PFS0AA000100M')
        msLink('.btn-main','PFS/PFS0AA000301M')
    }  
    if ( CurrentFileName == 'PFS0AA000301M') {
        msLink('.btn-back','PFS/PFS0AA000200M')
        msLink('.btn-main','PFS/PFS0AA000302M')
    }     
    if ( CurrentFileName == 'PFS0AA000302M') {
        msLink('.btn-back','PFS/PFS0AA000301M')
        msLink('.btn-main','PFS/PFS0AA000303M')
    }     
    if ( CurrentFileName == 'PFS0AA000303M') {
        msLink('.btn-back','PFS/PFS0AA000303M')
        msLink('.btn-main','PFS/PFS0AA000305M')
    }         
    if ( CurrentFileName == 'PFS0AA000305M') {
        msLink('.btn-main',mainUrl)
    }     

    



    // 15분도시생활권맵
    if ( CurrentFileName == 'CIT0AA000100M') {
        msLink('.btn-back',mainUrl)
        msLink('#tempPop30 .btn-main','TGB/TGB0AA000500M')
        msLink('#tempPop20 .btn-reserve','TGB/TGB0AA000400M')
        msLink('#tempPop20 .list-event a','TGB/TGB0AA000400M')

        $('.map-area').append(''
            +'<div class="map1" style="position: absolute; top: 0px; left: 0px; display: block"><img src="../../page/template/image/temp_map1.png" style="width: 100%"></div>'
            +'<div class="map2" style="position: absolute; top: 0px; left: 0px; display: none"><img src="../../page/template/image/temp_map2.png" style="width: 100%"></div>'
            +'<div class="map3" style="position: absolute; top: 0px; left: 0px; display: none"><img src="../../page/template/image/temp_map3.png" style="width: 100%"></div>'
        )

        slider.noUiSlider.on('update', function (values, handle) {
            var cValue = parseInt(values[handle]);

            if ( cValue == 6 || cValue == 7 ) {
                $('.map-area').find('.map1').fadeIn();
                $('.map-area').find('.map2, .map3').fadeOut();                
            }
            if ( cValue == 4 || cValue == 5 ) {
                $('.map-area').find('.map2').fadeIn();
                $('.map-area').find('.map1, .map3').fadeOut();
            }
            if (  cValue == 1 || cValue == 2 || cValue == 3 ) {
                $('.map-area').find('.map3').fadeIn();
                $('.map-area').find('.map1, .map2').fadeOut();
            }
        });
        $(document).on('click', '.map3', function(){
            stLayer.panning.open('#tempPop30', function(){
                sliderEventDetail.init(); //이벤트상세이미지슬라이드 호출
                stDatepicker_inline.init();//인라인달력 호출
                stLayer.panning.close('#tempPop20')
            });
        })
        $(document).on('click', '.map1', function(){
            slider.noUiSlider.set(4);
        })
        $(document).on('click', '.map2', function(){
            slider.noUiSlider.set(3);
        })
        $(document).on('click', '#tempPop00 .btn-main', function(){
            stModal.bottom.close('#tempPop00')
        })
        $(document).on('click', '#tempPop100 .el-my15list', function(){
            stMy15City.close('#tempPop100')
        })    

        /* 데이터 교체 */
        $(document).find('#tempPop20 .list-event li:eq(0) .el-status-wrap').html(''
            +'<div class="status-tag ing">접수중</div>'
            +'<div class="status-tag">신청 <span>20</span>/선착 <span>50</span></div>&nbsp;'
            +'<span class="se-ico ico-reserve">바로예약</span>'
        )
        $(document).find('#tempPop20 .list-event li:eq(0) .cont-titl').html('영유아 돌봄교실')
        $(document).find('#tempPop20 .list-event li:eq(0) .event-img img').attr('src','../template/image/temp_child.png')      
        
        $(document).find('#tempPop30 .cont-titl').html('영유아 돌봄교실')
        $(document).find('#tempPop30 .event-img img').attr('src','../template/image/temp_child.png')       
        $(document).find('#tempPop30 .evnet-detail-wrap .page-titl').html('영유아 돌봄교실')
        $(document).find('#tempPop30 .evnet-detail-wrap .el-img-wrap img').attr('src','../template/image/temp_child_big.png')
    
        $(document).find('#tempPop00 #chk2-2').parent().before('' 
            +'<div class="se-checkbox ty-round">'
            +'<input type="checkbox" id="chk2-12">'
            +'<label for="chk2-12">돌봄</label>'
            +'</div>'
        )

    }




    // 오늘부산
    if ( CurrentFileName == 'TDB0AA000100M') {
        msLink('.btn-back',mainUrl)
        msLink('.board-list a','TDB/TDB0AA000200M')
    } 
    if ( CurrentFileName == 'TDB0AA000200M') {
        msLink('.btn-back','TDB/TDB0AA000100M')
    } 




    // 우리부산
    if ( CurrentFileName == 'TGB0AA000100M') {
        msLink('.btn-back',mainUrl)
        msLink('.se-textfield','TGB/TGB0AA000200M')
        msLink('.btn-more','MPF/MPF0CA000100-1M')
        msLink('.el-myreserve','MPF/MPF0CA000200M')
        msLink('.board-list a','TGB/TGB0AA000400M')
        /* 데이터 교체 */
        $(document).find('.el-myreserve:eq(0) .el-img-wrap img').attr('src','../template/image/temp_child_big.png')  
        $(document).find('.el-myreserve:eq(0) .el-titl').html('영유아 돌봄 교실')  
        $(document).find('.board-list li:eq(0) .board-img img').attr('src','../template/image/temp_child.png')  
        $(document).find('.board-list li:eq(0) .board-titl').html('영유아 돌봄 교실')  
    }     
    if ( CurrentFileName == 'TGB0AA000200M') {
        msLink('.btn-back','TGB/TGB0AA000100M')
        msLink('.btn-main','TGB/TGB0AA000300M')
        /* 데이터 교체 */
        $(document).find('#chk2-2').parent().before('' 
            +'<div class="se-checkbox ty-round">'
            +'<input type="checkbox" id="chk2-12">'
            +'<label for="chk2-12">돌봄</label>'
            +'</div>'
        )
    } 
    if ( CurrentFileName == 'TGB0AA000300M') {
        msLink('.btn-back',mainUrl)
        msLink('.list-event a','TGB/TGB0AA000400M')
        board-img
    } 
    if ( CurrentFileName == 'TGB0AA000400M') {
        if ( msParam == 'CIT0AA000100M' ) {
            msLink('.btn-back','CIT/CIT0AA000100M')
        } else if ( msParam == 'TGB0AA000100M' ) {
            msLink('.btn-back','TGB/TGB0AA000100M')
        } else {
            msLink('.btn-back','TGB/TGB0AA000300M')
        }  
        msLink('.btn-main','TGB/TGB0AA000500M')     
    }     
    if ( CurrentFileName == 'TGB0AA000500M') {
        if ( msParam == 'TGB0AA000400M' ) {
            msLink('.btn-back','TGB/TGB0AA000400M')
        } else {
            msLink('.btn-back','CIT/CIT0AA000100M')
        }  
        /* 데이터 교체 */
        $('body').append(''
        +'<div id="tempPop01" class="sl-modal modal-popup">'
        +'<div class="modal-layer">'
        +'    <div class="modal-container">'
        +'        <div class="modal-inner">'
        +'             <div class="popup-cont" data-wai-focus="start">'
        +'                  <div class="pop-cancel-cont">'
        +'                  <div class="pop-cont-titl" data-wai-focus="start">동백전 잔액이 부족하여 충전을 위해<br><span class="point-txt">출금계좌를 등록</span>하시겠습니까?</div>'
        +'                  <div class="box-cancel-wrap">'
        +'                      <div class="msg-txt">출금계좌 <span class="point-b fw-600">미등록</span></div>'
        +'                  </div>'
        +'                  </div>'
        +'                  <div class="pop-cancel-cont">'
        +'                  <div class="pop-cont-titl" data-wai-focus="start">동백전 잔액이 부족하여<br><span class="point-txt">충전 후 동백전 결제</span>하시겠습니까?</div>'
        +'                  <div class="box-cancel-wrap tal">'
        +'                      <div class="msg-txt">출금계좌 - <span class="point-b">국민은행 123412123****</span></div>'
        +'                      <div class="msg-txt">충전금액 - <span class="point-b">8,000 원</span></div>'
        +'                      <p class="msg">최소충전금액은 5,000 원 입니다.</p>'
        +'                  </div>'
        +'              </div>'
        +'           </div>'
        +'        </div>'
        +'    </div>'
        +'    <div class="modal-footer">'
        +'        <div class="btn-wrap">'
        +'            <button type="button" class="se-btn btn-main-pop ty-secondary" onclick="stModal.popup.close($(this))">취소</button>'
        +'            <button type="button" class="se-btn btn-main-pop ty-primary">확인</button>'
        +'        </div>'
        +'    </div>'
        +'    <div class="modal-control">'
        +'        <button type="button" class="se-btn btn-modal-close" title="팝업닫기" onclick="stModal.popup.close($(this))"></button>'
        +'   </div>'
        +'</div>'
        +'</div>'
        )
        $(document).on('click', '.btn-main', function(){
            stModal.popup.open('#tempPop01');
        })  
        msLink('.btn-main-pop.ty-primary','TGB/TGB0AA000701M')
    } 
    if ( CurrentFileName == 'TGB0AA000701M') {
        msLink('.btn-main',mainUrl)
    } 





    // 함께부산
    if ( CurrentFileName == 'HOB0AA000100M') {
        msLink('.btn-back',mainUrl)
        msLink('.board-list a','HOB/HOB0AA000200M')
    } 
    if ( CurrentFileName == 'HOB0AA000200M') {
        msLink('.btn-back','HOB/HOB0AA000100M')
        msLink('.btn-wrap','HOB/HOB0AA000300M')
    } 
    if ( CurrentFileName == 'HOB0AA000300M') {
        msLink('.btn-back','HOB/HOB0AA000200M')
        msLink('.board-list a','HOB/HOB0AA000401M')
        msLink('.btn-main','HOB/HOB0AA000500M')
        /* 데이터 교체 */
        $('.chart-box').html(''
            +'<div class="map1" style=""><img src="../../page/template/image/chart_1.png" style="width: 100%"></div>'
            +'<div class="map2" style=" "><img src="../../page/template/image/chart_2.png" style="width: 100%; margin-top: 20px"></div>'
        )
    } 
    if ( CurrentFileName == 'HOB0AA000401M') {
        msLink('.btn-back','HOB/HOB0AA000300M') 
        msLink('.board-reply','HOB/HOB0AA000402M')
    } 
    if ( CurrentFileName == 'HOB0AA000402M') {
        msLink('.btn-back','HOB/HOB0AA000401M') 
    } 
    if ( CurrentFileName == 'HOB0AA000500M') {
        msLink('.btn-back','HOB/HOB0AA000300M') 
        msLink('.btn-main','HOB/HOB0AA000300M')
    } 




     
    // 정책자금지원현황 - 목록
    if ( CurrentFileName == 'MPF0BA000100M' ) {
        if ( msParam == 'main') {
            msLink('.btn-back',mainUrl)
        } else {
            msLink('.btn-back',mpfUrl1)
        }
        msLink('.policylist-wrap ul li:eq(0) a','MPF/MPF0BA000200M')
        msLink('.policylist-wrap ul li:eq(1) a','MPF/MPF0BA000300M')
    }  
    // 정책자금지원현황 - 상세  
    if ( CurrentFileName == 'MPF0BA000200M' || CurrentFileName == 'MPF0BA000300M') {
        msLink('.btn-back','MPF/MPF0BA000100M')
    }   





    // 나의예약현황  - 목록
    if ( CurrentFileName == 'MPF0CA000100-1M' || CurrentFileName == 'MPF0CA000100-2M' || CurrentFileName == 'MPF0CA000100-3M' || CurrentFileName == 'MPF0CA000100-4M' ) {
        if ( msParam == 'main') {
            msLink('.btn-back',mainUrl)
        } else if ( msParam == 'TGB0AA000100M') {
            msLink('.btn-back','TGB/TGB0AA000100M')
        } else {
            msLink('.btn-back',mpfUrl1)
        }        
        msLink('.el-tablist:eq(0)','MPF/MPF0CA000100-1M')
        msLink('.el-tablist:eq(1)','MPF/MPF0CA000100-2M')
        msLink('.el-tablist:eq(2)','MPF/MPF0CA000100-3M')
        msLink('.el-tablist:eq(3)','MPF/MPF0CA000100-4M')
        if ( CurrentFileName == 'MPF0CA000100-1M' ) {
            msLink('.myp-order-list a','MPF/MPF0CA000202M');
        }
        if ( CurrentFileName == 'MPF0CA000100-2M' ) {
            msLink('.myp-order-list a','MPF/MPF0CA000200M');
        }
        if ( CurrentFileName == 'MPF0CA000100-3M' ) {
            msLink('.myp-order-list a','MPF/MPF0CA000300M');
        }
        if ( CurrentFileName == 'MPF0CA000100-4M' ) {
            msLink('.myp-order-list a','MPF/MPF0CA000400M');
        }
    }



    // 함께부산참여현황 - 목록
    if ( CurrentFileName == 'MPF0DA000100-1M' || CurrentFileName == 'MPF0DA000100-2M') {
        msLink('.btn-back',mpfUrl1)
        msLink('.el-tablist:eq(0) a','MPF/MPF0DA000100-1M')
        msLink('.el-tablist:eq(1) a','MPF/MPF0DA000100-2M')
        msLink('.myp-order-list a','HOB/HOB0AA000300M')        
    }  



});

