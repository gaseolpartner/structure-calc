/* 가설파트너 간편 구조계산 → 정식 구조검토 연결 (덧붙이기만 — 계산 코드는 건드리지 않는다)
 * - 결과표 아래에 "이 조건 그대로 정식 구조검토 받기" 상자를 붙인다
 * - 화면의 입력값(라벨: 값)과 결과(OK/NG)를 모아 의뢰서로 넘긴다 (#m= 뒤에 글로 붙임)
 * - 페이지의 [구조기술사 의뢰] 버튼(openRequestForm)도 같은 흐름으로 바꾼다
 * 사용: <script src="gp-review-cta.js"></script><script>GPReviewCTA.init({type:'비계',title:'시스템 비계 간편 구조계산'})</script>
 * gp-share.js 뒤에 넣을 것 (결과 요약에 GPShare._build 를 씀)
 */
(function () {
  'use strict';
  var FORM = 'https://gaseolpartner.github.io/calculators/structural-review-request.html';
  var KAKAO = 'https://pf.kakao.com/_xovuVG/chat';
  var cfg = {};

  function txt(e) { return e ? (e.innerText || e.textContent || '').replace(/\s+/g, ' ').trim() : ''; }
  function vis(e) { return !!(e && e.offsetParent !== null); }
  function ga(name, p) { try { if (typeof window.gtag === 'function') window.gtag('event', name, p); } catch (e) {} }

  function inputs() {
    var out = [], seen = {};
    document.querySelectorAll('.control-group').forEach(function (g) {
      if (!vis(g)) return;
      var lab = g.querySelector('.control-label, label');
      var el = g.querySelector('input:not([type=hidden]):not([type=checkbox]):not([type=radio]), select');
      if (!lab || !el || !vis(el)) return;
      var l = lab.cloneNode(true);
      l.querySelectorAll('.thickness-value').forEach(function (x) { x.remove(); });
      var name = txt(l).replace(/[:：]\s*$/, '');
      var val = el.tagName === 'SELECT' ? txt(el.selectedOptions[0]) : el.value;
      if (!name || val === '' || seen[name]) return;
      seen[name] = 1;
      out.push('- ' + name + ': ' + val);
    });
    return out.slice(0, 30);
  }

  function summary() {
    var res = '';
    try { if (window.GPShare) res = window.GPShare._build({ title: cfg.title, mode: 'struct' }); } catch (e) {}
    var inp = inputs();
    return ('[' + cfg.title + ' 입력값]\n' + (inp.length ? inp.join('\n') : '(입력값 없음)') +
      (res ? '\n\n' + res : '')).slice(0, 2500);
  }

  function ngCount() {
    var n = 0;
    document.querySelectorAll('.result-table tbody tr').forEach(function (tr) {
      if (vis(tr) && /NG/.test(txt(tr.lastElementChild))) n++;
    });
    return n;
  }

  function heightVal() {
    var el = document.getElementById(cfg.heightId || 'install-height');
    return el && el.value ? el.value : '';
  }

  function go(where) {
    var url = FORM + '?from=calc&type=' + encodeURIComponent(cfg.type) +
      (heightVal() ? '&h=' + encodeURIComponent(heightVal()) : '') +
      '#m=' + encodeURIComponent(summary());
    ga('review_click', { where: where || 'struct_calc', item: cfg.type, ng: ngCount() });
    window.open(url, '_blank', 'noopener');
  }

  function toast(msg) {
    var t = document.createElement('div');
    t.textContent = msg;
    t.style.cssText = 'position:fixed;left:50%;bottom:28px;transform:translateX(-50%);background:#1B1B1B;color:#fff;padding:12px 18px;border-radius:10px;font:600 14px Pretendard,"Malgun Gothic",sans-serif;z-index:99999;box-shadow:0 6px 20px rgba(0,0,0,.25);max-width:90vw;text-align:center';
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 3200);
  }

  function kakao() {
    var text = summary() + '\n\n정식 구조검토 견적 문의드립니다.';
    ga('kakao_click', { where: 'struct_calc', item: cfg.type });
    var done = function () { toast('입력값·결과를 복사했어요. 카톡 창에 붙여넣기만 하세요.'); };
    try {
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, function () {});
    } catch (e) {}
    window.open(KAKAO, '_blank', 'noopener');
  }

  function refresh(box) {
    var n = ngCount(), h = box.querySelector('.gprc-h');
    if (!h) return;
    h.textContent = n ? '⚠ NG ' + n + '건 — 구조기술사가 해결 방법까지 검토해 드려요'
                      : '현장 제출용 구조검토서가 필요하면, 이 조건 그대로 의뢰하세요';
    box.classList.toggle('gprc-ng', !!n);
  }

  function add() {
    if (document.querySelector('.gprc')) return;
    var ref = document.querySelector('.result-table');
    if (!ref) return;
    var css = document.createElement('style');
    css.textContent =
      '.gprc{margin:14px 0 6px;padding:16px 18px;border:2px solid #F2B705;border-radius:12px;background:#FFFBEA;font-family:Pretendard,"Malgun Gothic",sans-serif;color:#1B1B1B}' +
      '.gprc.gprc-ng{border-color:#D9363E;background:#FFF4F4}' +
      '.gprc-h{font-weight:800;font-size:16px;margin:0 0 4px;line-height:1.4}' +
      '.gprc-s{font-size:13px;color:#555;margin:0 0 12px;line-height:1.5}' +
      '.gprc-b{display:flex;gap:8px;flex-wrap:wrap}' +
      '.gprc-b button{flex:1 1 200px;border:0;border-radius:8px;padding:12px 14px;font:700 15px Pretendard,"Malgun Gothic",sans-serif;cursor:pointer}' +
      '.gprc-go{background:#1B1B1B;color:#fff}.gprc-ka{background:#FEE500;color:#191919}' +
      '@media print{.gprc{display:none!important}}';
    document.head.appendChild(css);
    var box = document.createElement('div');
    box.className = 'gprc no-print';
    box.innerHTML = '<p class="gprc-h"></p>' +
      '<p class="gprc-s">HJ구조기술사사무소 구조기술사가 직접 검토 · 평균 2~3일 · 지금 넣은 값과 결과가 의뢰서에 그대로 들어가요.</p>' +
      '<div class="gprc-b"><button type="button" class="gprc-go">📋 이 조건 그대로 정식 구조검토 의뢰</button>' +
      '<button type="button" class="gprc-ka">💬 카톡으로 견적만 묻기</button></div>';
    box.querySelector('.gprc-go').addEventListener('click', function () { go('struct_calc'); });
    box.querySelector('.gprc-ka').addEventListener('click', kakao);
    // 공유 버튼(gp-share)이 표 바로 뒤에 있으면 그 뒤에
    var after = ref.nextElementSibling && ref.nextElementSibling.querySelector && ref.nextElementSibling.querySelector('.gp-share-btn') ? ref.nextElementSibling : ref;
    after.parentNode.insertBefore(box, after.nextSibling);
    refresh(box);
    var mo = new MutationObserver(function () { refresh(box); });
    mo.observe(ref, { subtree: true, childList: true, characterData: true });
    // 기존 [구조기술사 의뢰] 버튼 → 같은 흐름 (예전 .txt 내려받기 창 대신)
    window.openRequestForm = function () { go('toolbar'); };
  }

  window.GPReviewCTA = {
    init: function (c) {
      cfg = c || {};
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', add);
      else add();
    },
    go: go,
    _summary: summary
  };
})();
