// Код сайта клуба. Здесь появятся заполнение скрытых полей формы, отправка заявки в n8n
// и события для Тег Менеджера. Пока форма никуда не отправляется.

const form = document.getElementById("lead-form");

form.addEventListener("submit", (event) => {
  event.preventDefault();
});
