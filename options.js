const baseUrlInput = document.getElementById("baseUrl");
const apiKeyInput = document.getElementById("apiKey");
const status = document.getElementById("status");

document.getElementById("version").textContent = `版本 ${chrome.runtime.getManifest().version}`;

chrome.storage.local.get(["baseUrl", "apiKey"]).then(({ baseUrl, apiKey }) => {
  baseUrlInput.value = baseUrl || DEFAULT_BASE_URL;
  apiKeyInput.value = apiKey || "";
});

document.getElementById("save").addEventListener("click", async () => {
  const baseUrl = baseUrlInput.value.trim();
  const apiKey = apiKeyInput.value.trim();
  let origin;
  try {
    origin = new URL(baseUrl).origin;
  } catch {
    status.textContent = "接口地址格式不对，请填完整的 https:// 地址。";
    return;
  }
  if (!apiKey) {
    status.textContent = "请填写 API key。";
    return;
  }

  // Chrome only allows this request directly inside the click, so it must come first.
  const granted = await chrome.permissions.request({ origins: [`${origin}/*`] });
  if (!granted) {
    status.textContent = "没有授权访问这个地址，插件无法调用接口。";
    return;
  }

  await chrome.storage.local.set({ baseUrl, apiKey });
  status.textContent = "已保存，正在测试连接…";

  const { model } = await chrome.storage.local.get("model");
  const result = await chrome.runtime.sendMessage({
    type: "chat",
    model: model || MODELS[0].id,
    messages: [{ role: "user", content: "「OK」とだけ答えてください。" }],
  });
  status.textContent = result.ok ? `连接成功，模型回复：${result.text}` : result.error;
});
