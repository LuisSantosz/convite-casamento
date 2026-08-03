const NOME_DA_ABA = "Confirmações";

function protegerCelula(valor) {
  const texto = String(valor || "").trim();
  return /^[=+\-@]/.test(texto) ? "'" + texto : texto;
}

function doPost(evento) {
  try {
    const dados = JSON.parse(evento.postData.contents || "{}");
    const planilha = SpreadsheetApp.getActiveSpreadsheet();
    let aba = planilha.getSheetByName(NOME_DA_ABA);

    if (!aba) {
      aba = planilha.insertSheet(NOME_DA_ABA);
    }

    if (aba.getLastRow() === 0) {
      aba.appendRow([
        "Recebido em",
        "Nome",
        "Presença",
        "WhatsApp",
        "Acompanhantes",
        "Mensagem",
      ]);
      aba.getRange(1, 1, 1, 6).setFontWeight("bold");
      aba.setFrozenRows(1);
    }

    const recebidoEm = Utilities.formatDate(
      new Date(),
      Session.getScriptTimeZone() || "America/Sao_Paulo",
      "dd/MM/yyyy HH:mm:ss",
    );

    aba.appendRow([
      recebidoEm,
      protegerCelula(dados.name),
      dados.attendance === "sim" ? "Confirmado" : "Não comparecerá",
      protegerCelula(dados.phone),
      Number(dados.companions || 0),
      protegerCelula(dados.message),
    ]);

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (erro) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(erro) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet() {
  return ContentService
    .createTextOutput("Formulário de Weverton e Sabrina ativo.")
    .setMimeType(ContentService.MimeType.TEXT);
}
