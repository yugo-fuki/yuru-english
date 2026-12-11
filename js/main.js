/* ==========================================================
   Yuru English 紹介ページ スクリプト（jQuery）
   0) スマホ用メニュー  1) スクロールで表示  2) スムーススクロール
   3) FAQのアコーディオン  4) フォーム（送信しない）
   ========================================================== */
(function ($) {
  'use strict';

  // jQueryが読み込めなかったときは何もしない（ページは静的なまま読める）
  if (!$) { return; }

  $(function () {

    // 「動きを減らす」設定をしている人かどうか
    var reduceMotion = window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // JSが動いている印。CSSはこの印があるときだけ、隠す・動かすなどの演出をする
    $('html').addClass('js-ready');

    /* ---------- 0) スマホ用メニュー（右からスライド） ---------- */
    var $body = $('body');
    var $toggle = $('.menu-toggle');
    var $nav = $('#site-nav');
    var $overlay = $('.nav-overlay');
    var $close = $('.nav-close');
    var isMobile = window.matchMedia('(max-width: 767px)');

    // メニューを開く
    function openMenu() {
      $nav.addClass('is-open');
      $overlay.addClass('is-open');
      $body.addClass('is-menu-open');          // 後ろのスクロールを止める
      $toggle.attr('aria-expanded', 'true');
      $close.trigger('focus');                 // 閉じるボタンにフォーカスを移す
    }

    // メニューを閉じる（restoreFocus が true のときは、開くボタンにフォーカスを戻す）
    function closeMenu(restoreFocus) {
      if (!$nav.hasClass('is-open')) { return; }
      $nav.removeClass('is-open');
      $overlay.removeClass('is-open');
      $body.removeClass('is-menu-open');
      $toggle.attr('aria-expanded', 'false');
      if (restoreFocus) { $toggle.trigger('focus'); }
    }

    $toggle.on('click', openMenu);
    $close.on('click', function () { closeMenu(true); });
    $overlay.on('click', function () { closeMenu(true); });

    // メニュー内のリンクを押したら閉じる（※スムーススクロールより先に実行したいので、この位置）
    $nav.find('a').on('click', function () { closeMenu(false); });

    $(document).on('keydown', function (e) {
      if (!$nav.hasClass('is-open')) { return; }

      // Escキーで閉じる
      if (e.key === 'Escape') { closeMenu(true); return; }

      // Tabキーで、メニューの外にフォーカスが出ないようにする
      if (e.key === 'Tab') {
        var $items = $nav.find('a, button');
        var first = $items.get(0);
        var last = $items.get($items.length - 1);
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });

    // 画面を広げてPC幅になったら、開いたままにならないよう閉じる
    $(window).on('resize', function () {
      if (!isMobile.matches) { closeMenu(false); }
    });

    /* ---------- 1) スクロールでふわっと表示 ---------- */
    var $reveals = $('.reveal');

    if (reduceMotion || !('IntersectionObserver' in window)) {
      // 動きを減らす設定、または古いブラウザ：最初からすべて表示
      $reveals.addClass('is-visible');
    } else {
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            $(entry.target).addClass('is-visible'); // 画面に入ったら表示
            observer.unobserve(entry.target);       // 一度表示したら監視をやめる
          }
        });
      }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

      $reveals.each(function () { observer.observe(this); });
    }

    /* ---------- 2) ページ内リンクのスムーススクロール ---------- */
    $('a[href^="#"]').on('click', function (e) {
      var hash = this.hash;
      if (!hash || hash === '#') { return; }

      var $target = $(hash);
      if (!$target.length) { return; }

      e.preventDefault();
      var top = $target.offset().top;

      // 移動が終わったら、移動先にフォーカスを渡す（キーボード・読み上げ対応）
      var finish = function () {
        $target.attr('tabindex', '-1');
        $target[0].focus({ preventScroll: true });
        if (window.history && history.pushState) {
          history.pushState(null, '', hash);
        }
      };

      if (reduceMotion) {
        $(window).scrollTop(top);  // 動きなしで、すぐ移動
        finish();
      } else {
        $('html, body').stop().animate({ scrollTop: top }, 600, finish);
      }
    });

    /* ---------- 3) よくある質問（アコーディオン） ---------- */
    // 最初は答えを閉じておく（JSが使えない場合は開いたまま読める）
    $('.faq-a').hide();

    $('.faq-q').on('click', function () {
      var $button = $(this);
      var $panel = $('#' + $button.attr('aria-controls'));
      var isOpen = $button.attr('aria-expanded') === 'true';

      $button.attr('aria-expanded', isOpen ? 'false' : 'true'); // 開閉の状態を読み上げに伝える

      if (reduceMotion) {
        // 動きなし：すぐ開閉
        if (isOpen) { $panel.hide(); } else { $panel.show(); }
      } else {
        // 動きあり：ゆっくり開閉
        if (isOpen) { $panel.stop(true, true).slideUp(250); }
        else { $panel.stop(true, true).slideDown(250); }
      }
    });

    /* ---------- 4) 入会フォーム（見た目だけ・送信しない） ---------- */
    $('#join-form').on('submit', function (e) {
      e.preventDefault(); // 実際には送信しない
      $('#form-message')
        .addClass('is-shown')
        .text('サンプルのため送信されません。入力した内容はどこにも送られません。');
    });

  });
})(window.jQuery);
