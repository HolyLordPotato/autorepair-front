// app.js: Frontend logic for booking, toast notifications, smooth scrolling, and Gemini chat integration.

const bookingForm = document.getElementById('bookingForm');
const toast = document.getElementById('toast');
const toastMessage = document.getElementById('toastMessage');
const chatToggle = document.getElementById('chatToggle');
const chatPanel = document.getElementById('chatPanel');
const chatMessages = document.getElementById('chatMessages');
const chatForm = document.getElementById('chatForm');
const chatInput = document.getElementById('chatInput');
const chatToggleIcon = document.getElementById('chatToggleIcon');
let isChatOpen = false;

// Enable smooth scrolling for internal anchor links.
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', event => {
    const targetId = link.getAttribute('href');
    if (targetId.length > 1) {
      const target = document.querySelector(targetId);
      if (target) {
        event.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  });
});

// Booking form submission logic.
bookingForm.addEventListener('submit', event => {
  event.preventDefault();
  const formData = new FormData(bookingForm);
  const bookingData = {
    name: formData.get('name').trim(),
    email: formData.get('email').trim(),
    phone: formData.get('phone').trim(),
    vehicle: formData.get('vehicle').trim(),
    service: formData.get('service'),
    date: formData.get('date')
  };

  const invalidField = Object.entries(bookingData).find(([, value]) => !value);
  if (invalidField) {
    const label = invalidField[0].charAt(0).toUpperCase() + invalidField[0].slice(1);
    showToast(`${label} is required.`, true);
    return;
  }

  showToast('Submitting your appointment...');

  // Prepare payload for backend
  const payload = {
    customer_name: bookingData.name,
    email: bookingData.email,
    phone: bookingData.phone,
    service: bookingData.service,
    appointment_time: bookingData.date,
    notes: bookingData.vehicle || null
  };

  fetch('/api/appointments', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  }).then(async res => {
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || `Server returned ${res.status}`);
    }
    return res.json();
  }).then(data => {
    showToast('Thanks! Your appointment request has been submitted.');
    bookingForm.reset();
  }).catch(err => {
    console.error('Booking failed:', err);
    showToast('Failed to submit appointment. Please try again.', true);
  });
});

// Display a toast notification. Uses a subtle slide-in animation.
function showToast(message, isError = false) {
  toastMessage.textContent = message;
  toast.classList.remove('hidden');
  toast.classList.add('toast-slide');
  toast.style.backgroundColor = isError ? 'rgba(185, 28, 28, 0.95)' : 'rgba(15, 23, 42, 0.95)';
  clearTimeout(showToast.timeoutId);
  showToast.timeoutId = setTimeout(() => {
    toast.classList.add('hidden');
  }, 3200);
}

// Toggle the chatbot panel open/closed.
chatToggle.addEventListener('click', () => {
  isChatOpen = !isChatOpen;
  chatPanel.classList.toggle('hidden', !isChatOpen);
  chatToggleIcon.textContent = isChatOpen ? '✕' : '💬';

  if (isChatOpen && chatMessages.childElementCount === 0) {
    appendBotMessage('Hi, I’m Gearhead, your Shop Assistant. Ask me about pricing, booking, or vehicle concerns.');
  }
});

chatForm.addEventListener('submit', event => {
  event.preventDefault();
  const userText = chatInput.value.trim();
  if (!userText) return;
  appendUserMessage(userText);
  chatInput.value = '';
  chatInput.focus();

  // Show typing and call backend chat API.
  setTimeout(() => sendChatRequest(userText), 450);
});

// Add a user message bubble to the chat history.
function appendUserMessage(message) {
  const bubble = document.createElement('div');
  bubble.className = 'self-end rounded-3xl bg-slate-800 px-4 py-3 text-sm text-slate-100';
  bubble.textContent = message;
  chatMessages.appendChild(bubble);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Add a bot message bubble to the chat history.
function appendBotMessage(message, isTyping = false) {
  const bubble = document.createElement('div');
  bubble.className = 'rounded-3xl bg-slate-700 px-4 py-3 text-sm text-slate-200';
  bubble.textContent = message;
  if (isTyping) {
    bubble.classList.add('opacity-70');
  }
  chatMessages.appendChild(bubble);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  return bubble;
}

// Send the user message to the backend proxy and render the AI response.
async function sendChatRequest(message) {
  const typingBubble = appendBotMessage('Shop Assistant is typing...', true);

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ message })
    });

    if (!response.ok) {
      throw new Error(`Server responded with ${response.status}`);
    }

    const payload = await response.json();
    typingBubble.remove();
    appendBotMessage(payload.reply || 'I could not generate an answer. Please try again.');
  } catch (error) {
    typingBubble.remove();
    appendBotMessage('The chat service is unavailable right now. Please try again later.');
    console.error('Chat request failed:', error);
  }
}
