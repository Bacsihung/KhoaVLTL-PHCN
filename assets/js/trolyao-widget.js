/**
 * Khung chat "Trợ lý ảo PHCN" - đồng bộ TailAdmin v2.5.1 (tự đổi Sáng/Tối).
 * Cách dùng: <script src="assets/js/trolyao-widget.js?v=3"></script>
 * Chỉ cần sửa API_URL bên dưới.
 */
(function () {
  'use strict';

  var API_URL = 'https://script.google.com/macros/s/AKfycbwa9vAbnm5e3Z_q4c0e1YXbTBpAzG8U5Ac8IHizMYtufGBx5PGjBSwphpjIvBcpM57W-A/exec';
  var TIEU_DE = 'Trợ lý ảo PHCN';
  var CHAO = 'Xin chào, bạn có thể hỏi về chỉ định, chống chỉ định và thanh toán BHYT của các kỹ thuật PHCN.';
  var LUU_Y = 'Câu hỏi được lưu để thống kê. Không nhập tên hoặc thông tin định danh người bệnh.';
  var TIMEOUT_MS = 30000;
  var COOLDOWN_MS = 2000;

  var lichSu = [];
  var dangGui = false;
  var lanGuiCuoi = 0;

  // ---------- Giao diện (dùng biến màu của theme: --pr, --card, --tx, --bd, --soft, --sh, --sh2...) ----------
  var css = document.createElement('style');
  css.textContent = [
    '#tla-nut,#tla-khung{--tla-fill:#465fff;--tla-fill-hv:#3641f5;font-family:"Outfit","Be Vietnam Pro",system-ui,-apple-system,sans-serif}',

    /* Nút tròn góc phải */
    '#tla-nut{position:fixed;right:18px;bottom:calc(18px + env(safe-area-inset-bottom,0px));z-index:100;width:56px;height:56px;border-radius:50%;border:0;',
    'background:linear-gradient(135deg,#465fff,#3641f5);color:#fff;font-size:22px;cursor:pointer;',
    'box-shadow:0 10px 24px -6px rgba(70,95,255,.45);transition:transform .18s,box-shadow .18s}',
    '#tla-nut:hover{transform:translateY(-3px) scale(1.06);box-shadow:0 14px 28px -6px rgba(70,95,255,.55)}',
    '#tla-nut:active{transform:scale(.96)}',
    '#tla-nut i{transition:transform .25s}',
    '#tla-nut.mo i{transform:rotate(90deg)}',

    /* Khung chat */
    '#tla-khung{position:fixed;right:18px;bottom:calc(86px + env(safe-area-inset-bottom,0px));z-index:100;',
    'width:min(380px,calc(100vw - 24px));height:min(580px,calc(100vh - 120px));display:flex;flex-direction:column;overflow:hidden;',
    'background:var(--card,#fff);color:var(--tx,#344054);border:1px solid var(--bd,#e4e7ec);border-radius:16px;box-shadow:var(--sh2,0 12px 24px -6px rgba(16,24,40,.14));',
    'font-size:14px;line-height:1.5;opacity:0;visibility:hidden;transform:translateY(14px) scale(.98);transform-origin:bottom right;',
    'transition:opacity .2s,transform .2s,visibility .2s}',
    '#tla-khung.mo{opacity:1;visibility:visible;transform:none}',

    /* Tiêu đề */
    '#tla-dau{display:flex;align-items:center;gap:10px;padding:12px 14px;color:#fff;background:linear-gradient(135deg,#465fff,#3641f5);flex:none}',
    '#tla-dau .tla-logo{width:34px;height:34px;border-radius:50%;background:rgba(255,255,255,.2);display:grid;place-items:center;font-size:16px;flex:none}',
    '#tla-dau .tla-tt{font-weight:700;font-size:15px;flex:1}',
    '#tla-dau button{width:32px;height:32px;border:0;border-radius:50%;background:transparent;color:#fff;cursor:pointer;transition:background .15s,transform .15s}',
    '#tla-dau button:hover{background:rgba(255,255,255,.22);transform:rotate(90deg)}',

    /* Nội dung */
    '#tla-noidung{flex:1;overflow-y:auto;padding:14px 12px 6px;background:var(--bg,#f9fafb)}',
    '.tla-hang{display:flex;align-items:flex-end;gap:8px;margin-bottom:12px;animation:tla-vao .22s ease-out}',
    '.tla-hang-nguoi{justify-content:flex-end}',
    '.tla-av{width:30px;height:30px;border-radius:50%;background:var(--soft,#ecf3ff);color:var(--pr,#465fff);display:grid;place-items:center;font-size:13px;flex:none}',
    '.tla-tin{max-width:80%;padding:9px 12px;border-radius:12px;word-wrap:break-word;overflow-wrap:anywhere;transition:transform .15s,box-shadow .15s}',
    '.tla-tin div+div{margin-top:4px}',
    '.tla-tin ul{margin:4px 0;padding-left:18px}',
    '.tla-bot{background:var(--card,#fff);color:var(--tx,#344054);border:1px solid var(--bd,#e4e7ec);border-bottom-left-radius:4px}',
    '.tla-bot:hover{transform:translateY(-1px);box-shadow:var(--sh,0 1px 3px rgba(16,24,40,.06))}',
    '.tla-nguoi{background:linear-gradient(135deg,#465fff,#3641f5);color:#fff;white-space:pre-wrap;border-bottom-right-radius:4px}',
    '.tla-nguoi:hover{transform:translateY(-1px);box-shadow:0 6px 14px -3px rgba(70,95,255,.32)}',
    '.tla-loi{background:rgba(240,68,56,.08);border:1px solid var(--no,#f04438);color:#d92d20}',
    'html[data-theme=dark] .tla-loi{background:rgba(240,68,56,.18);color:#f97066}',
    '.tla-hang-loi .tla-av{background:rgba(240,68,56,.12);color:var(--no,#f04438)}',

    /* Dấu ba chấm khi chờ trả lời */
    '.tla-cho{display:flex;gap:4px;padding:12px 14px}',
    '.tla-cho span{width:7px;height:7px;border-radius:50%;background:var(--mut,#667085);animation:tla-nhay 1.1s infinite ease-in-out}',
    '.tla-cho span:nth-child(2){animation-delay:.15s}.tla-cho span:nth-child(3){animation-delay:.3s}',

    /* Lưu ý + ô nhập */
    '#tla-luuy{font-size:11.5px;color:var(--mut,#667085);padding:6px 14px;background:var(--card,#fff);border-top:1px solid var(--bd,#e4e7ec);flex:none}',
    '#tla-nhap{display:flex;gap:8px;align-items:center;padding:8px 12px 12px;background:var(--card,#fff);flex:none}',
    '#tla-nhap textarea{flex:1;resize:none;height:40px;padding:9px 14px;border:1px solid var(--bd,#e4e7ec);border-radius:20px;',
    'background:var(--bg,#f9fafb);color:var(--hd,#101828);font:inherit;line-height:20px;transition:border-color .15s,box-shadow .15s}',
    '#tla-nhap textarea::placeholder{color:var(--mut,#667085)}',
    '#tla-nhap textarea:focus{outline:0;border-color:var(--pr,#465fff);box-shadow:0 0 0 4px rgba(70,95,255,.14)}',
    '#tla-gui{width:40px;height:40px;border:0;border-radius:50%;background:var(--tla-fill);color:#fff;cursor:pointer;flex:none;',
    'transition:transform .15s,box-shadow .15s,background .15s}',
    '#tla-gui:hover:not(:disabled){background:var(--tla-fill-hv);transform:translateY(-1px) scale(1.06);box-shadow:0 6px 14px -3px rgba(70,95,255,.4)}',
    '#tla-gui:disabled{opacity:.5;cursor:default}',
    '#tla-nut:focus-visible,#tla-khung button:focus-visible{outline:0;box-shadow:0 0 0 4px rgba(70,95,255,.2)}',

    '@keyframes tla-vao{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}',
    '@keyframes tla-nhay{0%,80%,100%{transform:translateY(0);opacity:.4}40%{transform:translateY(-5px);opacity:1}}',
    '@media(max-width:991px){#tla-nhap textarea{font-size:16px!important}}',
    '@media(hover:none){#tla-nut:hover,.tla-tin:hover,#tla-gui:hover:not(:disabled){transform:none;box-shadow:none}}',
    '@media(prefers-reduced-motion:reduce){#tla-nut,#tla-khung,.tla-hang,.tla-tin,.tla-cho span{animation:none!important;transition:none!important}}',
    '@media print{#tla-nut,#tla-khung{display:none!important}}'
  ].join('');
  document.head.appendChild(css);

  var nut = document.createElement('button');
  nut.id = 'tla-nut';
  nut.type = 'button';
  nut.setAttribute('aria-label', 'Mở ' + TIEU_DE);
  nut.title = TIEU_DE;
  nut.innerHTML = '<i class="fas fa-comment-medical" aria-hidden="true"></i>';

  var khung = document.createElement('div');
  khung.id = 'tla-khung';
  khung.setAttribute('role', 'dialog');
  khung.setAttribute('aria-label', TIEU_DE);
  khung.innerHTML =
    '<div id="tla-dau"><span class="tla-logo"><i class="fas fa-robot" aria-hidden="true"></i></span>' +
    '<span class="tla-tt"></span>' +
    '<button type="button" aria-label="Đóng"><i class="fas fa-times" aria-hidden="true"></i></button></div>' +
    '<div id="tla-noidung" aria-live="polite"></div>' +
    '<div id="tla-luuy"></div>' +
    '<div id="tla-nhap"><textarea maxlength="600" placeholder="Nhập câu hỏi..." aria-label="Nhập câu hỏi"></textarea>' +
    '<button id="tla-gui" type="button" aria-label="Gửi"><i class="fas fa-paper-plane" aria-hidden="true"></i></button></div>';

  document.body.appendChild(nut);
  document.body.appendChild(khung);

  khung.querySelector('.tla-tt').textContent = TIEU_DE;
  khung.querySelector('#tla-luuy').textContent = LUU_Y;

  var vung = khung.querySelector('#tla-noidung');
  var o = khung.querySelector('textarea');
  var nutGui = khung.querySelector('#tla-gui');
  var laDesktop = function () { return window.innerWidth > 991; };

  themTin(CHAO, 'bot');

  function moDong(mo) {
    khung.classList.toggle('mo', mo);
    nut.classList.toggle('mo', mo);
    nut.firstChild.className = mo ? 'fas fa-times' : 'fas fa-comment-medical';
    if (mo && laDesktop()) setTimeout(function () { o.focus(); }, 220);
    if (!mo && document.activeElement === o) o.blur();
  }
  nut.addEventListener('click', function () { moDong(!khung.classList.contains('mo')); });
  khung.querySelector('#tla-dau button').addEventListener('click', function () { moDong(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && khung.classList.contains('mo')) moDong(false);
  });
  nutGui.addEventListener('click', gui);
  o.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); gui(); }
  });

  // ---------- Hiển thị ----------
  function thoat(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  // Hiển thị tối thiểu: **đậm**, gạch đầu dòng, xuống dòng. Đã thoát HTML trước nên an toàn.
  function dinhDang(text) {
    var dong = thoat(text).split('\n'), html = '', trongDS = false;
    dong.forEach(function (d) {
      var m = d.match(/^\s*[-*•]\s+(.*)$/);
      d = (m ? m[1] : d).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
      if (m) {
        if (!trongDS) { html += '<ul>'; trongDS = true; }
        html += '<li>' + d + '</li>';
      } else {
        if (trongDS) { html += '</ul>'; trongDS = false; }
        html += d.trim() ? '<div>' + d + '</div>' : '';
      }
    });
    if (trongDS) html += '</ul>';
    return html;
  }

  function taoHang(loai, noiDungEl) {
    var h = document.createElement('div');
    h.className = 'tla-hang tla-hang-' + loai;
    if (loai !== 'nguoi') {
      var av = document.createElement('span');
      av.className = 'tla-av';
      av.innerHTML = '<i class="fas ' + (loai === 'loi' ? 'fa-exclamation-triangle' : 'fa-robot') + '" aria-hidden="true"></i>';
      h.appendChild(av);
    }
    h.appendChild(noiDungEl);
    vung.appendChild(h);
    vung.scrollTop = vung.scrollHeight;
    return h;
  }

  function themTin(text, loai) {
    var d = document.createElement('div');
    d.className = 'tla-tin tla-' + loai;
    if (loai === 'nguoi') d.textContent = text; else d.innerHTML = dinhDang(text);
    return taoHang(loai, d);
  }

  function themCho() {
    var d = document.createElement('div');
    d.className = 'tla-tin tla-bot tla-cho';
    d.setAttribute('aria-label', 'Đang trả lời');
    d.innerHTML = '<span></span><span></span><span></span>';
    return taoHang('bot', d);
  }

  function xoaCho(cho) {
    if (cho && cho.parentNode) cho.parentNode.removeChild(cho);
  }

  // ---------- Gửi câu hỏi ----------
  function gui() {
    var cau = o.value.trim();
    if (!cau || dangGui) return;
    if (Date.now() - lanGuiCuoi < COOLDOWN_MS) {
      themTin('Vui lòng đợi giây lát trước khi gửi câu tiếp theo.', 'loi');
      return;
    }
    if (API_URL.indexOf('http') !== 0) {
      themTin('Chưa cấu hình địa chỉ máy chủ (API_URL).', 'loi');
      return;
    }
    dangGui = true;
    lanGuiCuoi = Date.now();
    nutGui.disabled = true;
    o.value = '';
    if (!laDesktop()) o.blur();
    themTin(cau, 'nguoi');
    var cho = themCho();

    var ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var hen = ctl ? setTimeout(function () { ctl.abort(); }, TIMEOUT_MS) : null;

    fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ question: cau, history: lichSu }),
      signal: ctl ? ctl.signal : undefined
    })
      .then(function (r) {
        return r.text().then(function (t) {
          try { return JSON.parse(t); } catch (e) { throw new Error('BAD_JSON'); }
        });
      })
      .then(function (kq) {
        xoaCho(cho);
        if (kq && kq.ok && typeof kq.answer === 'string') {
          themTin(kq.answer, 'bot');
          lichSu.push({ role: 'user', text: cau }, { role: 'model', text: kq.answer });
          if (lichSu.length > 6) lichSu = lichSu.slice(-6);
        } else {
          themTin((kq && kq.error) || 'Có lỗi xảy ra. Vui lòng thử lại.', 'loi');
        }
      })
      .catch(function (err) {
        xoaCho(cho);
        if (err && err.name === 'AbortError') {
          themTin('Máy chủ phản hồi quá lâu (hơn 30 giây). Vui lòng thử lại.', 'loi');
        } else {
          themTin('Không kết nối được máy chủ. Vui lòng thử lại.', 'loi');
        }
      })
      .then(function () {
        if (hen) clearTimeout(hen);
        dangGui = false;
        nutGui.disabled = false;
        if (laDesktop()) o.focus();
      });
  }
})();
