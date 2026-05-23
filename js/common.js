//Safariのピンチズーム機能を無効
document.documentElement.addEventListener('touchstart', function (event) {
	if (event.touches.length >= 2) {
		event.preventDefault();
	}
}, {
	passive: false
});

var lastTouchEnd = 0;
document.documentElement.addEventListener('touchend', function (event) {
	var now = (new Date()).getTime();
	if (now - lastTouchEnd <= 350) {
		event.preventDefault();
	}
	lastTouchEnd = now;
}, false);

// アコーディオン 開閉用
$(function () {
	$(".accordion_title").on("click", function () {
		if($(this).next().css("display") == "none"){
			$('.accordion_title').removeClass("active");
			$('.accordion_content').hide(0);
			$(this).next().slideDown(200);
		}else{
			$(this).next().slideUp(200);
		}
		$(this).toggleClass("active");
		let targetOffset = $(this).offset().top;
		$('html,body').animate({
			scrollTop: targetOffset
		}, "slow");
	});
});

// arealistからアコーディオン開く
$(function () {
	var scrollPosition;
	$('.arealist span').on('click', function () {
		let num = $(this).index() + 1;
		let areaIndex = '#area' + num;
		if($(areaIndex).next().css("display") == "none"){
			(async () => {
			$('.arealist span').removeClass("active");
			$('.areaname').removeClass("active");
			$('.area_list').slideUp(200);
			$(areaIndex).next().slideDown(200);
			$(areaIndex).toggleClass("active");
			$(this).addClass("active");
				await wait(200);
				let targetOffset = $(areaIndex).offset().top;
				$('html,body').animate({
					scrollTop: targetOffset
				});
			})();
			function wait(msec) {
				return new Promise(resolve => setTimeout(resolve, msec));
			}
		}
	});
});

$(function () {
	$(".areaname").on("click", function () {
		var num = $(this).parent().index() - 1;
		let areaIndex = '.area' + num;
		if($(this).next().css("display") == "none"){
			$('.arealist span').removeClass('active');
			$('.areaname').removeClass("active");
			$('.area_list').slideUp(200);
			$(this).next().slideDown(200);
			$(areaIndex).addClass('active');
		}else{
			$(this).next().slideUp(200);
			$(areaIndex).removeClass('active');
		}
		$(this).toggleClass("active");
	});
});


//ページ内リンクでメニュー閉じる
$(function () {
	$('#menu-close').on('click', function (event) {
		$('#bt_menu').trigger('click');
	});
});

//メニューを開く際にアニメーションを止める
function getValue(check){
	$('footer li').removeClass('anime');
}

// shutto翻訳
$(function () {
	$(".change_lang dt").on("click", function () {
		if($(this).next().css("display") == "none"){
			$(this).next().addClass("open");
		}else{
			$(this).next().removeClass('open');
		}
		$(this).toggleClass("active");
	});
	$(".change_lang dd").on("click", function () {
		$(this).removeClass('open');
		$(".change_lang dt").toggleClass("active");
	});
});

//確認ボタン
function checkValue(check){
	var btn = document.getElementById('btn');
	if (check.checked) {
			btn.removeAttribute('disabled');
	} else {
			btn.setAttribute('disabled', 'disabled');
	}
}


//パスワードの表示・非表示切替
function pushHideButton() {
  var txtPass = document.getElementById("textPassword");
  var btnEye = document.getElementById("buttonEye");
  if (txtPass.type === "text") {
    txtPass.type = "password";
    btnEye.className = "visibility";
  } else {
    txtPass.type = "text";
    btnEye.className = "visibility_off";
  }
}

//フォーム入力時にfooterを消す
$(function () {
	$('.form input[type="text"],input[type="email"],input[type="number"],input[type="tel"],input[type="password"],textarea,select').focus(function () {
		$("footer").css("opacity", 0).css("pointer-events","none");
	}).blur(function () {
		$("footer").css("opacity", 1).css("pointer-events","auto");
	});
});

//文字数カウント
function ShowLength( str ) {
	var str = 200 - str.length;
	document.getElementById("inputlength").innerHTML = '残り' + str + '文字';
}

//フェードイン
function scrollEvent(key = '.scroll',active = 'scrollin',size = 50){
	$(window).scroll(function () {
		$(key).each(function () {
			var elemPos = $(this).offset().top;
			var scroll = $(window).scrollTop();
			var windowHeight = $(window).height();
			if (scroll > elemPos - windowHeight + size) {
				$(this).addClass(active);
			}
		});
	});
}

$(function () {
	scrollEvent();

	//使用例
	scrollEvent('.book-img .baloon','active');
});


//スタンプ表示ポップアップ
$(function () {
	$('.magnify img').on('click', function () {
		const src = (this).getAttribute('src');
		const alt = (this).getAttribute('alt');
		const fileName = src.split('/').pop();
		if (fileName.includes('stamp')){
			const stamp = 'img/stampL/' + fileName;
			const img = document.getElementById('magnify_stamp');
			img.src = stamp;
			const spot = document.querySelector('.spot-name');
			spot.textContent = alt;
			$('.magnify_popup').fadeIn();
		}
	})
	$('.magnify_popup .close').click(function () {
		$('.magnify_popup').fadeOut();
	})
})

//アンケート確認用ポップアップ
$(function () {
	$('.call_popup').on('click', function () {
		$('.questionnaire_popup').fadeIn();
	})
})
function popup_close(){
	$('.questionnaire_popup').fadeOut();
}

//マイページポップアップ
//$(document).ready(function () {
//	$(".popup").fadeIn();
//	$("footer").css("pointer-events","none");
//});
//$(function () {
//	$(".popup").click(function () {
//		$(".popup").fadeOut();
//		$("footer").css("pointer-events","auto");
//	});
//});

//ハッシュタグコピー用
function onClickCopy() {
	// コピー対象のタグオブジェクトを取得する.
	let pTag = document.getElementById('copyTarget');
	// コピー内容を選択する.
	let range = document.createRange();
	range.selectNodeContents(pTag);
	let selection = window.getSelection();
	selection.removeAllRanges();
	selection.addRange(range);
	// 選択したものをコピーする.
	document.execCommand('copy');
	// コピー内容の選択を解除する.
	selection.removeAllRanges();
	alert('ハッシュタグをコピーしました！投稿画面で貼り付けてね！');
}

//デバイス振り分け
(function () {
	var _UA = navigator.userAgent.toLowerCase();
if (_UA.indexOf('iphone') !== -1) {
	document.head.insertAdjacentHTML('beforeend','<style>.android{display:none;} .on_pc{display:none;}</style>');
}else if(_UA.indexOf('ipad') !== -1) {
	document.head.insertAdjacentHTML('beforeend','<style>.android{display:none;} .on_pc{display:none;} .ios_title{display:none;}</style>');
}else if(_UA.indexOf('android') !== -1) {
	document.head.insertAdjacentHTML('beforeend','<style>.ios{display:none;} .on_pc{display:none;} .notandroid{display:none;}</style>');
}else if(_UA.indexOf('macintosh') !== -1 && 'ontouchend' in document) {
	document.head.insertAdjacentHTML('beforeend','<style>.android{display:none;} .on_pc{display:none;}</style>');
}else {
	document.head.insertAdjacentHTML('beforeend','<style>.android{display:none;} .ios{display:none;} .notpc{display:none;}</style>');
}

})();
// iOSスクロール回避
let scrollY;

