import { useRef, useState } from "react";
import { Mic, MicOff, Volume2 } from "lucide-react";

type Props = {
  active: boolean;
  name: string;
  phone: string;
  address: string;
  transport: string;
  setName: (value: string) => void;
  setPhone: (value: string) => void;
  setAddress: (value: string) => void;
  setTransport: (value: string) => void;
};

type RecognitionResult = { transcript: string };
type RecognitionEvent = { results: ArrayLike<ArrayLike<RecognitionResult>> };
type Recognition = {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: RecognitionEvent) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};
type SpeechWindow = Window & {
  SpeechRecognition?: new () => Recognition;
  webkitSpeechRecognition?: new () => Recognition;
};

const questions = [
  { key: "name", prompt: "Aap ka naam kya hai?", set: "name" },
  { key: "phone", prompt: "Aap ka phone number kya hai?", set: "phone" },
  { key: "address", prompt: "Aap ka complete address kya hai?", set: "address" },
  { key: "transport", prompt: "Aap kis transport ke zariye maal mangwana chahte hain? Transport ka naam batayein.", set: "transport" },
] as const;

export default function VoiceOrderAssistant(props: Props) {
  const [step, setStep] = useState(-1);
  const [message, setMessage] = useState("Voice order assistant tayyar hai. Mic button dabayein.");
  const [listening, setListening] = useState(false);
  const [finished, setFinished] = useState(false);
  const recognitionRef = useRef<Recognition | null>(null);
  const speak = (text: string) => {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "ur-PK";
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
  };
  const ask = (index: number) => {
    if (index >= questions.length) {
      setFinished(true);
      setMessage("Aap ki details: " + [props.name, props.phone, props.address, props.transport].filter(Boolean).join(", ") + ". Barah-e-karam form check kar ke order bhejein.");
      speak("Aap ki maloomat form mein bhar di gayi hain. Barah e karam details check kar lein. Agar sab theek hai to WhatsApp par order bhej dein.");
      return;
    }
    setStep(index);
    setMessage(questions[index].prompt);
    speak(questions[index].prompt);
  };
  const start = () => {
    const SpeechRecognition = (window as SpeechWindow).SpeechRecognition || (window as SpeechWindow).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setMessage("Is browser mein voice typing available nahi. Aap neeche form mein details type kar sakte hain.");
      speak("Voice typing is browser mein available nahi. Aap form mein details type kar sakte hain.");
      return;
    }
    setFinished(false);
    ask(0);
    const recognition = new SpeechRecognition();
    recognition.lang = "ur-PK";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onresult = (event) => {
      const answer = event.results[0]?.[0]?.transcript?.trim() || "";
      if (!answer) {
        setMessage("Jawab samajh nahi aaya. Mic dobara dabayein.");
        return;
      }
      const current = questions[step < 0 ? 0 : step];
      if (current.key === "name") props.setName(answer);
      if (current.key === "phone") props.setPhone(answer);
      if (current.key === "address") props.setAddress(answer);
      if (current.key === "transport") props.setTransport(answer);
      setListening(false);
      window.setTimeout(() => ask((step < 0 ? 0 : step) + 1), 350);
    };
    recognition.onerror = () => {
      setListening(false);
      setMessage("Mic access ya voice recognition mein masla hai. Dobara try karein ya details type karein.");
    };
    recognition.onend = () => setListening(false);
    recognitionRef.current = recognition;
    try {
      recognition.start();
      setListening(true);
    } catch {
      setMessage("Mic start nahi ho saka. Dobara try karein.");
      setListening(false);
    }
  };
  const listenAgain = () => {
    if (step >= 0 && step < questions.length) {
      const SpeechRecognition = (window as SpeechWindow).SpeechRecognition || (window as SpeechWindow).webkitSpeechRecognition;
      if (!SpeechRecognition) return;
      const recognition = new SpeechRecognition();
      recognition.lang = "ur-PK";
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      recognition.onresult = (event) => {
        const answer = event.results[0]?.[0]?.transcript?.trim() || "";
        if (!answer) return;
        const current = questions[step];
        if (current.key === "name") props.setName(answer);
        if (current.key === "phone") props.setPhone(answer);
        if (current.key === "address") props.setAddress(answer);
        if (current.key === "transport") props.setTransport(answer);
        setListening(false);
        window.setTimeout(() => ask(step + 1), 350);
      };
      recognition.onerror = () => setListening(false);
      recognition.onend = () => setListening(false);
      recognitionRef.current = recognition;
      try { recognition.start(); setListening(true); } catch { setListening(false); }
    }
  };
  if (!props.active) return null;
  return <section className="order-voice-assistant" aria-label="Roman Urdu voice order assistant">
    <div className="order-voice-copy"><span><Volume2 size={16}/> ROMAN URDU VOICE ASSISTANT</span><p>{message}</p><small>Mic permission allow karein. Aap har jawab form mein dekh kar edit bhi kar sakte hain.</small></div>
    <div className="order-voice-actions">
      {!finished && <button type="button" onClick={step < 0 ? start : listenAgain} disabled={listening}><Mic size={17}/>{listening ? "Sun raha hai..." : step < 0 ? "Voice se details bharein" : "Jawab dobara bolein"}</button>}
      {listening && <button type="button" className="order-voice-stop" onClick={() => { recognitionRef.current?.stop(); setListening(false); }}><MicOff size={16}/> Stop</button>}
      {finished && <button type="button" onClick={() => { setStep(-1); setFinished(false); setMessage("Dobara shuru karne ke liye mic dabayein."); }}>Dobara shuru karein</button>}
    </div>
  </section>;
}
