
import { useState, useRef, useEffect } from "react";
import "./Chatbot.css";

function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [language, setLanguage] = useState("mr-IN");
  const [message, setMessage] = useState("");
  const [listening, setListening] = useState(false);
  const [messages, setMessages] = useState([
    {
      sender: "bot",
      text: "नमस्कार! SmartQueue मध्ये तुमचे स्वागत आहे. मी तुम्हाला कशी मदत करू शकतो?",
    },
  ]);

  const recognitionRef = useRef(null);
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const getReply = (question) => {
    const q = question.toLowerCase();

    const marathi = /[\u0900-\u097F]/.test(question);

    const replies = [

       {
         keywords: ["cancel", "cancellation", "रद्द"],
         mr: "Patient Dashboard मधून तुमची Waiting Appointment Cancel करू शकता.",
         en: "Go to your Patient Dashboard, find your Waiting appointment, and click Cancel Appointment.",
      },

      {
        keywords: ["appointment", "book", "booking", "अपॉइंटमेंट", "बुक"],
        mr: "Appointment Book करण्यासाठी Clinics मध्ये जा. Clinic आणि Doctor निवडा. त्यानंतर Date आणि Time निवडून Appointment Confirm करा.",
        en: "Go to Clinics, select your clinic and doctor, choose a date and time, and confirm your appointment.",
      },
      {
        keywords: ["token", "टोकन"],
        mr: "Appointment Confirm झाल्यानंतर तुम्हाला Token Number मिळेल. तो Appointment Confirmation किंवा Patient Dashboard मध्ये पाहू शकता.",
        en: "After confirming your appointment, your Token Number will appear on the confirmation page and Patient Dashboard.",
      },
      {
        keywords: ["queue", "patients ahead", "माझ्या आधी", "रांग"],
        mr: "Live Queue Page वर Current Token आणि तुमच्या आधी किती Patients आहेत हे पाहू शकता.",
        en: "Visit the Live Queue page to see the current token and the number of patients ahead of you.",
      },
     
      {
        keywords: ["walk-in", "walk in", "वॉक इन"],
        mr: "Walk-in Registration म्हणजे Clinic मध्ये प्रत्यक्ष जाऊन Receptionist मार्फत Registration करणे.",
        en: "Walk-in Registration allows you to register directly at the clinic through the receptionist.",
      },
      {
        keywords: ["login", "लॉगिन"],
        mr: "Login Page वर तुमचा Registered Email आणि Password वापरून Login करा.",
        en: "Go to the Login page and enter your registered email and password.",
      },
      {
        keywords: ["register", "signup", "sign up", "नोंदणी"],
        mr: "Signup Page वर तुमचे नाव, Email आणि Password भरून Account तयार करा.",
        en: "Open the Signup page, enter your name, email and password to create an account.",
      },
    ];

    const result = replies.find((item) =>
      item.keywords.some((word) => q.includes(word))
    );

    if (result) return marathi ? result.mr : result.en;

    return marathi
      ? "माफ करा, मला हा प्रश्न समजला नाही. Appointment, Token, Live Queue किंवा Cancellation बद्दल विचारा."
      : "Sorry, I couldn't understand that. Please ask about appointments, tokens, live queue or cancellation.";
  };

  const speak = (text) => {
    if (!("speechSynthesis" in window)) {
      alert("Voice reply is not supported in this browser.");
      return;
    }

    window.speechSynthesis.cancel();

    const speech = new SpeechSynthesisUtterance(text);
    speech.lang = language;
    speech.rate = 0.9;

    window.speechSynthesis.speak(speech);
  };

   
const sendMessage = async (text = message) => {
  const question = text.trim();

  if (!question) return;

  setMessages((prev) => [
    ...prev,
    { sender: "user", text: question },
  ]);

  setMessage("");

  try {
    const response = await fetch(
      "https://smartqueue-backend-qh1l.onrender.com/api/chatbot",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ question }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "AI response failed");
    }

    const answer = data.reply;

    setMessages((prev) => [
      ...prev,
      { sender: "bot", text: answer },
    ]);

    speak(answer);

  } catch (error) {
    console.error("Chatbot Error:", error);

    const errorMessage =
      "माफ करा! सध्या AI सेवा उपलब्ध नाही. पुन्हा प्रयत्न करा.";

    setMessages((prev) => [
      ...prev,
      { sender: "bot", text: errorMessage },
    ]);
  }
};


  const startListening = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Voice input is not supported. Please use Chrome.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = language;
    recognition.interimResults = false;
    recognition.continuous = false;

    recognition.onstart = () => setListening(true);

    recognition.onresult = (event) => {
      const spokenText = event.results[0][0].transcript;
      setListening(false);
      sendMessage(spokenText);
    };

    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);

    recognitionRef.current = recognition;
    recognition.start();
  };

  const closeChat = () => {
    recognitionRef.current?.stop();
    window.speechSynthesis?.cancel();
    setListening(false);
    setIsOpen(false);
  };

  return (
    <div className="smartqueue-chatbot">
      {isOpen && (
        <div className="chatbot-window">
          <div className="chatbot-header">
            <div>
              <h3>SmartQueue Assistant</h3>
              <span>Online - Patient Help</span>
            </div>
            <button onClick={closeChat}>✕</button>
          </div>

          <div className="chatbot-language">
            <button
              className={language === "mr-IN" ? "active" : ""}
              onClick={() => setLanguage("mr-IN")}
            >
              मराठी
            </button>

            <button
              className={language === "en-IN" ? "active" : ""}
              onClick={() => setLanguage("en-IN")}
            >
              English
            </button>
          </div>

          <div className="chatbot-messages">
            {messages.map((item, index) => (
              <div
                key={index}
                className={`chat-message ${item.sender}`}
              >
                {item.text}
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>

          <div className="chatbot-input">
            <input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) =>
                e.key === "Enter" && sendMessage()
              }
              placeholder="Type your question..."
            />

            <button
              className={listening ? "listening" : ""}
              onClick={startListening}
              title="Speak"
            >
              {listening ? "🔴" : "🎤"}
            </button>

            <button onClick={() => sendMessage()}>
              ➤
            </button>
          </div>
        </div>
      )}

      <button
        className="chatbot-toggle"
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? "✕" : "💬"}
      </button>
    </div>
  );
}

export default Chatbot;
