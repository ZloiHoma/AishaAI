
import { useState, useRef } from "react";

export default function VoiceRecorder({ onTextReceived }) {
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef(null);

  const startListening = () => {
    console.log("Кнопка нажата. Проверка поддержки...");
    
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert("Ваш браузер не поддерживает распознавание речи! Откройте сайт в Google Chrome или Yandex.");
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    
    recognition.lang = 'ru-RU';
    recognition.interimResults = false; // Ждем, пока закончите фразу
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      console.log("Микрофон включен, говорите...");
      setIsListening(true);
    };
    
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      console.log("Распознано:", transcript); // Вы увидите это в консоли (F12)
      onTextReceived(transcript);
    };

    recognition.onerror = (event) => {
      console.error("ОШИБКА РАСПОЗНАВАНИЯ:", event.error);
      setIsListening(false);
      if (event.error === 'not-allowed') {
        alert("Вы запретили доступ к микрофону. Нажмите на замочек в адресной строке и разрешите.");
      }
    };

    recognition.onend = () => {
      console.log("Микрофон выключен.");
      setIsListening(false);
    };

    recognition.start();
    recognitionRef.current = recognition;
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      console.log("Остановка вручную...");
      recognitionRef.current.stop();
    }
  };

  return (
    <button
      type="button"
      className={`mic ${isListening ? "recording" : ""}`}
      onClick={isListening ? stopListening : startListening}
    >
      {isListening ? "⏹" : "🎤"}
    </button>
  );
}