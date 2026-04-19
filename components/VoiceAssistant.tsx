
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import { decode, decodeAudioData, createPcmBlob } from '../utils/audioUtils';

const VoiceAssistant: React.FC = () => {
  const [isActive, setIsActive] = useState(false);
  const [transcription, setTranscription] = useState<string[]>([]);
  const [currentThought, setCurrentThought] = useState('');
  
  const audioContextRef = useRef<{ input: AudioContext; output: AudioContext } | null>(null);
  const sessionRef = useRef<any>(null);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const nextStartTimeRef = useRef(0);
  const streamRef = useRef<MediaStream | null>(null);

  const cleanup = useCallback(() => {
    if (sessionRef.current) {
      sessionRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    sourcesRef.current.forEach(source => source.stop());
    sourcesRef.current.clear();
    setIsActive(false);
  }, []);

  const startAssistant = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const inputCtx = new AudioContext({ sampleRate: 16000 });
      const outputCtx = new AudioContext({ sampleRate: 24000 });
      audioContextRef.current = { input: inputCtx, output: outputCtx };

      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } },
          },
          systemInstruction: 'Bạn là một trợ lý học tập thông minh người Việt Nam, tên là Gia sư cá nhân. Hãy trả lời thân thiện, ngắn gọn và hữu ích bằng tiếng Việt. Luôn xưng "mình" và gọi học sinh là "bạn".',
          inputAudioTranscription: {},
          outputAudioTranscription: {}
        },
        callbacks: {
          onopen: () => {
            setIsActive(true);
            const source = inputCtx.createMediaStreamSource(stream);
            const scriptProcessor = inputCtx.createScriptProcessor(4096, 1, 1);
            
            scriptProcessor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const pcmBlob = createPcmBlob(inputData);
              sessionPromise.then(session => {
                session.sendRealtimeInput({ media: pcmBlob });
              });
            };

            source.connect(scriptProcessor);
            scriptProcessor.connect(inputCtx.destination);
          },
          onmessage: async (message: LiveServerMessage) => {
            if (message.serverContent?.inputTranscription) {
              const text = message.serverContent.inputTranscription.text;
              setCurrentThought(prev => prev + text);
            }
            if (message.serverContent?.outputTranscription) {
              const text = message.serverContent.outputTranscription.text;
              setCurrentThought(prev => prev + text);
            }
            if (message.serverContent?.turnComplete) {
              setTranscription(prev => [...prev, currentThought]);
              setCurrentThought('');
            }

            const audioData = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (audioData && audioContextRef.current) {
              const { output } = audioContextRef.current;
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, output.currentTime);
              
              const buffer = await decodeAudioData(decode(audioData), output, 24000, 1);
              const source = output.createBufferSource();
              source.buffer = buffer;
              source.connect(output.destination);
              source.addEventListener('ended', () => sourcesRef.current.delete(source));
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += buffer.duration;
              sourcesRef.current.add(source);
            }

            if (message.serverContent?.interrupted) {
              sourcesRef.current.forEach(s => s.stop());
              sourcesRef.current.clear();
              nextStartTimeRef.current = 0;
            }
          },
          onerror: (e) => {
            console.error('Live API Error:', e);
            cleanup();
          },
          onclose: () => {
            cleanup();
          }
        }
      });

      sessionRef.current = await sessionPromise;
    } catch (err) {
      console.error('Failed to start voice assistant:', err);
      alert('Không thể truy cập microphone hoặc khởi tạo trợ lý.');
    }
  };

  useEffect(() => {
    return () => cleanup();
  }, [cleanup]);

  return (
    <div className="h-full flex flex-col items-center justify-center p-6 bg-slate-950 overflow-hidden relative">
      <div className="absolute inset-0 flex items-center justify-center opacity-20 pointer-events-none">
        <div className={`w-[500px] h-[500px] rounded-full bg-indigo-500/30 blur-[100px] transition-transform duration-1000 ${isActive ? 'scale-125 animate-pulse' : 'scale-75'}`} />
      </div>

      <div className="z-10 text-center space-y-8 max-w-2xl w-full">
        <div>
          <h2 className="text-4xl font-bold mb-4">Gia sư cá nhân (Giọng Nói)</h2>
          <p className="text-slate-400">Trò chuyện trực tiếp với mình qua microphone của bạn.</p>
        </div>

        <div className="relative flex items-center justify-center py-20">
          <div className={`
            w-48 h-48 rounded-full flex items-center justify-center transition-all duration-500 shadow-2xl
            ${isActive ? 'bg-indigo-600 scale-110 shadow-indigo-500/50' : 'bg-slate-800 shadow-black/50'}
          `}>
            {isActive ? (
              <div className="flex items-center space-x-1">
                {[...Array(5)].map((_, i) => (
                  <div 
                    key={i} 
                    className="w-1.5 h-8 bg-white rounded-full animate-wave"
                    style={{ animationDelay: `${i * 0.1}s` }}
                  />
                ))}
              </div>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
              </svg>
            )}
          </div>
          
          {isActive && (
            <div className="absolute -inset-4 border-2 border-indigo-500/30 rounded-full animate-ping pointer-events-none" />
          )}
        </div>

        <div className="flex flex-col items-center space-y-6">
          <button
            onClick={isActive ? cleanup : startAssistant}
            className={`
              px-10 py-4 rounded-full font-bold text-lg transition-all shadow-xl
              ${isActive ? 'bg-red-500 hover:bg-red-400 text-white' : 'bg-indigo-600 hover:bg-indigo-500 text-white'}
            `}
          >
            {isActive ? 'Dừng Trò Chuyện' : 'Bắt Đầu Trò Chuyện'}
          </button>

          <div className="w-full bg-slate-900/50 border border-slate-800 rounded-2xl p-6 min-h-[100px] flex flex-col justify-end text-left shadow-inner">
             {transcription.length === 0 && !currentThought ? (
               <p className="text-slate-500 italic text-center">Nội dung cuộc trò chuyện sẽ xuất hiện ở đây...</p>
             ) : (
               <div className="space-y-2">
                 {transcription.slice(-3).map((line, i) => (
                   <p key={i} className="text-slate-400 text-sm">{line}</p>
                 ))}
                 {currentThought && (
                   <p className="text-indigo-400 font-medium animate-pulse">{currentThought}</p>
                 )}
               </div>
             )}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes wave {
          0%, 100% { height: 10px; }
          50% { height: 40px; }
        }
        .animate-wave {
          animation: wave 1s infinite ease-in-out;
        }
      `}</style>
    </div>
  );
};

export default VoiceAssistant;
