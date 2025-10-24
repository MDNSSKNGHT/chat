const socket = io();

const clientsTotal = document.getElementById("clients-total");

const messageContainer = document.getElementById("message-container");
const nameInput = document.getElementById("name-input");
const messageForm = document.getElementById("message-form");
const messageInput = document.getElementById("message-input");

messageForm.addEventListener("submit", (e) => {
  e.preventDefault();
  sendMessage();
});

messageInput.addEventListener("focus", () => {
  socket.emit("feedback", {
    feedback: `${nameInput.value} is typing...`,
  });
});

messageInput.addEventListener("keypress", () => {
  socket.emit("feedback", {
    feedback: `${nameInput.value} is typing...`,
  });
});

messageInput.addEventListener("blur", () => {
  socket.emit("feedback", {
    feedback: "",
  });
});

socket.on("clients-total", (data) => {
  console.log("Total clients connected:", data);
  clientsTotal.innerText = `Total clients connected: ${data}`;
});

function sendMessage() {
  if (messageInput.value.trim() === "") {
    return;
  }

  const data = {
    name: nameInput.value,
    message: messageInput.value,
    dateTime: new Date(),
  };

  socket.emit("message", data);
  addMessageToUI(true, data);
  messageInput.value = "";
}

socket.on("chat-message", (data) => {
  console.log("Chat message received:", data);
  addMessageToUI(false, data);
});

function addMessageToUI(isOwnMessage, data) {
  clearFeedback();

  const element = `
  <li class="${isOwnMessage ? "message-right" : "message-left"}">
    <p class="message">
      ${data.message}
      <span>${data.name} ● ${moment(data.dateTime).fromNow()}</span>
    </p>
  </li>
  `;

  messageContainer.innerHTML += element;
  scrollToBottom();
}

function scrollToBottom() {
  messageContainer.scrollTo(0, messageContainer.scrollHeight);
}

socket.on("feedback", (data) => {
  clearFeedback();

  const element = `
    <li class="message-feedback">
      <p id="feedback" class="feedback">${data.feedback}</p>
    </li>`;

  messageContainer.innerHTML += element;
});

function clearFeedback() {
  document.querySelectorAll("li.message-feedback").forEach((el) => el.remove());
}
