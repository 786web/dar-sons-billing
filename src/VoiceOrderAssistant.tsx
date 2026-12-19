import { useEffect, useRef, useState } from "react";
import { Mic, MicOff, Volume2 } from "lucide-react";

type Props = {
  active: boolean;
  page: "home" | "products" | "cart";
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
  lang: string; interimResults: boolean; maxAlternatives: number;
  onresult: ((event: RecognitionEvent) => void) | null;
  onerror: (() => void) | null; onend: (() => void) | null;
  start: () => void; stop: () => void;
};
type SpeechWindow = Window & { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };
const questions = [
  { key: "name", prompt: "Aap ka naam kya hai?" },
  { key: "phone", prompt: "Aap ka phone number kya hai?" },
  { key: "address", prompt: "Aap ka complete address kya hai?" },
  { key: "transport", prompt: "Aap kis transport ke zariye maal mangwana chahte hain? Transport ka naam batayein." },
] as const;

export default function VoiceOrderAssistant(props: Props) {
  const [message,setMessage]=useState("Catalogue mein aap ki madad ke liye voice assistant tayyar hai.");
  const [listening,setListening]=useState(false);
  const [finished,setFinished]=useState(false);
  const [declined,setDeclined]=useState(false);
  const [started,setStarted]=useState(false);
  const recognitionRef=useRef<Recognition|null>(null);
  const pageRef=useRef<"home"|"products"|"cart">("home");
  const speak=(text:string,onEnd?:()=>void)=>{
    if(!("speechSynthesis" in window)){onEnd?.();return;}
    const synth=window.speechSynthesis;
    synth.cancel();
    const speakNow=()=>{
      const u=new SpeechSynthesisUtterance(text);
      const voices=synth.getVoices();
      const voice=voices.find(v=>v.lang.toLowerCase()==="ur-pk")
        ||voices.find(v=>v.lang.toLowerCase().startsWith("ur"))
        ||voices.find(v=>/urdu/i.test(v.name))
        ||voices.find(v=>v.lang.toLowerCase()==="hi-in");
      if(voice){u.voice=voice;u.lang=voice.lang;}
      else u.lang="ur-PK";
      u.rate=0.88;
      u.pitch=1;
      u.volume=1;
      if(onEnd)u.onend=onEnd;
      synth.speak(u);
    };
    if(synth.getVoices().length)speakNow();
    else {
      const fallback=window.setTimeout(speakNow,700);
      synth.onvoiceschanged=()=>{window.clearTimeout(fallback);synth.onvoiceschanged=null;speakNow();};
    }
  };
  const makeRecognition=()=> {
    const C=(window as SpeechWindow).SpeechRecognition||(window as SpeechWindow).webkitSpeechRecognition;
    if(!C){setMessage("Is browser mein voice recognition available nahi. Aap form manually fill kar sakte hain.");return null;}
    const r=new C(); r.lang="ur-PK"; r.interimResults=false; r.maxAlternatives=1; recognitionRef.current=r; return r;
  };
  const listen=(handler:(answer:string)=>void)=>{
    const r=makeRecognition(); if(!r)return;
    r.onresult=e=>{setListening(false);handler(e.results[0]?.[0]?.transcript?.trim()||"");};
    r.onerror=()=>{setListening(false);setMessage("Microphone permission dein ya details manually type karein.");};
    r.onend=()=>setListening(false);
    try{r.start();setListening(true);}catch{setListening(false);setMessage("Microphone abhi start nahi ho saka. Browser permission check karein.");}
  };
  const askQuestion=(index:number)=>{
    if(index>=questions.length){
      setFinished(true);
      const summary=[props.name,props.phone,props.address,props.transport].filter(Boolean).join(", ");
      setMessage("Aap ki details form mein bhar di gayi hain: "+summary);
      speak("Aap ki maloomat form mein bhar di gayi hain. Barah e karam check kar lein aur phir WhatsApp par order bhejein.");return;
    }
    setMessage(questions[index].prompt);
    speak(questions[index].prompt,()=>listen(answer=>{
      if(!answer){setMessage("Jawab samajh nahi aaya. Dobara koshish karein.");return;}
      if(index===0)props.setName(answer);
      if(index===1)props.setPhone(answer);
      if(index===2)props.setAddress(answer);
      if(index===3)props.setTransport(answer);
      // Give React state a moment to update before the next prompt.
      window.setTimeout(()=>askQuestion(index+1),450);
    }));
  };
  const beginDetails=()=>{setDeclined(false);setFinished(false);setStarted(true);askQuestion(0);};
  useEffect(()=>{
    if(!props.active)return;
    if(props.page==="products" && pageRef.current!=="products" && !started && !declined){
      pageRef.current="products";
      setMessage("Assalam o Alaikum. Kya aap chahte hain ke main aap ka order form bharne mein madad karoon? Ji ya nahi kahein.");
      speak("Assalam o Alaikum. Kya aap chahte hain ke main aap ka order form bharne mein madad karoon? Ji ya nahi kahein.",()=>listen(answer=>{
        const normalized=answer.toLowerCase();
        if(/nahi|nahin|no|khud|خود|نہیں/.test(normalized)){
          setDeclined(true);setMessage("Theek hai. Aap khud form fill kar sakte hain. Voice assistant band kar diya gaya hai.");speak("Theek hai. Aap khud form fill kar sakte hain. Allah Hafiz.");
        } else if(/haan|han|ji|yes|جی|ہاں/.test(normalized)){beginDetails();}
        else {setMessage("Maazrat, samajh nahi aaya. Ji ya nahi kahein.");speak("Ji ya nahi kahein.",()=>listen(a=>{if(/nahi|nahin|no|خود|نہیں/i.test(a)){setDeclined(true);setMessage("Theek hai. Aap khud form fill kar sakte hain.");}else beginDetails();}));}
      }));
    }
    if(props.page==="home")pageRef.current="home";
    return ()=>{};
  },[props.active,props.page]);
  if(!props.active || declined)return null;
  return <section className="order-voice-assistant" aria-label="Roman Urdu voice order assistant">
    <div className="order-voice-copy"><span><Volume2 size={16}/> ROMAN URDU VOICE ASSISTANT</span><p>{message}</p><small>Jawabat checkout form mein fill honge. Aap har detail manually edit bhi kar sakte hain.</small></div>
    <div className="order-voice-actions">
      {!started && props.page==="cart" && <button type="button" onClick={beginDetails}><Mic size={17}/> Voice se details bharein</button>}
      {listening && <button type="button" className="order-voice-stop" onClick={()=>{recognitionRef.current?.stop();setListening(false);}}><MicOff size={16}/> Stop</button>}
      {finished && <button type="button" onClick={()=>{setFinished(false);setStarted(false);beginDetails();}}>Dobara shuru karein</button>}
    </div>
  </section>;
}
