const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');

let conversation = [];

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  // Record user message locally and display it immediately
  conversation.push({ role: 'user', text: userMessage });
  appendMessage('user', userMessage);
  input.value = '';

  // Add temporary thinking message
  const thinkingMessage = appendMessage('bot', 'Thinking...');
  thinkingMessage.classList.add('thinking');

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ conversation })
    });

    if (!response.ok) {
      throw new Error(`Server responded with status ${response.status}`);
    }

    const data = await response.json();

    if (data && typeof data.result === 'string' && data.result.trim()) {
      const botReply = data.result.trim();
      conversation.push({ role: 'model', text: botReply });
      updateMessage(thinkingMessage, botReply);
    } else {
      updateMessage(thinkingMessage, 'Sorry, no response received.');
    }
  } catch (error) {
    updateMessage(thinkingMessage, 'Failed to get response from server.');
    console.error('Chat error:', error);
  }
});

function appendMessage(sender, text) {
  const messageEl = document.createElement('div');
  messageEl.classList.add('message', sender);
  messageEl.textContent = text;
  chatBox.appendChild(messageEl);
  chatBox.scrollTop = chatBox.scrollHeight;
  return messageEl;
}

function updateMessage(messageEl, text) {
  messageEl.textContent = text;
  messageEl.classList.remove('thinking');
  chatBox.scrollTop = chatBox.scrollHeight;
}
