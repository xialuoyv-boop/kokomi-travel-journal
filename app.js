const titles = {
  room: "心海小屋",
  chat: "陪伴片刻",
  letter: "潮汐信箱",
  journey: "一次短途远行",
  journal: "旅行手记",
};

const quickPrompts = ["今天有点累。", "你想去哪里看看？", "陪我安静一会儿吧。"];
const sampleLetter = "今天终于把拖了很久的事情做完了。虽然还有一些不确定，但心里好像松了一点。你今天过得怎么样？";
const replies = [
  "我听见了。先不用急着把所有事情想明白，能让自己停下来喘口气，也是一种认真生活。",
  "我想去雨后的海边旧车站。那里风声很轻，适合把没说完的话慢慢说完。",
  "好。那我们就安静地待一会儿。你不必为了保持对话而寻找新的话题。",
  "这句话我收到了。公开体验版不会连接云端，但我会认真回应你留在这个页面里的片刻。",
];

const state = {
  view: "room",
  messages: [{ role: "assistant", text: "你来了。今天想先聊聊天，还是看看我带回来的旅行手记？" }],
  letter: sampleLetter,
  letterStage: "write",
  journey: "ready",
};

const views = [...document.querySelectorAll(".view")];
const title = document.querySelector("#viewTitle");
const messages = document.querySelector("#messages");
const promptList = document.querySelector("#quickPrompts");
const chatForm = document.querySelector("#chatForm");
const chatInput = document.querySelector("#chatInput");
const letterStage = document.querySelector("#letterStage");
const journeyStage = document.querySelector("#journeyStage");
const collectionCount = document.querySelector("#collectionCount");

function openView(nextView) {
  state.view = nextView;
  views.forEach((view) => view.classList.toggle("is-active", view.dataset.view === nextView));
  title.textContent = titles[nextView];
}

function renderMessages() {
  messages.replaceChildren(...state.messages.map((message) => {
    const article = document.createElement("article");
    article.className = `message ${message.role}`;
    const label = document.createElement("span");
    label.textContent = message.role === "assistant" ? "心海" : "你";
    const text = document.createElement("p");
    text.textContent = message.text;
    article.append(label, text);
    return article;
  }));
  messages.scrollTop = messages.scrollHeight;
}

function sendMessage(text) {
  const value = text.trim();
  if (!value) return;
  const reply = quickPrompts.indexOf(value) >= 0 ? replies[quickPrompts.indexOf(value)] : replies[3];
  state.messages.push({ role: "user", text: value }, { role: "assistant", text: reply });
  chatInput.value = "";
  renderMessages();
}

function renderLetter() {
  letterStage.replaceChildren();
  if (state.letterStage === "write") {
    const editor = document.createElement("textarea");
    editor.className = "letter-editor";
    editor.value = state.letter;
    editor.setAttribute("aria-label", "写给心海的信");
    editor.addEventListener("input", () => { state.letter = editor.value; });
    const button = document.createElement("button");
    button.className = "primary-button";
    button.type = "button";
    button.textContent = "封好这封信";
    button.addEventListener("click", () => {
      if (!state.letter.trim()) return;
      state.letterStage = "sealed";
      renderLetter();
    });
    letterStage.append(editor, button);
    return;
  }

  if (state.letterStage === "sealed") {
    const envelope = document.createElement("button");
    envelope.className = "envelope";
    envelope.type = "button";
    envelope.innerHTML = '<span class="wax"></span><strong>心海的回信已经抵达</strong><small>轻触火漆，慢慢拆开</small>';
    envelope.addEventListener("click", () => {
      state.letterStage = "opened";
      renderLetter();
    });
    letterStage.append(envelope);
    return;
  }

  const paper = document.createElement("article");
  paper.className = "letter-paper";
  paper.innerHTML = "<span>给旅行者：</span><p>看到你说终于把那件事做完，我先替你松了一口气。能让心里轻下来一点，已经是很真实的进展。</p><p>我今天整理了书桌，也把窗边的花浇过了。晚些时候潮声很近，我忽然觉得，适合把这份安静也留一份给你。</p><p>今晚不必急着安排下一件事。先好好休息吧。</p><p>心海</p>";
  letterStage.append(paper);
}

function renderJourney() {
  journeyStage.replaceChildren();
  if (state.journey === "ready") {
    journeyStage.innerHTML = '<p class="journey-note">“去雨后的海边走走吧。若看到安静的风景，也替我多停留一会儿。”</p><div class="charms"><span>贝壳</span><span>信纸</span><span>花瓶</span></div>';
    const button = document.createElement("button");
    button.className = "primary-button";
    button.type = "button";
    button.textContent = "让她出发";
    button.addEventListener("click", () => {
      state.journey = "traveling";
      renderJourney();
      window.setTimeout(() => {
        state.journey = "returned";
        collectionCount.textContent = "2 段见闻";
        renderJourney();
      }, 1200);
    });
    journeyStage.append(button);
    return;
  }

  if (state.journey === "traveling") {
    journeyStage.innerHTML = '<div class="traveling"><i></i><strong>她正在回来的路上</strong><span>海边旧车站 · 微风</span></div>';
    return;
  }

  const postcard = document.createElement("article");
  postcard.className = "postcard";
  postcard.innerHTML = '<img src="./assets/watching-sea.png" alt="心海带回的海边照片"><div><span>海边旧车站 · 微风</span><p>雨停以后，站台边的积水映着很浅的天光。我在那里多等了一班车，也把这段安静带了回来。</p><strong>带回：一枚泛白的贝壳</strong><button type="button">收入旅行手记 →</button></div>';
  postcard.querySelector("button").addEventListener("click", () => openView("journal"));
  journeyStage.append(postcard);
}

function resetExperience() {
  state.messages = [{ role: "assistant", text: "你来了。今天想先聊聊天，还是看看我带回来的旅行手记？" }];
  state.letter = sampleLetter;
  state.letterStage = "write";
  state.journey = "ready";
  collectionCount.textContent = "1 段见闻";
  renderMessages();
  renderLetter();
  renderJourney();
  openView("room");
}

document.querySelectorAll("[data-open]").forEach((button) => button.addEventListener("click", () => openView(button.dataset.open)));
document.querySelectorAll("[data-home]").forEach((button) => button.addEventListener("click", () => openView("room")));
document.querySelector("#homeButton").addEventListener("click", () => openView("room"));
document.querySelector("#resetButton").addEventListener("click", resetExperience);
chatForm.addEventListener("submit", (event) => { event.preventDefault(); sendMessage(chatInput.value); });

quickPrompts.forEach((prompt) => {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = prompt;
  button.addEventListener("click", () => sendMessage(prompt));
  promptList.append(button);
});

renderMessages();
renderLetter();
renderJourney();
