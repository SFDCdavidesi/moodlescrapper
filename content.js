const PAGE_MIN = 0;
const PAGE_MAX = 134;

function getCurrentPage(urlString) {
  const url = new URL(urlString);
  const rawPage = url.searchParams.get("page");
  const page = Number(rawPage);

  if (!Number.isInteger(page)) {
    return null;
  }

  return page;
}

function extractQuestionsFromDom(page) {
  const questionBlocks = document.querySelectorAll(".formulation");
  const result = [];

  questionBlocks.forEach((block, index) => {
    const qTextEl = block.querySelector(".qtext");
    const questionText = qTextEl ? qTextEl.innerText.trim() : "";

    const answerLabelNodes = block.querySelectorAll('[data-region="answer-label"]');
    const answers = [];

    answerLabelNodes.forEach((labelNode) => {
      const flexFill = labelNode.querySelector(".flex-fill");
      const answerText = flexFill ? flexFill.innerText.trim() : labelNode.innerText.trim();

      const labelId = labelNode.id || "";
      const inputId = labelId.endsWith("_label") ? labelId.slice(0, -6) : "";
      let selected = false;

      if (inputId) {
        const escapedId = window.CSS && CSS.escape ? CSS.escape(inputId) : inputId.replace(/([ !"#$%&'()*+,./:;<=>?@[\\\]^`{|}~])/g, "\\$1");
        const inputEl = block.querySelector(`input#${escapedId}`);
        selected = Boolean(inputEl && inputEl.checked);
      }

      answers.push({
        text: answerText,
        selected
      });
    });

    result.push({
      page,
      questionIndexOnPage: index,
      question: questionText,
      answers
    });
  });

  return result;
}

function processCurrentPage() {
  chrome.storage.local.get(["scrapingActive", "questionsData"], (storage) => {
    if (!storage.scrapingActive) {
      return;
    }

    const page = getCurrentPage(window.location.href);

    if (page === null) {
      alert("No se encontró un parámetro page= válido en la URL.");
      chrome.storage.local.set({ scrapingActive: false });
      return;
    }

    if (page < PAGE_MIN || page > PAGE_MAX) {
      alert("La página actual está fuera del rango esperado (0-134).");
      chrome.storage.local.set({ scrapingActive: false });
      return;
    }

    const extracted = extractQuestionsFromDom(page);
    const existing = Array.isArray(storage.questionsData) ? storage.questionsData : [];

    const filteredExisting = existing.filter((item) => item.page !== page);
    const updated = filteredExisting.concat(extracted).sort((a, b) => {
      if (a.page !== b.page) return a.page - b.page;
      return a.questionIndexOnPage - b.questionIndexOnPage;
    });

    chrome.storage.local.set({ questionsData: updated }, () => {
      if (page >= PAGE_MAX) {
        chrome.storage.local.set({ scrapingActive: false }, () => {
          alert("Scraping finalizado en page=134.");
        });
        return;
      }

      const nextUrl = new URL(window.location.href);
      nextUrl.searchParams.set("page", String(page + 1));
      window.location.href = nextUrl.toString();
    });
  });
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (!message || !message.type) {
    return;
  }

  if (message.type === "START_SCRAPING") {
    chrome.storage.local.set({
      scrapingActive: true,
      questionsData: []
    }, () => {
      processCurrentPage();
      sendResponse({ ok: true, message: "Scraping iniciado desde la página actual." });
    });

    return true;
  }
});

processCurrentPage();