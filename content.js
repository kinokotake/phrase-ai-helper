(() => {
  const host = document.createElement("div");
  host.style.cssText = "all:initial;position:fixed;left:0;top:0;z-index:2147483647;";
  const root = host.attachShadow({ mode: "open" });
  root.innerHTML = `
    <style>
      * { box-sizing: border-box; font: 13px/1.5 "Segoe UI", "Microsoft YaHei", "Yu Gothic UI", sans-serif; }
      button { cursor: pointer; border: 0; }
      button:focus-visible, select:focus-visible, input:focus-visible, textarea:focus-visible {
        outline: 2px solid #1a73e8; outline-offset: 1px; }
      button:disabled { cursor: wait; opacity: .55; }
      #bar { position: fixed; display: none; gap: 2px; padding: 3px; border-radius: 8px;
        background: #1f2937; box-shadow: 0 2px 10px rgba(0,0,0,.3); }
      #bar button { padding: 4px 10px; border-radius: 6px; background: transparent; color: #fff; white-space: nowrap; }
      #bar button:hover { background: #374151; }
      #panel { position: fixed; display: none; right: 12px; bottom: 12px; width: 460px; max-width: calc(100vw - 24px);
        max-height: 85vh; overflow: auto; padding: 12px; border-radius: 10px; background: #fff; color: #111827;
        box-shadow: 0 4px 20px rgba(0,0,0,.3); }
      header { position: sticky; top: -12px; z-index: 1; display: flex; align-items: center; gap: 8px;
        margin: -12px -12px 8px; padding: 12px 12px 6px; background: #fff; }
      h2 { flex: 1; margin: 0; font-size: 14px; font-weight: 600; cursor: pointer; }
      #panel.collapsed { overflow: hidden; }
      #panel.collapsed > :not(header) { display: none !important; }
      #panel.collapsed header { margin-bottom: -12px; padding-bottom: 12px; }
      header button { padding: 2px 8px; border-radius: 6px; background: #e5e7eb; color: #111827; }
      select, input, textarea { border: 1px solid #9ca3af; border-radius: 6px; padding: 4px 6px; background: #fff; color: #111827; }
      input, textarea { width: 100%; margin-bottom: 8px; }
      textarea { height: 110px; resize: vertical; }
      #selected { margin-bottom: 8px; padding: 4px 8px; border-radius: 6px; background: #eef2ff; word-break: break-word; }
      #launcher { position: fixed; right: 12px; bottom: 12px; padding: 4px 10px; border-radius: 12px;
        background: #1f2937; color: #fff; font-size: 12px; opacity: .8; }
      #launcher:hover { opacity: 1; }
      #context { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; color: #4b5563; font-size: 12px; }
      #rescan { padding: 0 6px; border-radius: 6px; background: #e5e7eb; color: #111827; font-size: 12px; }
      .group + .group { margin-top: 8px; }
      h3 { margin: 0 0 3px; font-size: 12px; font-weight: 600; color: #4b5563; }
      .chips { display: flex; flex-wrap: wrap; gap: 4px; }
      #prompts button { padding: 3px 9px; border-radius: 12px; background: #e5e7eb; color: #111827; }
      #prompts button:hover { background: #d1d5db; }
      #extraBox { display: none; margin-bottom: 8px; }
      #extraRow { display: flex; gap: 6px; }
      #extraRow input { flex: 1; margin: 0; }
      #extraRun { padding: 3px 10px; border-radius: 6px; background: #1f2937; color: #fff; }
      #toneHistory { margin-top: 6px; }
      #toneHistory:empty { display: none; }
      .tone { display: inline-flex; align-items: center; border-radius: 12px; background: #fef3c7; }
      .tone button { padding: 2px 4px 2px 9px; background: none; color: #111827; }
      .tone button.del { padding: 2px 7px 2px 2px; color: #6b7280; }
      .tone button.del:hover { color: #b91c1c; }
      #log { display: none; flex-direction: column; gap: 8px; max-height: 38vh; overflow: auto; margin-top: 10px;
        padding-top: 10px; border-top: 1px solid #e5e7eb; }
      .msg .body { white-space: pre-wrap; word-break: break-word; }
      .msg.user { align-self: flex-end; max-width: 85%; padding: 4px 9px; border-radius: 8px; background: #eef2ff; }
      .msg.status { color: #4b5563; }
      .msg.error { color: #b91c1c; }
      .fix { margin: 4px 0; padding: 5px 8px; border-radius: 6px; background: #ecfdf5; }
      .fix .text { white-space: pre-wrap; word-break: break-word; }
      .fix mark { background: #fde68a; color: inherit; border-radius: 2px; padding: 0 1px; }
      .fix del { color: #b91c1c; opacity: .7; font-size: .9em; }
      .fix button { margin-top: 3px; padding: 1px 8px; border-radius: 6px; background: #047857; color: #fff; font-size: 12px; }
      .fix .note { margin-left: 6px; color: #4b5563; font-size: 12px; }
      .msg .copy { margin-top: 4px; padding: 1px 8px; border-radius: 6px; background: #e5e7eb; color: #111827; font-size: 12px; }
      #update { display: none; margin-bottom: 8px; padding: 5px 8px; border-radius: 6px; background: #fef3c7; color: #78350f; font-size: 12px; }
      #update a { color: #1d4ed8; }
      #chat { display: flex; align-items: flex-end; gap: 6px; margin-top: 10px; }
      #chat textarea { flex: 1; height: 54px; margin: 0; }
      #chat div { display: flex; flex-direction: column; gap: 4px; }
      #chat button { padding: 2px 10px; border-radius: 6px; }
      #send { background: #1f2937; color: #fff; }
      #clearChat { background: #e5e7eb; color: #111827; }
    </style>
    <div id="bar"></div>
    <button id="launcher">新章事前準備</button>
    <div id="panel">
      <header>
        <h2 id="title"></h2>
        <select id="model" aria-label="模型"></select>
        <button id="settings">设置</button>
        <button id="collapse" aria-expanded="true">收起</button>
        <button id="close">关闭</button>
      </header>
      <div id="update">有新版本 <span id="updateVersion"></span>：<a href="https://github.com/kinokotake/phrase-ai-helper/raw/main/dist/phrase-ai-helper.zip" target="_blank" rel="noopener">下载压缩包</a>，解压覆盖原来的文件夹，再到 chrome://extensions 点插件的刷新图标。</div>
      <div id="selected"></div>
      <div id="context"><span id="contextText"></span><button id="rescan">重新读取</button></div>
      <textarea id="chapter" placeholder="留空则使用当前 job 全文。一章分在多个 job 时，把全文粘贴到这里。"></textarea>
      <div id="extraBox">
        <div id="extraRow"><input id="extra" /><button id="extraRun">执行</button></div>
        <div id="toneHistory" class="chips"></div>
      </div>
      <div id="prompts"></div>
      <div id="log" aria-live="polite"></div>
      <div id="chat">
        <textarea id="chatInput" placeholder="继续追问，或直接提问（Ctrl+Enter 发送）"></textarea>
        <div><button id="send">发送</button><button id="clearChat">清空</button></div>
      </div>
    </div>`;
  document.documentElement.appendChild(host);

  const $ = (id) => root.getElementById(id);
  let current = null;
  let segment = null;
  let activeTag = null;
  let runId = 0;
  let busy = false;
  let conversation = [];
  let conversationSelected = null;
  let inputItem = null;

  const MAX_JOB_CHARS = 100000;
  const job = new Map();
  let jobUrl = null;
  let jobTotal = null;
  let scanning = false;
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  async function fillModels() {
    $("model").replaceChildren(...MODELS.map(({ id, name }) => new Option(name, id)));
    const { model } = await chrome.storage.local.get("model");
    if (model && MODELS.some((m) => m.id === model)) $("model").value = model;
  }
  fillModels();
  $("model").addEventListener("change", (e) => chrome.storage.local.set({ model: e.target.value }));

  function sourceText(row, targetCell) {
    const named = row.querySelector(".twe_source");
    if (named) return named.innerText.trim();
    const cells = [...row.querySelectorAll("[role=cell]")];
    const previous = cells[cells.indexOf(targetCell) - 1];
    return previous ? previous.innerText.trim() : "";
  }

  function rowEntry(row) {
    const cell = row.querySelector(".twe_target");
    if (!cell) return null;
    const cells = [...row.querySelectorAll("[role=cell]")];
    const numberCell = cells.slice(0, cells.indexOf(cell)).find((c) => /^\d+$/.test(c.innerText.trim()));
    const text = cell.querySelector(".te_text_container");
    return {
      number: numberCell ? numberCell.innerText.trim() : null,
      source: sourceText(row, cell),
      target: (text ? text.textContent : cell.innerText).trim(),
    };
  }

  function collectVisible() {
    document.querySelectorAll(".twe_segment").forEach((row) => {
      const entry = rowEntry(row);
      if (entry) job.set(entry.number || `${entry.source}\n${entry.target}`, entry);
    });
  }

  function findScroller() {
    let el = document.querySelector(".twe_segment");
    while (el && (el = el.parentElement)) {
      const scrollable = /auto|scroll/.test(getComputedStyle(el).overflowY);
      if (scrollable && el.scrollHeight > el.clientHeight + 10) return el;
    }
    return null;
  }

  // Phrase only renders on-screen rows, so walk the list once to see them all.
  async function scanJob(onProgress) {
    scanning = true;
    job.clear();
    const scroller = findScroller();
    if (scroller) {
      const saved = scroller.scrollTop;
      scroller.scrollTop = 0;
      await wait(300);
      collectVisible();
      let idle = 0;
      while (idle < 4) {
        const before = job.size;
        const top = scroller.scrollTop;
        scroller.scrollTop = top + scroller.clientHeight * 0.7;
        await wait(200);
        collectVisible();
        onProgress(job.size);
        idle = job.size === before && scroller.scrollTop <= top ? idle + 1 : 0;
      }
      scroller.scrollTop = saved;
    } else {
      collectVisible();
    }
    const footer = document.body.innerText.match(/segments\s+\d+\s*\/\s*(\d+)/i);
    jobTotal = footer ? Number(footer[1]) : null;
    jobUrl = location.href;
    scanning = false;
  }

  function jobText() {
    const entries = [...job.values()];
    const lines = entries.map((e, i) => `#${e.number || i + 1}\n原文：${e.source}\n訳文：${e.target}`);
    const total = lines.reduce((sum, line) => sum + line.length, 0);
    if (total <= MAX_JOB_CHARS) return lines.join("\n");
    const count = Math.floor((lines.length * MAX_JOB_CHARS) / total);
    const center = segment ? Math.max(0, entries.findIndex((e) => e.source === segment.source)) : 0;
    const start = Math.max(0, center - Math.floor(count / 2));
    return lines.slice(start, start + count).join("\n");
  }

  function showContext() {
    const config = activeTag && TAG_PROMPTS[activeTag];
    const useJob =
      config && (config.useJob || config.groups.some((group) => group.items.some((item) => item.useJob)));
    $("context").style.display = useJob ? "flex" : "none";
    if (!useJob) return;
    const scanned = jobUrl === location.href;
    $("rescan").style.display = scanned ? "inline-block" : "none";
    if (!scanned) {
      $("contextText").textContent = "语境：首次使用时自动读取整个 job";
      return;
    }
    const of = jobTotal ? ` / ${jobTotal}` : "";
    const missing = jobTotal && job.size < jobTotal ? "（有筛选时只能读到筛选结果）" : "";
    $("contextText").textContent = `语境：已读取 ${job.size}${of} 句${missing}`;
  }

  function readSegment() {
    const highlights = [...document.querySelectorAll(".twe_active .te_highlight_selection")];
    const selected = highlights.map((el) => el.textContent).join("");
    if (!selected.trim()) return null;
    const row = highlights[0].closest(".twe_segment");
    const cell = highlights[0].closest(".twe_target");
    return {
      selected,
      target: cell.querySelector(".te_text_container").textContent,
      source: sourceText(row, cell),
      rect: highlights[0].getBoundingClientRect(),
    };
  }

  function showSelected() {
    const { scope } = TAG_PROMPTS[activeTag];
    $("selected").style.display = scope === "chapter" ? "none" : "block";
    if (segment) $("selected").textContent = scope === "sentence" ? segment.target : segment.selected;
  }

  function showBar() {
    current = readSegment();
    const bar = $("bar");
    if (!current) {
      bar.style.display = "none";
      return;
    }
    segment = current;
    if (activeTag) showSelected();
    bar.style.display = "flex";
    const barRect = bar.getBoundingClientRect();
    const top = current.rect.top - barRect.height - 6;
    bar.style.top = `${top < 4 ? current.rect.bottom + 6 : top}px`;
    bar.style.left = `${Math.max(4, Math.min(current.rect.left, window.innerWidth - barRect.width - 4))}px`;
  }

  function buildPrompt(tag, item, extra) {
    const { scope } = TAG_PROMPTS[tag];
    const useJob = TAG_PROMPTS[tag].useJob || item.useJob;
    const instruction = item.text.split("{input}").join(extra);
    if (scope === "chapter") {
      return `【章の全文】\n${$("chapter").value.trim() || jobText()}\n\n【指示】\n${instruction}`;
    }
    const jobContext = useJob && job.size ? `【ジョブ全文（原文と訳文）】\n${jobText()}\n\n` : "";
    const context = `${jobContext}【原文（中国語）】\n${segment.source}\n\n【訳文全文】\n${segment.target}`;
    if (scope === "sentence") return `${context}\n\n【指示】\n${instruction}`;
    return (
      `${context}\n\n【対象部分】\n${segment.selected}\n\n` +
      `【指示】\n対象部分について答えてください。ジョブ全文、原文、訳文全文は文脈として参照してください。\n${instruction}`
    );
  }

  function setBusy(value) {
    busy = value;
    $("panel").querySelectorAll("#prompts button, #send, #extraRun, #toneHistory button").forEach((b) => (b.disabled = value));
  }

  function clearLog() {
    conversation = [];
    $("log").replaceChildren();
    $("log").style.display = "none";
  }

  const stripMarkdown = (text) =>
    text
      .replace(/^\s*#{1,6}\s*/gm, "")
      .replace(/^(\s*)[*-]\s+/gm, "$1・")
      .replace(/\*\*/g, "")
      .replace(/\*([^*\n]+)\*/g, "$1");

  function addMessage(role, rawText) {
    const text = role === "assistant" ? stripMarkdown(rawText) : rawText;
    const message = document.createElement("div");
    message.className = `msg ${role}`;
    const body = document.createElement("div");
    body.className = "body";
    if (role === "assistant") {
      text.split(/<fix>([\s\S]*?)<\/fix>/).forEach((part, i) => {
        if (i % 2) body.appendChild(fixBlock(part.trim()));
        else body.append(part);
      });
    } else {
      body.textContent = text;
    }
    message.appendChild(body);
    if (role === "assistant") {
      const copy = document.createElement("button");
      copy.className = "copy";
      copy.textContent = "复制";
      copy.addEventListener("click", async () => {
        await navigator.clipboard.writeText(text.replace(/<\/?fix>/g, ""));
        copy.textContent = "已复制";
        setTimeout(() => (copy.textContent = "复制"), 1500);
      });
      message.appendChild(copy);
    }
    $("log").appendChild(message);
    $("log").style.display = "flex";
    $("log").scrollTop = $("log").scrollHeight;
    return message;
  }

  // Character-level diff (LCS). Returns [{t: "=" | "-" | "+", s}] or null when too long to compare.
  function diffChars(a, b) {
    const n = a.length, m = b.length;
    if (!n || !m || n * m > 4e6) return null;
    const dp = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
    for (let i = n - 1; i >= 0; i--)
      for (let j = m - 1; j >= 0; j--)
        dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    const ops = [];
    const push = (t, s) => (ops.length && ops[ops.length - 1].t === t ? (ops[ops.length - 1].s += s) : ops.push({ t, s }));
    let i = 0, j = 0;
    while (i < n && j < m) {
      if (a[i] === b[j]) push("=", a[i++]), j++;
      else if (dp[i + 1][j] >= dp[i][j + 1]) push("-", a[i++]);
      else push("+", b[j++]);
    }
    if (i < n) push("-", a.slice(i));
    if (j < m) push("+", b.slice(j));
    if (dp[0][0] < Math.min(n, m) * 0.4) return null; // mostly rewritten: highlighting would be noise
    // Absorb 1–2 char matches stuck between changes, so a rewritten phrase reads as one block.
    const groups = [];
    let del = "", ins = "";
    ops.forEach((op, k) => {
      const between = k > 0 && k < ops.length - 1;
      if (op.t === "=" && !(between && op.s.length <= 2)) {
        if (del || ins) groups.push({ del, ins }), (del = ""), (ins = "");
        groups.push({ eq: op.s });
      } else {
        if (op.t !== "+") del += op.s;
        if (op.t !== "-") ins += op.s;
      }
    });
    if (del || ins) groups.push({ del, ins });
    return groups;
  }

  function renderDiff(container, base, text) {
    const groups = base && base !== text ? diffChars(base, text) : null;
    if (!groups) {
      container.textContent = text;
      return;
    }
    groups.forEach((g) => {
      if (g.eq) return container.append(g.eq);
      if (g.del) {
        const d = document.createElement("del");
        d.textContent = g.del;
        container.appendChild(d);
      }
      if (g.ins) {
        const m = document.createElement("mark");
        m.textContent = g.ins;
        container.appendChild(m);
      }
    });
  }

  function fixBlock(text) {
    const block = document.createElement("div");
    block.className = "fix";
    const content = document.createElement("div");
    content.className = "text";
    const scope = activeTag && TAG_PROMPTS[activeTag] ? TAG_PROMPTS[activeTag].scope : "";
    const base = !segment || scope === "chapter" ? "" : scope === "sentence" ? segment.target : segment.selected;
    renderDiff(content, base, text);
    const button = document.createElement("button");
    button.textContent = "写回";
    const note = document.createElement("span");
    note.className = "note";
    button.addEventListener("click", async () => {
      button.disabled = true;
      note.textContent = await writeBack(text);
      button.disabled = false;
    });
    block.append(content, button, note);
    return block;
  }

  const activeRow = () => document.querySelector(".twe_segment.twe_active");

  function pressSelectAll(input) {
    input.dispatchEvent(
      new KeyboardEvent("keydown", { key: "a", code: "KeyA", keyCode: 65, ctrlKey: true, bubbles: true, cancelable: true })
    );
  }

  function pasteInto(input, text) {
    const clipboardData = new DataTransfer();
    clipboardData.setData("text/plain", text);
    input.dispatchEvent(new ClipboardEvent("paste", { clipboardData, bubbles: true, cancelable: true }));
  }

  async function changed(row, before, text) {
    await wait(250);
    const after = rowEntry(row).target;
    return after !== before && after.includes(text);
  }

  // The panel keeps a snapshot, so re-check Phrase's live state before touching the segment.
  async function writeBack(text) {
    const row = activeRow();
    const input = row && row.querySelector(".twe-main-input");
    if (!input) return "没有激活的译文格，请先点进要修改的那一句。";
    const entry = rowEntry(row);
    if (segment && entry.source !== segment.source) return "当前句已经换了，请回到原来那一句再写回。";

    const wholeSentence = TAG_PROMPTS[activeTag].scope === "sentence";
    input.focus();
    if (wholeSentence) {
      pressSelectAll(input);
      await wait(120);
    }
    const live = readSegment();
    if (!live) return "选区已取消，请重新选中要替换的内容再点写回。";
    if (wholeSentence && live.selected.trim() !== entry.target) {
      return "请先在译文格里按 Ctrl+A 全选，再点写回。";
    }

    const before = entry.target;
    input.focus();
    document.execCommand("insertText", false, text);
    let done = await changed(row, before, text);
    if (!done) {
      pasteInto(input, text);
      done = await changed(row, before, text);
    }
    if (done) {
      segment = { ...segment, selected: text, target: rowEntry(row).target };
      return "已写回，Ctrl+Z 可撤销";
    }
    await navigator.clipboard.writeText(text);
    return "自动写回失败，已复制，请在译文格按 Ctrl+V";
  }

  async function callModel(messages) {
    try {
      return await chrome.runtime.sendMessage({ type: "chat", model: $("model").value, messages });
    } catch {
      return { ok: false, error: "插件已更新，请刷新 Phrase 页面后重试。" };
    }
  }

  const TONE_LIMIT = 12;

  async function loadTones() {
    try {
      return (await chrome.storage.local.get("toneHistory")).toneHistory || [];
    } catch {
      return [];
    }
  }

  async function saveTones(list) {
    try {
      await chrome.storage.local.set({ toneHistory: list.slice(0, TONE_LIMIT) });
    } catch {}
  }

  async function rememberTone(name) {
    const list = await loadTones();
    await saveTones([name, ...list.filter((t) => t !== name)]);
  }

  async function renderToneHistory() {
    const list = await loadTones();
    $("toneHistory").replaceChildren(
      ...list.map((name) => {
        const chip = document.createElement("span");
        chip.className = "tone";
        const use = document.createElement("button");
        use.textContent = name;
        use.title = `用「${name}」的口调执行`;
        use.addEventListener("click", () => {
          $("extra").value = name;
          confirmInput();
        });
        const del = document.createElement("button");
        del.className = "del";
        del.textContent = "×";
        del.title = "从历史记录删除";
        del.setAttribute("aria-label", `删除 ${name}`);
        del.addEventListener("click", async () => {
          await saveTones((await loadTones()).filter((t) => t !== name));
          renderToneHistory();
        });
        chip.append(use, del);
        return chip;
      })
    );
  }

  async function run(tag, item) {
    if (scanning || busy) return;
    const extra = $("extra").value.trim();
    if (item.input && (inputItem !== item || !extra)) {
      inputItem = item;
      $("extraBox").style.display = "block";
      renderToneHistory();
      $("extra").focus();
      return;
    }
    if (item.input) rememberTone(extra);
    inputItem = null;
    $("extra").value = "";
    $("extraBox").style.display = "none";

    const id = ++runId;
    setBusy(true);
    clearLog();
    addMessage("user", item.label);
    const status = addMessage("status", "生成中…");
    const config = TAG_PROMPTS[tag];
    const pasted = config.scope === "chapter" && $("chapter").value.trim();
    if ((config.useJob || item.useJob) && !pasted && jobUrl !== location.href) {
      status.textContent = "正在读取整个 job，页面会自动滚动，完成后回到原位…";
      await scanJob((count) => (status.textContent = `正在读取整个 job，已读取 ${count} 句…`));
      showContext();
    }
    if (id !== runId) return;
    if (config.scope === "chapter" && !pasted && !job.size) {
      setBusy(false);
      status.remove();
      addMessage("error", "没有读取到 job 内容，请把全文粘贴到上面的输入框。");
      return;
    }
    status.textContent = "生成中…";
    const fixTarget = config.scope === "sentence" ? "訳文全文" : "対象部分";
    const rule = config.explain && !item.resultOnly ? `${EXPLAIN_RULE}${fixRule(fixTarget)}` : RESULT_ONLY_RULE;
    const messages = [
      { role: "system", content: `${SYSTEM_PROMPT}${rule}` },
      { role: "user", content: buildPrompt(tag, item, extra) },
    ];
    const response = await callModel(messages);
    if (id !== runId) return;
    setBusy(false);
    status.remove();
    if (!response.ok) {
      addMessage("error", response.error);
      return;
    }
    conversation = [...messages, { role: "assistant", content: response.text }];
    conversationSelected = segment ? segment.selected : null;
    addMessage("assistant", response.text);
  }

  async function sendChat() {
    const text = $("chatInput").value.trim();
    if (!text || busy || scanning) return;
    $("chatInput").value = "";
    if (!conversation.length) {
      run(activeTag, { label: text, text });
      return;
    }
    let content = text;
    if (segment && segment.selected !== conversationSelected) {
      content = `【現在の対象部分】\n${segment.selected}\n\n${text}`;
      conversationSelected = segment.selected;
    }
    const id = ++runId;
    setBusy(true);
    addMessage("user", text);
    const status = addMessage("status", "生成中…");
    const messages = [...conversation, { role: "user", content }];
    const response = await callModel(messages);
    if (id !== runId) return;
    setBusy(false);
    status.remove();
    if (!response.ok) {
      addMessage("error", response.error);
      return;
    }
    conversation = [...messages, { role: "assistant", content: response.text }];
    addMessage("assistant", response.text);
  }

  function setCollapsed(value) {
    $("panel").classList.toggle("collapsed", value);
    $("collapse").textContent = value ? "展开" : "收起";
    $("collapse").setAttribute("aria-expanded", String(!value));
  }

  function openPanel(tag) {
    setCollapsed(false);
    activeTag = tag;
    runId++;
    const { scope, groups } = TAG_PROMPTS[tag];
    const toneItem = groups.flatMap((group) => group.items).find((item) => item.input);
    $("title").textContent = tag;
    $("chapter").style.display = scope === "chapter" ? "block" : "none";
    inputItem = null;
    $("extra").value = "";
    $("extra").placeholder = toneItem ? toneItem.input : "";
    $("extraBox").style.display = "none";
    clearLog();
    showSelected();
    showContext();
    $("prompts").replaceChildren(
      ...groups.map((group) => {
        const wrapper = document.createElement("div");
        wrapper.className = "group";
        if (group.name) {
          const heading = document.createElement("h3");
          heading.textContent = group.name;
          wrapper.appendChild(heading);
        }
        const chips = document.createElement("div");
        chips.className = "chips";
        group.items.forEach((item) => {
          const button = document.createElement("button");
          button.textContent = item.label;
          button.title = item.text;
          button.addEventListener("click", () => run(tag, item));
          chips.appendChild(button);
        });
        wrapper.appendChild(chips);
        return wrapper;
      })
    );
    setBusy(false);
    $("panel").style.display = "block";
  }

  function buildBar() {
    $("bar").replaceChildren(
      ...Object.entries(TAG_PROMPTS)
        .filter(([, config]) => !config.standalone)
        .map(([tag]) => {
          const button = document.createElement("button");
          button.textContent = tag;
          button.addEventListener("click", () => openPanel(tag));
          return button;
        })
    );
  }
  buildBar();

  const versionParts = (v) => String(v).split(".").map((n) => parseInt(n, 10) || 0);
  const newerThan = (a, b) => {
    const [x, y] = [versionParts(a), versionParts(b)];
    for (let i = 0; i < Math.max(x.length, y.length); i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0);
    return false;
  };

  // Swap in the latest prompts from the repo; the bundled prompts.js stays as the offline fallback.
  async function loadRemote() {
    let remote;
    try {
      remote = await chrome.runtime.sendMessage({ type: "getRemote" });
    } catch {
      return;
    }
    if (!remote) return;
    const current = chrome.runtime.getManifest().version;
    if (newerThan(remote.version, current)) {
      $("updateVersion").textContent = remote.version;
      $("update").style.display = "block";
    }
    if (newerThan(remote.minVersion || "0", current)) return; // these prompts need newer extension code
    ({ MODELS, SYSTEM_PROMPT, EXPLAIN_RULE, RESULT_ONLY_RULE, TAG_PROMPTS } = remote);
    fillModels();
    buildBar();
    if (activeTag && !TAG_PROMPTS[activeTag]) $("close").click();
  }
  loadRemote();

  $("launcher").addEventListener("click", () => openPanel("新章事前準備"));
  $("rescan").addEventListener("click", async () => {
    if (scanning) return;
    $("rescan").style.display = "none";
    await scanJob((count) => ($("contextText").textContent = `语境：已读取 ${count} 句…`));
    showContext();
  });

  let pending;
  // Phrase renders its highlight shortly after the input event, hence the delay.
  function onInput(event) {
    if (event.composedPath().includes(host)) return;
    clearTimeout(pending);
    pending = setTimeout(() => {
      if (jobUrl === location.href && !scanning) collectVisible();
      showBar();
    }, 120);
  }

  ["pointerup", "keyup", "dblclick"].forEach((type) => window.addEventListener(type, onInput, true));

  // Keep Phrase's selection alive while the toolbar is clicked.
  $("bar").addEventListener("mousedown", (e) => e.preventDefault());
  // Stop typing in the panel from reaching Phrase's editor shortcuts.
  ["keydown", "keypress", "keyup", "paste", "copy", "cut"].forEach((type) =>
    $("panel").addEventListener(type, (e) => e.stopPropagation())
  );
  $("close").addEventListener("click", () => {
    $("panel").style.display = "none";
    activeTag = null;
  });
  const toggleCollapsed = () => setCollapsed(!$("panel").classList.contains("collapsed"));
  $("collapse").addEventListener("click", toggleCollapsed);
  $("title").addEventListener("click", toggleCollapsed);
  $("settings").addEventListener("click", () => chrome.runtime.sendMessage({ type: "openOptions" }));
  const confirmInput = () => inputItem && run(activeTag, inputItem);
  $("extraRun").addEventListener("click", confirmInput);
  $("extra").addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.isComposing) confirmInput();
  });
  $("send").addEventListener("click", sendChat);
  $("chatInput").addEventListener("keydown", (e) => {
    if (e.key === "Enter" && e.ctrlKey && !e.isComposing) sendChat();
  });
  $("clearChat").addEventListener("click", () => {
    runId++;
    clearLog();
    if (!scanning) setBusy(false);
  });
})();
