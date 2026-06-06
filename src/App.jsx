import React, { useState, useRef, useEffect } from 'react';

export default function App() {
  const API_BASE = (typeof window !== 'undefined' && window.__API_BASE_URL__) ? window.__API_BASE_URL__ : '';
  // --- UI States ---
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [toast, setToast] = useState({ show: false, message: '', isError: false });

  const chatEndRef = useRef(null);

  // Auto-scroll chat to the bottom when new messages arrive
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // --- Toast Trigger Helper ---
  const showToast = (message, isError = false) => {
    setToast({ show: true, message, isError });
    setTimeout(() => {
      setToast({ show: false, message: '', isError: false });
    }, 3200);
  };

  // --- Handlers ---
  const handleBookingSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const bookingData = {
      name: formData.get('name').trim(),
      email: formData.get('email').trim(),
      phone: formData.get('phone').trim(),
      vehicle: formData.get('vehicle').trim(),
      service: formData.get('service'),
      date: formData.get('date'),
    };

    // Validation
    const invalidField = Object.entries(bookingData).find(([, value]) => !value);
    if (invalidField) {
      const label = invalidField[0].charAt(0).toUpperCase() + invalidField[0].slice(1);
      showToast(`${label} is required.`, true);
      return;
    }

    showToast('Thanks! Your appointment request has been submitted.');
    e.target.reset();
  };

  const toggleChat = () => {
    if (!isChatOpen && messages.length === 0) {
      setMessages([
        { sender: 'bot', text: 'Hi, I’m Gearhead, your Shop Assistant. Ask me about pricing, booking, or vehicle concerns.' }
      ]);
    }
    setIsChatOpen(!isChatOpen);
  };

  const handleChatSubmit = async (e) => {
    e.preventDefault();
    const userText = chatInput.trim();
    if (!userText) return;

    // Append user message
    setMessages((prev) => [...prev, { sender: 'user', text: userText }]);
    setChatInput('');
    setIsTyping(true);

    try {
      const response = await fetch(`${API_BASE}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userText }),
      });

      if (!response.ok) throw new Error('Server error');

      const data = await response.json();
      setIsTyping(false);
      setMessages((prev) => [...prev, { sender: 'bot', text: data.reply }]);
    } catch (error) {
      setIsTyping(false);
      setMessages((prev) => [...prev, { sender: 'bot', text: 'The chat service is unavailable right now. Please try again later.' }]);
      console.error(error);
    }
  };

  return (
    <div className="bg-parchment text-sepia min-h-screen font-serif antialiased relative">
      
      {/* HEADER */}
      <header className="p-5 flex justify-between items-center max-w-6xl mx-auto text-sepia">
        <h1 className="text-2xl font-semibold tracking-[0.28em] uppercase text-wine">AUTO</h1>
        <a href="#booking" className="victorian-button">Book Now</a>
      </header>

      <section className="text-center py-20 px-4 max-w-3xl mx-auto">
        <div className="victorian-panel py-16 px-8">
          <h2 className="text-5xl font-black mb-4">Precision Auto Care, Powered by Expertise</h2>
          <p className="text-sepia/75 text-lg mb-8">From diagnostics to heavy engine repair, get transparent pricing and dealer-level service with an elegant, old-world touch.</p>
          <a href="#booking" className="victorian-button">Schedule Appointment</a>
        </div>
      </section>

      {/* SERVICES GRID */}
      <section className="max-w-5xl mx-auto px-4 py-12">
        <h3 className="text-2xl font-bold mb-6 text-center">Our Services</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {['Oil Change', 'Brake Repair', 'Diagnostics', 'AC Tune-up'].map((service) => (
            <div key={service} className="victorian-card">
              <div className="text-2xl mb-2">🔧</div>
              <h4 className="font-semibold mb-2 text-wine">{service}</h4>
              <p className="text-xs text-sepia/80">Professional inspections and high-quality replacements tailored for your vehicle lifecycle.</p>
            </div>
          ))}
        </div>
      </section>

      {/* BOOKING FORM */}
      <section id="booking" className="max-w-xl mx-auto victorian-panel my-12 mx-4">
        <h3 className="text-2xl font-semibold mb-6 text-center text-sepia">Book Your Appointment</h3>
        <form onSubmit={handleBookingSubmit} className="space-y-4">
          <input name="name" type="text" placeholder="Your Name" className="w-full p-3 rounded-xl bg-ivory border border-moss/30 focus:outline-none focus:border-brass text-sepia" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input name="email" type="email" placeholder="Email Address" className="w-full p-3 rounded-xl bg-ivory border border-moss/30 focus:outline-none focus:border-brass text-sepia" />
            <input name="phone" type="tel" placeholder="Phone Number" className="w-full p-3 rounded-xl bg-ivory border border-moss/30 focus:outline-none focus:border-brass text-sepia" />
          </div>
          <input name="vehicle" type="text" placeholder="Vehicle Make, Model & Year (e.g., 2018 Honda Civic)" className="w-full p-3 rounded-xl bg-ivory border border-moss/30 focus:outline-none focus:border-brass text-sepia" />
          <select name="service" className="w-full p-3 rounded-xl bg-ivory border border-moss/30 focus:outline-none focus:border-brass text-sepia/70">
            <option value="">Select Service Needed</option>
            <option value="oil">Oil Change</option>
            <option value="brakes">Brake Repair</option>
            <option value="diagnostic">Engine Diagnostics</option>
            <option value="ac">AC Tune-up</option>
          </select>
          <input name="date" type="datetime-local" className="w-full p-3 rounded-xl bg-ivory border border-moss/30 focus:outline-none focus:border-brass text-sepia" />
          <button type="submit" className="victorian-button w-full">Submit Request</button>
        </form>
      </section>

      {/* FLOATING CHATBOT WIDGET */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
        {isChatOpen && (
          <div className="w-80 h-96 victorian-panel rounded-[2rem] flex flex-col mb-4 overflow-hidden animate-fade-in">
            <div className="bg-parchment/90 p-4 border-b border-sepia/25 flex justify-between items-center">
              <span className="font-semibold text-sm tracking-[0.18em] uppercase text-sepia">⚙️ Gearhead Chat</span>
              <button onClick={toggleChat} className="text-sepia/70 hover:text-sepia">✕</button>
            </div>
            
            <div className="flex-1 p-4 overflow-y-auto space-y-3 flex flex-col">
              {messages.map((msg, i) => (
                <div
                  key={i}
                  className={`max-w-[85%] rounded-2xl px-4 py-2 text-sm ${
                    msg.sender === 'user'
                      ? 'bg-orange-600 text-white self-end rounded-tr-none'
                      : 'bg-ivory/90 text-sepia self-start rounded-tl-none border border-sepia/10'
                  }`}
                >
                  {msg.text}
                </div>
              ))}
              {isTyping && (
                <div className="bg-ivory/90 text-sepia/70 self-start max-w-[85%] rounded-2xl rounded-tl-none px-4 py-2 text-xs italic animate-pulse border border-sepia/10">
                  Gearhead is typing...
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            <form onSubmit={handleChatSubmit} className="p-3 bg-ivory/95 border-t border-sepia/20 flex gap-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ask something..."
                className="flex-1 bg-ivory border border-moss/30 rounded-xl px-3 py-2 text-sm text-sepia focus:outline-none focus:border-brass"
              />
              <button type="submit" className="victorian-button text-sm font-bold">Send</button>
            </form>
          </div>
        )}

        <button
          onClick={toggleChat}
          className="w-14 h-14 bg-orange-500 hover:bg-orange-600 rounded-full shadow-lg flex items-center justify-center text-2xl transform hover:scale-105 transition"
        >
          {isChatOpen ? '✕' : '💬'}
        </button>
      </div>

      {/* TOAST NOTIFICATION */}
      {toast.show && (
        <div
          style={{ backgroundColor: toast.isError ? 'rgba(185, 28, 28, 0.95)' : 'rgba(15, 23, 42, 0.95)' }}
          className="fixed bottom-6 left-6 z-50 p-4 rounded-3xl border border-sepia/25 text-sm font-medium shadow-victorian max-w-sm transition-all duration-300 victorian-toast"
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}
