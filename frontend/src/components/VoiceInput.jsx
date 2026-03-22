import React, { useState, useEffect } from "react";

function VoiceInput({ onCommand }) {
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");

  let recognition;

  useEffect(() => {
    if (!("webkitSpeechRecognition" in window)) {
      alert("Your browser does not support Speech Recognition.");
      return;
    }

    recognition = new window.webkitSpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = "en-US";

    recognition.onresult = (event) => {
      const spokenText = event.results[0][0].transcript;
      setTranscript(spokenText);
      if (onCommand) onCommand(spokenText); // pass voice input back
    };

    recognition.onend = () => setListening(false);
  }, [onCommand]);

  const startListening = () => {
    if (recognition) {
      recognition.start();
      setListening(true);
    }
  };

  const stopListening = () => {
    if (recognition) {
      recognition.stop();
      setListening(false);
    }
  };

  return (
    <div className="card p-3 mb-3 shadow-sm">
      <h5>🎤 Voice Input</h5>
      <p className="text-muted">Click start and speak your command.</p>

      <div className="d-flex gap-2 mb-2">
        <button
          className="btn btn-success"
          onClick={startListening}
          disabled={listening}
        >
          {listening ? "Listening..." : "Start"}
        </button>
        <button
          className="btn btn-secondary"
          onClick={stopListening}
          disabled={!listening}
        >
          Stop
        </button>
      </div>

      <div className="border p-2 rounded">
        <strong>Transcript:</strong> {transcript || "Nothing yet..."}
      </div>
    </div>
  );
}

export default VoiceInput;