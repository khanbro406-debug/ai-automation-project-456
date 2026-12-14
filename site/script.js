// Код сайта клуба. Здесь заполняются скрытые поля и отправляется заявка в n8n.

const form = document.getElementById("lead-form");
const formMessage = document.getElementById("form-message");
const submitButton = form.querySelector('button[type="submit"]');
const counterId = 114937232;
const webhookUrl = "https://153-51-182-95.sslip.io/webhook/lead";
const attributionFields = ["utm_source", "utm_medium", "utm_campaign"];
const fieldLabels = {
  name: "имя",
  phone: "телефон",
};
const clientIdInput = form.elements.namedItem("client_id");

function populateAttributionFields() {
  const query = new URLSearchParams(window.location.search);

  attributionFields.forEach((field) => {
    if (query.has(field)) {
      window.sessionStorage.setItem(field, query.get(field) ?? "");
    }

    form.elements.namedItem(field).value =
      window.sessionStorage.getItem(field) ?? "";
  });
}

populateAttributionFields();

const clientIdReady = new Promise((resolve) => {
  let resolved = false;
  const finish = (clientId) => {
    if (clientId) {
      clientIdInput.value = clientId;
    }
    if (!resolved) {
      resolved = true;
      resolve(clientIdInput.value);
    }
  };
  const timeout = window.setTimeout(
    () => finish(clientIdInput.value),
    1500,
  );

  if (typeof window.ym === "function") {
    window.ym(counterId, "getClientID", (clientId) => {
      window.clearTimeout(timeout);
      finish(clientId ?? "");
    });
  } else {
    window.clearTimeout(timeout);
    finish("");
  }
});

form.addEventListener("input", (event) => {
  event.target.removeAttribute("aria-invalid");
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event: "form_submit" });

  form.querySelectorAll('[aria-invalid="true"]').forEach((field) => {
    field.removeAttribute("aria-invalid");
  });
  submitButton.disabled = true;
  formMessage.textContent = "Отправляем заявку...";

  try {
    await clientIdReady;
    const payload = {
      name: form.elements.namedItem("name").value.trim(),
      phone: form.elements.namedItem("phone").value.trim(),
      comment: form.elements.namedItem("comment").value.trim(),
      utm_source: form.elements.namedItem("utm_source").value,
      utm_medium: form.elements.namedItem("utm_medium").value,
      utm_campaign: form.elements.namedItem("utm_campaign").value,
      client_id: clientIdInput.value,
    };
    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
    const result = await response.json();

    if (response.status === 200 && result.ok === true) {
      window.dataLayer.push({ event: "lead_sent" });
      formMessage.textContent = "Заявка принята. Мы скоро вам позвоним.";
      const clientId = clientIdInput.value;
      form.reset();
      populateAttributionFields();
      clientIdInput.value = clientId;
      return;
    }

    const errors = Array.isArray(result.errors) ? result.errors : [];
    const invalidFields = errors.filter((fieldName) => fieldLabels[fieldName]);
    invalidFields.forEach((fieldName) => {
      if (fieldLabels[fieldName]) {
        form.elements.namedItem(fieldName).setAttribute("aria-invalid", "true");
      }
    });

    formMessage.textContent = invalidFields.length
      ? `Проверьте поля: ${invalidFields
          .map((fieldName) => fieldLabels[fieldName])
          .join(", ")}.`
      : "Не удалось принять заявку. Попробуйте ещё раз.";
  } catch {
    formMessage.textContent =
      "Не удалось отправить заявку. Проверьте соединение и попробуйте ещё раз.";
  } finally {
    submitButton.disabled = false;
  }
});
