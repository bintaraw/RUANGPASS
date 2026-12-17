/* =====================================================================
   RUANGPAS - Mesin & Widget Chat AI
   Folder khusus: chat-ai/chat-ai.js
   Bergantung pada: chat-ai/chat-ai-data.js
   ===================================================================== */

(function () {
  const STORAGE_KEY = 'ruangpas_ai_chat_history';
  let isOpen = false;
  let chatHistory = [];

  function loadHistory() {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (raw) {
        chatHistory = JSON.parse(raw);
      }
    } catch (e) {
      chatHistory = [];
    }
    if (!Array.isArray(chatHistory) || chatHistory.length === 0) {
      chatHistory = [
        {
          sender: 'bot',
          text: RUANGPAS_AI_CONFIG.welcomeMessage,
          actions: []
        }
      ];
    }
  }

  function saveHistory() {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(chatHistory.slice(-30)));
    } catch (e) {
      // Abaikan jika storage penuh
    }
  }

  function formatRichText(text) {
    const escaped = text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
    return escaped
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n/g, '<br />');
  }

  function findLocalResponse(query) {
    const normalized = query
      .toLowerCase()
      .replace(/[^\w\s-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    if (!normalized) {
      return {
        text: 'Silakan ketik pertanyaan Anda seputar layanan RuangPas atau pengurusan KKPR.',
        actions: []
      };
    }

    let bestItem = null;
    let bestScore = 0;

    for (const item of RUANGPAS_AI_KNOWLEDGE) {
      let score = 0;
      for (const kw of item.keywords) {
        if (normalized.includes(kw)) {
          // Bobot lebih tinggi untuk frasa multi-kata
          score += kw.includes(' ') ? 3 : 1.5;
        } else {
          // Pencocokan parsial per kata
          const parts = kw.split(' ');
          for (const p of parts) {
            if (p.length >= 4 && normalized.includes(p)) {
              score += 0.6;
            }
          }
        }
      }
      if (score > bestScore) {
        bestScore = score;
        bestItem = item;
      }
    }

    if (bestItem && bestScore >= 1.2) {
      return {
        text: bestItem.answer,
        actions: bestItem.actions || []
      };
    }

    return {
      text:
        'Terima kasih atas pertanyaannya. Untuk kasus spesifik seperti itu, konsultan planologi kami dapat membantu mengecek langsung kondisi lahan dan aturan RDTR/RTRW-nya.\n\nAnda bisa langsung cek titik lahan secara mandiri atau hubungi tim kami via WhatsApp.',
      actions: [
        { label: 'Cek Lokasi Lahan', href: 'cek-lokasi.html' },
        {
          label: 'Konsultasi WhatsApp',
          href: `https://wa.me/${RUANGPAS_AI_CONFIG.whatsappNumber}?text=${encodeURIComponent(
            'Halo RuangPas, saya ingin bertanya: ' + query
          )}`,
          external: true
        }
      ]
    };
  }

  async function generateReply(userText) {
    const endpoint = (RUANGPAS_AI_CONFIG.apiEndpoint || '').trim();
    if (endpoint) {
      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: userText,
            history: chatHistory.slice(-8)
          })
        });
        if (res.ok) {
          const data = await res.json();
          if (data && data.reply) {
            return {
              text: data.reply,
              actions: Array.isArray(data.actions) ? data.actions : []
            };
          }
        }
      } catch (err) {
        // Fallback ke basis pengetahuan lokal jika API gagal
      }
    }
    return findLocalResponse(userText);
  }

  function renderMessages() {
    const listEl = document.getElementById('rpChatMessages');
    if (!listEl) return;
    listEl.innerHTML = '';

    chatHistory.forEach((msg) => {
      const row = document.createElement('div');
      row.className = `rp-msg-row ${msg.sender === 'user' ? 'rp-user' : 'rp-bot'}`;

      const bubble = document.createElement('div');
      bubble.className = 'rp-msg-bubble';
      bubble.innerHTML = formatRichText(msg.text);
      row.appendChild(bubble);

      if (msg.sender === 'bot' && Array.isArray(msg.actions) && msg.actions.length > 0) {
        const actionsWrap = document.createElement('div');
        actionsWrap.className = 'rp-msg-actions';
        msg.actions.forEach((act) => {
          const link = document.createElement('a');
          link.className = 'rp-msg-action-link';
          link.href = act.href;
          link.textContent = act.label;
          if (act.external) {
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
          }
          actionsWrap.appendChild(link);
        });
        row.appendChild(actionsWrap);
      }

      listEl.appendChild(row);
    });

    listEl.scrollTop = listEl.scrollHeight;
  }

  function showTypingIndicator() {
    const listEl = document.getElementById('rpChatMessages');
    if (!listEl) return;
    const row = document.createElement('div');
    row.id = 'rpTypingRow';
    row.className = 'rp-msg-row rp-bot';
    row.innerHTML = '<div class="rp-msg-bubble rp-typing"><span></span><span></span><span></span></div>';
    listEl.appendChild(row);
    listEl.scrollTop = listEl.scrollHeight;
  }

  function removeTypingIndicator() {
    const el = document.getElementById('rpTypingRow');
    if (el) el.remove();
  }

  async function handleSendMessage(text) {
    const trimmed = (text || '').trim();
    if (!trimmed) return;

    chatHistory.push({ sender: 'user', text: trimmed });
    saveHistory();
    renderMessages();

    showTypingIndicator();
    await new Promise((r) => setTimeout(r, 420));
    const reply = await generateReply(trimmed);
    removeTypingIndicator();

    chatHistory.push({
      sender: 'bot',
      text: reply.text,
      actions: reply.actions || []
    });
    saveHistory();
    renderMessages();
  }

  function toggleChatWindow(forceState) {
    const win = document.getElementById('rpChatWindow');
    if (!win) return;
    isOpen = typeof forceState === 'boolean' ? forceState : !isOpen;
    win.classList.toggle('rp-hidden', !isOpen);
    if (isOpen) {
      const input = document.getElementById('rpChatInput');
      if (input) setTimeout(() => input.focus(), 180);
    }
  }

  function resetChat() {
    chatHistory = [
      {
        sender: 'bot',
        text: RUANGPAS_AI_CONFIG.welcomeMessage,
        actions: []
      }
    ];
    saveHistory();
    renderMessages();
  }

  function mountWidget() {
    if (document.getElementById('rpChatLauncher')) return;
    loadHistory();

    // Tombol pemicu mengambang
    const launcher = document.createElement('button');
    launcher.id = 'rpChatLauncher';
    launcher.type = 'button';
    launcher.className = 'rp-chat-launcher';
    launcher.setAttribute('aria-label', 'Buka Chat AI RuangPas');
    launcher.innerHTML = `
      <img src="${RUANGPAS_AI_CONFIG.mascotAvatar}" alt="${RUANGPAS_AI_CONFIG.botName}" class="rp-chat-launcher-avatar" />
      <span class="rp-chat-launcher-dot"></span>
      <div class="text-left leading-tight pr-1">
        <div style="font-size:12.5px;font-weight:700;">Tanya RuangPas AI</div>
        <div style="font-size:10px;opacity:0.8;">Info Layanan &amp; KKPR</div>
      </div>
    `;
    launcher.addEventListener('click', () => toggleChatWindow());

    // Jendela chat
    const win = document.createElement('section');
    win.id = 'rpChatWindow';
    win.className = 'rp-chat-window rp-hidden';
    win.setAttribute('aria-label', 'Jendela Chat AI RuangPas');

    const quickHtml = RUANGPAS_AI_CONFIG.quickPrompts
      .map((q) => `<button type="button" class="rp-quick-chip" data-prompt="${q.replace(/"/g, '&quot;')}">${q}</button>`)
      .join('');

    win.innerHTML = `
      <div class="rp-chat-header">
        <div style="display:flex;align-items:center;gap:0.65rem;">
          <img src="${RUANGPAS_AI_CONFIG.mascotAvatar}" alt="${RUANGPAS_AI_CONFIG.botName}" class="rp-chat-header-avatar" />
          <div>
            <div style="font-size:13.5px;font-weight:700;line-height:1.2;">${RUANGPAS_AI_CONFIG.botName}</div>
            <div style="font-size:11px;color:#b9d3a8;margin-top:2px;">● Online &bull; ${RUANGPAS_AI_CONFIG.botSubtitle}</div>
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:0.35rem;">
          <button type="button" id="rpChatReset" class="rp-chat-icon-btn" title="Mulai ulang percakapan" aria-label="Reset Chat">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
          </button>
          <button type="button" id="rpChatClose" class="rp-chat-icon-btn" title="Tutup chat" aria-label="Tutup Chat">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>
          </button>
        </div>
      </div>

      <div id="rpChatMessages" class="rp-chat-messages"></div>

      <div class="rp-quick-prompts">${quickHtml}</div>

      <form id="rpChatForm" class="rp-chat-form">
        <input id="rpChatInput" type="text" class="rp-chat-input" placeholder="Tulis pertanyaan seputar KKPR..." autocomplete="off" />
        <button type="submit" class="rp-chat-send" aria-label="Kirim pesan">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2L11 13"/><path d="M22 2L15 22l-4-9-9-4 20-7z"/></svg>
        </button>
      </form>
    `;

    document.body.appendChild(launcher);
    document.body.appendChild(win);

    renderMessages();

    document.getElementById('rpChatClose').addEventListener('click', () => toggleChatWindow(false));
    document.getElementById('rpChatReset').addEventListener('click', resetChat);

    win.querySelectorAll('.rp-quick-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        handleSendMessage(chip.getAttribute('data-prompt'));
      });
    });

    document.getElementById('rpChatForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('rpChatInput');
      const val = input.value;
      input.value = '';
      handleSendMessage(val);
    });
  }

  document.addEventListener('DOMContentLoaded', mountWidget);
})();
