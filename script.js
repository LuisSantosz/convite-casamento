// Configure uma integração de envio antes de distribuir o convite.
const RSVP_ENDPOINT = "";
const LOCAL_STORAGE_KEY = "beltrano-fulano-confirmacoes";
const form = document.querySelector("#rsvp-form");
const opener = document.querySelector("#open-rsvp");
const submit = document.querySelector("#submit-rsvp");
const status = document.querySelector("#form-status");
const companions = document.querySelector("#companions");
const phone = document.querySelector("#phone");

if (RSVP_ENDPOINT) {
  document.querySelector("#delivery-note").textContent = "Seus dados serão usados apenas para organizar a celebração.";
  submit.textContent = "Enviar confirmação";
}

opener.addEventListener("click", () => {
  const expanded = opener.getAttribute("aria-expanded") !== "true";
  opener.setAttribute("aria-expanded", String(expanded));
  form.hidden = !expanded;
  opener.textContent = expanded ? "Fechar formulário −" : "Confirmar presença ↗";
  if (expanded) document.querySelector("#name").focus({ preventScroll: true });
});

form.addEventListener("change", (event) => {
  if (event.target.name !== "attendance") return;
  companions.disabled = event.target.value === "nao";
  if (companions.disabled) companions.value = "0";
});

phone.addEventListener("input", () => {
  const digits = phone.value.replace(/\D/g, "").slice(0, 11);
  const split = digits.length > 10 ? 7 : 6;
  phone.value = digits.length <= 2 ? digits : `(${digits.slice(0, 2)}) ${digits.slice(2, split)}${digits.length > split ? "-" + digits.slice(split) : ""}`;
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  submit.disabled = true;
  submit.textContent = "Salvando…";
  status.hidden = true;
  const payload = Object.fromEntries(new FormData(form).entries());
  payload.name = payload.name.trim();
  payload.companions = payload.attendance === "nao" ? "0" : payload.companions;
  payload.createdAt = new Date().toISOString();
  try {
    if (!payload.name) throw new Error("Informe seu nome completo.");
    if (RSVP_ENDPOINT) {
      const response = await fetch(RSVP_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error("Não foi possível enviar. Tente novamente.");
      status.textContent = "Resposta enviada. Agradecemos pelo carinho!";
    } else {
      const saved = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY) || "[]");
      if (!Array.isArray(saved)) throw new Error("Não foi possível salvar neste dispositivo.");
      saved.push(payload);
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(saved));
      status.textContent = "Resposta salva neste dispositivo. Ela ainda não foi enviada aos noivos.";
    }
    status.className = "form-status";
    form.reset();
    companions.disabled = false;
  } catch (error) {
    status.className = "form-status error";
    status.textContent = error.message || "Não foi possível salvar. Tente novamente.";
  } finally {
    status.hidden = false;
    submit.disabled = false;
    submit.textContent = RSVP_ENDPOINT ? "Enviar confirmação" : "Salvar minha resposta";
  }
});
