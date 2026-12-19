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
        ||voices.find(v=>/google/i.test(v.name)&&v.lang.toLowerCase()==="hi-in")
        ||voices.find(v=>v.lang.toLowerCase()==="hi-in");
      if(voice){u.voice=voice;u.lang=voice.lang;} else u.lang="ur-PK";
      u.rate=0.96; u.pitch=1; u.volume=1;
      if(onEnd)u.onend=onEnd;
      synth.speak(u);
    };
    if(synth.getVoices().length)speakNow();
    else {
      let done=false;
      const fallback=window.setTimeout(()=>{if(!done){done=true;speakNow();}},1200);
      synth.onvoiceschanged=()=>{if(!done){done=true;window.clearTimeout(fallback);synth.onvoiceschanged=null;speakNow();}};
    }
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
  const askQuestion=(index:number,fromClick=false)=>{
    if(index>=questions.length){
      setFinished(true);setShowChoice(false);
      setMessage("آپ کی تفصیلات فارم میں درج کر دی گئی ہیں۔ براہِ کرم انہیں چیک کر لیں۔");
      speak("آپ کی معلومات فارم میں درج کر دی گئی ہیں۔ براہِ کرم انہیں چیک کر لیں، پھر واٹس ایپ پر اپنا آرڈر بھیج دیں۔");return;
    }
    const prompt=questions[index].prompt;
    setMessage(prompt);
    const onAnswer=(answer:string)=>{
      if(!answer){setMessage("Jawab samajh nahi aaya. Dobara koshish karein.");return;}
      if(index===0)props.setName(answer);
      if(index===1)props.setPhone(answer);
      if(index===2)props.setAddress(answer);
      if(index===3)props.setTransport(answer);
      window.setTimeout(()=>askQuestion(index+1),350);
    };
    if(fromClick){
      listen(onAnswer);
      speak(prompt);
    } else speak(prompt,()=>listen(onAnswer));
  };
  const beginDetails=(fromClick=true)=>{setDeclined(false);setFinished(false);setStarted(true);setShowChoice(false);askQuestion(0,fromClick);};
  const decline=()=>{recognitionRef.current?.stop();setListening(false);setDeclined(true);setShowChoice(false);setMessage("Theek hai. Aap khud form fill kar sakte hain.");speak("ٹھیک ہے۔ آپ خود فارم پُر کر سکتے ہیں۔ اللہ حافظ۔");};
  useEffect(()=>{
    if(!props.active)return;
    if(props.page==="products" && pageRef.current!=="products" && !started && !declined){
      pageRef.current="products";setShowChoice(true);
      const prompt="السلام علیکم! کیا آپ چاہیں گے کہ میں آپ کا آرڈر فارم بھرنے میں مدد کروں؟ جی یا نہیں بتائیے۔";
      setMessage(prompt);
      speak(prompt,()=>listen(answer=>{
        const normalized=answer.toLowerCase();
        if(/nahi|nahin|no|khud|نہیں/.test(normalized))decline();
        else if(/haan|han|ji|yes|جی|ہاں/.test(normalized))beginDetails(false);
        else {setMessage("Maazrat, samajh nahi aaya. Neeche Ji ya Nahi ka button dabayein.");setShowChoice(true);}
      }));
    }
    if(props.page==="home"){pageRef.current="home";setShowChoice(false);}
  },[props.active,props.page]);
  useEffect(()=>()=>{recognitionRef.current?.stop();if("speechSynthesis" in window)window.speechSynthesis.cancel();},[]);
  if(!props.active || declined)return null;
  const buttonStyle={border:"1px solid #c7a56b",borderRadius:10,padding:"11px 15px",fontWeight:700,cursor:"pointer",background:"#fff",color:"#172b42",fontSize:14} as const;
  return <section className="order-voice-assistant" aria-label="Roman Urdu voice order assistant">
    <div className="order-voice-copy"><span><Volume2 size={16}/> ROMAN URDU VOICE ASSISTANT</span><p>{message}</p><small>Jawabat checkout form mein fill honge. Aap har detail manually edit bhi kar sakte hain.</small></div>
    <div className="order-voice-actions">
      {showChoice && <><button type="button" style={buttonStyle} onClick={()=>beginDetails(true)}><Mic size={16}/> Ji, madad karein</button><button type="button" style={buttonStyle} onClick={decline}>Nahi, main khud bharunga</button></>}
      {started && !finished && !listening && <button type="button" style={buttonStyle} onClick={()=>{const idx=questions.findIndex(q=>q.prompt===message);askQuestion(Math.max(0,idx),true);}}><Mic size={16}/> Dobara bolne ke liye tap karein</button>}
      {listening && <button type="button" className="order-voice-stop" onClick={()=>{recognitionRef.current?.stop();setListening(false);}}><MicOff size={16}/> Stop</button>}
      {finished && <button type="button" style={buttonStyle} onClick={()=>beginDetails(true)}>Dobara shuru karein</button>}
    </div>
  </section>;
}
