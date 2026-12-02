const TIMEOUT_MS = 180000;

function endpoint(baseUrl) {
  const trimmed = baseUrl.trim().replace(/\/+$/, "");
  return trimmed.endsWith("/chat/completions") ? trimmed : `${trimmed}/chat/completions`;
}

async function chat({ model, messages }) {
  const { baseUrl, apiKey } = await chrome.storage.local.get(["baseUrl", "apiKey"]);
  if (!baseUrl || !apiKey) return { ok: false, error: "请先在设置里填写接口地址和 API key。" };

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(endpoint(baseUrl), {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({ model, messages }),
      signal: controller.signal,
    });
    const body = await response.text();
    if (!response.ok) return { ok: false, error: `接口返回 ${response.status}：${body.slice(0, 300)}` };
    const text = JSON.parse(body).choices?.[0]?.message?.content;
    return text ? { ok: true, text } : { ok: false, error: `接口没有返回内容：${body.slice(0, 300)}` };
  } catch (error) {
    const reason = error.name === "AbortError" ? "请求超时，可以换个模型再试。" : error.message;
    return { ok: false, error: `请求失败：${reason}` };
  } finally {
    clearTimeout(timer);
  }
}

// Prompts and the latest version number come from the public repo, so prompt edits reach everyone without reinstalling.
const REMOTE_URL = "https://raw.githubusercontent.com/kinokotake/phrase-ai-helper/main/prompts.json";
const REMOTE_TTL_MS = 10 * 60 * 1000;
const REMOTE_TIMEOUT_MS = 4000;

const isValidRemote = (data) =>
  data && data.schema === 1 && Array.isArray(data.MODELS) && data.TAG_PROMPTS && typeof data.version === "string";

async function fetchRemote() {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REMOTE_TIMEOUT_MS);
  try {
    const response = await fetch(REMOTE_URL, { cache: "no-store", signal: controller.signal });
    const data = response.ok ? await response.json() : null;
    if (!isValidRemote(data)) return null;
    const remote = { data, fetchedAt: Date.now() };
    await chrome.storage.local.set({ remote });
    return remote;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function getRemote() {
  const { remote } = await chrome.storage.local.get("remote");
  if (remote && Date.now() - remote.fetchedAt < REMOTE_TTL_MS) return remote.data;
  const fresh = await fetchRemote();
  return (fresh || remote)?.data || null;
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === "chat") {
    chat(message).then(sendResponse);
    return true;
  }
  if (message.type === "getRemote") {
    getRemote().then(sendResponse);
    return true;
  }
  if (message.type === "openOptions") chrome.runtime.openOptionsPage();
});
