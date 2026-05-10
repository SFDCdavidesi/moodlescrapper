const statusEl = document.getElementById("status");
const startBtn = document.getElementById("startBtn");
const downloadBtn = document.getElementById("downloadBtn");
const clearBtn = document.getElementById("clearBtn");

function setStatus(message) {
  statusEl.textContent = message;
}

function withActiveTab(callback) {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const tab = tabs && tabs[0];
    if (!tab || !tab.id) {
      setStatus("No se encontró la pestaña activa.");
      return;
    }
    callback(tab.id);
  });
}

startBtn.addEventListener("click", () => {
  withActiveTab((tabId) => {
    chrome.tabs.sendMessage(tabId, { type: "START_SCRAPING" }, (response) => {
      if (chrome.runtime.lastError) {
        setStatus("No se pudo iniciar. Abre una página del examen y reintenta.");
        return;
      }

      if (response && response.ok) {
        setStatus(response.message || "Scraping iniciado.");
      } else {
        setStatus("No se pudo iniciar el scraping.");
      }
    });
  });
});

downloadBtn.addEventListener("click", () => {
  chrome.runtime.sendMessage({ type: "DOWNLOAD_JSON" }, (response) => {
    if (chrome.runtime.lastError) {
      setStatus("Error al solicitar la descarga.");
      return;
    }

    if (response && response.ok) {
      setStatus("Descarga iniciada.");
    } else {
      setStatus((response && response.message) || "No se pudo descargar el JSON.");
    }
  });
});

clearBtn.addEventListener("click", () => {
  chrome.storage.local.set({
    questionsData: [],
    scrapingActive: false
  }, () => {
    setStatus("Datos borrados. Scraping detenido.");
  });
});

chrome.storage.local.get(["questionsData", "scrapingActive"], (result) => {
  const count = Array.isArray(result.questionsData) ? result.questionsData.length : 0;
  const active = Boolean(result.scrapingActive);
  setStatus(`Registros: ${count}\nEstado: ${active ? "En ejecución" : "Detenido"}`);
});