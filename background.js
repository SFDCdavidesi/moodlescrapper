chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (!message || !message.type) {
    return;
  }

  if (message.type === "DOWNLOAD_JSON") {
    chrome.storage.local.get(["questionsData"], (result) => {
      const questions = Array.isArray(result.questionsData) ? result.questionsData : [];

      if (!questions.length) {
        sendResponse({ ok: false, message: "No hay datos para descargar." });
        return;
      }

      const payload = {
        exportedAt: new Date().toISOString(),
        totalQuestions: questions.length,
        items: questions
      };

      const jsonText = JSON.stringify(payload, null, 2);
      const dataUrl = "data:application/json;charset=utf-8," + encodeURIComponent(jsonText);
      const timestamp = new Date().toISOString().replace(/[:.]/g, "-");

      chrome.downloads.download({
        url: dataUrl,
        filename: `moodle_scraping_${timestamp}.json`,
        saveAs: true
      }, (downloadId) => {
        if (chrome.runtime.lastError || !downloadId) {
          sendResponse({ ok: false, message: "Fallo al iniciar la descarga." });
          return;
        }
        sendResponse({ ok: true, downloadId });
      });
    });

    return true;
  }
});