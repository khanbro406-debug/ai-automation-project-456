// Код сайта клуба. Здесь появятся заполнение скрытых полей формы и отправка заявки в n8n.

const form = document.getElementById("lead-form");

form.addEventListener("submit", (event) => {
  event.preventDefault();
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event: "form_submit" });
});
