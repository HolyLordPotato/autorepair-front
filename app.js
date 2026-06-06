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
const adminSection = document.getElementById('adminSection');
const loadAppointmentsButton = document.getElementById('loadAppointments');
const appointmentsTableBody = document.getElementById('appointmentsTableBody');
const adminStatus = document.getElementById('adminStatus');
const API_BASE = (typeof window !== 'undefined' && window.__API_BASE_URL__) ? window.__API_BASE_URL__ : '';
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

  const payload = {
    customer_name: bookingData.name,
    email: bookingData.email,
    phone: bookingData.phone,
    service: bookingData.service,
    appointment_time: bookingData.date,
    notes: bookingData.vehicle || null
  };

  fetch(`${API_BASE}/api/appointments`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  }).then(async response => {
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `Server responded with ${response.status}`);
    }
    return response.json();
  }).then(() => {
    showToast('Thanks! Your appointment request has been submitted.');
    bookingForm.reset();
  }).catch(error => {
    console.error('Booking request failed:', error);
    showToast('Failed to submit appointment. Please try again.', true);
  });
});

if (loadAppointmentsButton) {
  loadAppointmentsButton.addEventListener('click', loadAppointments);
}

window.addEventListener('hashchange', () => {
  if (window.location.hash === '#admin') {
    showAdminSection();
  }
});

if (window.location.hash === '#admin') {
  showAdminSection();
}

async function loadAppointments() {
  if (!appointmentsTableBody) return;

  adminStatus.textContent = 'Loading appointments...';
  adminStatus.classList.remove('text-emerald-400', 'text-amber-400', 'text-rose-400');
  adminStatus.classList.add('text-slate-300');

  try {
    const response = await fetch(`${API_BASE}/api/appointments`);
    if (!response.ok) {
      throw new Error(`Server returned ${response.status}`);
    }

    const data = await response.json();
    renderAppointments(data.appointments || []);
    adminStatus.textContent = `Loaded ${data.appointments?.length || 0} appointment(s).`;
    adminStatus.classList.remove('text-slate-300');
    adminStatus.classList.add('text-emerald-400');
  } catch (error) {
    console.error('Failed to load appointments:', error);
    adminStatus.textContent = 'Unable to load appointments. Check the backend or database connection.';
    adminStatus.classList.remove('text-slate-300');
    adminStatus.classList.add('text-rose-400');
  }
}

function renderAppointments(appointments) {
  if (!appointmentsTableBody) return;
  appointmentsTableBody.innerHTML = '';

  if (!appointments.length) {
    const row = document.createElement('tr');
    row.innerHTML = '<td colspan="6" class="px-4 py-4 text-sm text-slate-400">No booked appointments yet.</td>';
    appointmentsTableBody.appendChild(row);
    return;
  }

  appointments.forEach(appointment => {
    const row = document.createElement('tr');
    row.className = 'border-t border-slate-800';
    row.innerHTML = `
      <td class="px-4 py-4 text-sm text-slate-200">${appointment.customer_name || ''}</td>
      <td class="px-4 py-4 text-sm text-slate-200">${appointment.email || ''}</td>
      <td class="px-4 py-4 text-sm text-slate-200">${appointment.phone || ''}</td>
      <td class="px-4 py-4 text-sm text-slate-200">${appointment.service || ''}</td>
      <td class="px-4 py-4 text-sm text-slate-200">${new Date(appointment.appointment_time).toLocaleString()}</td>
      <td class="px-4 py-4 text-sm text-slate-200">${appointment.notes || ''}</td>
    `;
    appointmentsTableBody.appendChild(row);
  });
}

function showAdminSection() {
  if (!adminSection) return;
  adminSection.classList.remove('hidden');
  loadAppointments();
}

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
    const response = await fetch(`${API_BASE}/api/chat`, {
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
