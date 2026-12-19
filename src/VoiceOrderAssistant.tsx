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
  { key: "name", prompt: "براہِ کرم اپنا نام بتائیے۔" },
  { key: "phone", prompt: "اب اپنا موبائل نمبر بتائیے۔" },
  { key: "address", prompt: "براہِ کرم اپنا مکمل پتہ بتائیے۔" },
  { key: "transport", prompt: "آپ کس ٹرانسپورٹ کے ذریعے سامان منگوانا چاہیں گے؟ ٹرانسپورٹ کا نام بتائیے۔" },
] as const;

export default function VoiceOrderAssistant(props: Props) {
  const [message,setMessage]=useState("کیٹلاگ میں آپ کی مدد کے لیے وائس اسسٹنٹ تیار ہے۔");
  const [listening,setListening]=useState(false);
  const [finished,setFinished]=useState(false);
  const [declined,setDeclined]=useState(false);
  const [started,setStarted]=useState(false);
  const [showChoice,setShowChoice]=useState(false);
  const [greetingPlayed,setGreetingPlayed]=useState(false);
  const micReadyRef=useRef(false);
  const promptFinishedRef=useRef(false);
  const recognitionRef=useRef<Recognition|null>(null);
  const pageRef=useRef<"home"|"products"|"cart">("home");
  const speak=(text:string,onEnd?:()=>void)=>{
    if(!("speechSynthesis" in window)){onEnd?.();return;}
    const synth=window.speechSynthesis;
    const speakNow=()=>{
      // Only cancel an active utterance; unconditional cancel can stall Android TTS.
      if(synth.speaking || synth.pending) synth.cancel();
      synth.resume();
      let completed=false;
      const finish=()=>{if(completed)return;completed=true;if(onEnd)onEnd();};
      if(onEnd)window.setTimeout(finish,7000); // Android TTS can occasionally omit onend.
      const u=new SpeechSynthesisUtterance(text);
      const voices=synth.getVoices();
      const voice=voices.find(v=>v.lang.toLowerCase()==="ur-pk")
        ||voices.find(v=>v.lang.toLowerCase().startsWith("ur"))
        ||voices.find(v=>/urdu/i.test(v.name))
        ||voices.find(v=>v.lang.toLowerCase().startsWith("hi"));
      if(voice){u.voice=voice;u.lang=voice.lang;} else u.lang="ur-PK";
      u.rate=1.02; u.pitch=1.02; u.volume=1;
      if(onEnd)u.onend=finish;
      u.onerror=()=>{setMessage("Phone ki text-to-speech service ne awaaz play nahi ki. Android Settings mein Text-to-speech voice check karein.");finish();};
      synth.speak(u);
    };
    // Do not wait for voiceschanged; Android may delay that event.
    // Use Urdu locale immediately and select an Urdu voice when already available.
    synth.getVoices();
    speakNow();
  };
  const listen=(handler:(answer:string)=>void)=>{
    const C=(window as SpeechWindow).SpeechRecognition||(window as SpeechWindow).webkitSpeechRecognition;
    if(!C){setListening(false);setMessage("Is browser mein voice recognition supported nahi. Neeche diye gaye buttons ya form manually use karein.");return false;}
    try{
      const r=new C(); recognitionRef.current=r;
      r.lang="ur-PK"; r.interimResults=false; r.maxAlternatives=3;
      r.onresult=e=>{setListening(false);handler(e.results[0]?.[0]?.transcript?.trim()||"");};
      r.onerror=()=>{setListening(false);setMessage("Microphone allow karein. Agar voice kaam na kare to form manually fill kar sakte hain.");};
      r.onend=()=>setListening(false);
      r.start(); setListening(true); return true;
    }catch{
      setListening(false);setMessage("Microphone start nahi hua. Browser permission allow karein ya form manually fill karein.");return false;
    }
  };
  const askQuestion=(index:number, speakPrompt=true)=>{
    if(index>=questions.length){
      setFinished(true);setShowChoice(false);
      setMessage("آپ کی تفصیلات فارم میں درج کر دی گئی ہیں۔ براہِ کرم انہیں چیک کر لیں۔");
      speak("آپ کی معلومات فارم میں درج کر دی گئی ہیں۔ براہِ کرم انہیں چیک کر لیں، پھر واٹس ایپ پر اپنا آرڈر بھیج دیں۔");return;
    }
    const prompt=questions[index].prompt;
    setMessage(prompt);
    const onAnswer=(answer:string)=>{
      if(!answer){setMessage("Jawab samajh nahi aaya. Dobara koshish karein.");return;}
      const field=questions[index].key;
      // Fill the form immediately; do not make the customer wait for a Gemini API round-trip.
      if(index===0)props.setName(answer);
      if(index===1)props.setPhone(answer);
      if(index===2)props.setAddress(answer);
      if(index===3)props.setTransport(answer);
      const replies=[
        "Shukriya. Ab apna mobile number batayein.",
        "Shukriya. Ab apna mukammal pata batayein.",
        "Shukriya. Ab transport ka naam batayein.",
        "Shukriya. Aapki tamam details form mein bhar di gayi hain."
      ];
      const reply=replies[index];
      setMessage(reply);
      speak(reply,()=>window.setTimeout(()=>askQuestion(index+1),120));
    };    // Speak the question first; start listening only after the prompt finishes.
    // This avoids the microphone capturing the assistant's own voice.
    if(speakPrompt)speak(prompt,()=>listen(onAnswer)); else listen(onAnswer);
  };
  const beginDetails=async()=>{
    setDeclined(false);setFinished(false);setShowChoice(false);
    // Explicitly request microphone permission from this user tap before voice capture.
    if(!navigator.mediaDevices?.getUserMedia){setMessage("Is browser mein microphone permission available nahi. Chrome mein website khol kar dobara koshish karein.");return;}
    try{
      // Speak synchronously from the visitor tap; browser autoplay policies may block
      // speech first requested after awaiting microphone permission.
      micReadyRef.current=false;
      promptFinishedRef.current=false;
      speak(questions[0].prompt,()=>{
        promptFinishedRef.current=true;
        if(micReadyRef.current)askQuestion(0,false);
      });
      const stream=await navigator.mediaDevices.getUserMedia({audio:true});
      stream.getTracks().forEach(track=>track.stop());
      setStarted(true);
      micReadyRef.current=true;
      if(promptFinishedRef.current)askQuestion(0,false);
    }catch(error){
      setStarted(false);
      const denied=error instanceof DOMException && (error.name==="NotAllowedError"||error.name==="PermissionDeniedError");
      setMessage(denied?"Microphone permission allow nahi hui. Browser site settings mein Microphone ko Allow karein, phir dobara tap karein.":"Microphone start nahi hua. Browser permission check karke dobara koshish karein.");
      setShowChoice(true);
    }
  };
  const decline=()=>{recognitionRef.current?.stop();setListening(false);setDeclined(true);setShowChoice(false);setMessage("Theek hai. Aap khud form fill kar sakte hain.");speak("ٹھیک ہے۔ آپ خود فارم پُر کر سکتے ہیں۔ اللہ حافظ۔");};
  useEffect(()=>{
    if("speechSynthesis" in window){
      // Warm up the speech service early so the first greeting is not delayed.
      window.speechSynthesis.getVoices();
      window.speechSynthesis.resume();
    }
    if(!props.active)return;
    if(props.page==="products" && pageRef.current!=="products" && !started && !declined){
      pageRef.current="products";
      setShowChoice(true);
      const greeting="السلام علیکم! کیٹلاگ میں خوش آمدید۔ کیا آپ چاہیں گے کہ میں آپ کا آرڈر فارم بھرنے میں مدد کروں؟";
      setMessage(greeting);
      setGreetingPlayed(false);
      // React effects are not user gestures; the visitor can tap the greeting control.
    }
    if(props.page==="cart" && pageRef.current!=="cart" && !started && !declined){
      pageRef.current="cart";
      setShowChoice(true);
      setGreetingPlayed(false);
      setMessage("آپ کا سامان کارٹ میں شامل ہو گیا ہے۔ کیا میں آپ کی مدد کروں؟ میری مدد کریں پر کلک کریں، میں آپ سے تمام تفصیلات پوچھوں گا۔");
    }
    if(props.page==="home"){pageRef.current="home";setShowChoice(false);}
  },[props.active,props.page]);
  useEffect(()=>()=>{recognitionRef.current?.stop();},[]);
  if(!props.active || declined)return null;
  const buttonStyle={border:"1px solid #c7a56b",borderRadius:10,padding:"11px 15px",fontWeight:700,cursor:"pointer",background:"#fff",color:"#172b42",fontSize:14} as const;
  return <section className="order-voice-assistant" aria-label="Roman Urdu voice order assistant">
    <div className="order-voice-copy"><span><Volume2 size={16}/> ROMAN URDU VOICE ASSISTANT</span><p>{message}</p><small>Jawabat checkout form mein fill honge. Aap har detail manually edit bhi kar sakte hain.</small></div>
    <div className="order-voice-actions">
      {showChoice && <><button type="button" style={buttonStyle} onClick={()=>{if(!greetingPlayed){speak(message);setGreetingPlayed(true);}}}><Volume2 size={16}/> Greeting sunen</button><button type="button" style={buttonStyle} onClick={()=>beginDetails()}><Mic size={16}/> Meri madad karein</button><button type="button" style={buttonStyle} onClick={decline}>Nahi, main khud bharunga</button></>}
      {started && !finished && !listening && <button type="button" style={buttonStyle} onClick={()=>{const idx=questions.findIndex(q=>q.prompt===message);askQuestion(Math.max(0,idx));}}><Mic size={16}/> Dobara bolne ke liye tap karein</button>}
      {listening && <button type="button" className="order-voice-stop" onClick={()=>{recognitionRef.current?.stop();setListening(false);}}><MicOff size={16}/> Stop</button>}
      {finished && <button type="button" style={buttonStyle} onClick={()=>beginDetails()}>Dobara shuru karein</button>}
    </div>
  </section>;
}
