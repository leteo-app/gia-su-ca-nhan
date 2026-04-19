
import React, { useState } from 'react';
import { GoogleGenAI } from "@google/genai";
import { GeneratedImage } from '../types';

const ImageCreator: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [images, setImages] = useState<GeneratedImage[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [aspectRatio, setAspectRatio] = useState('1:1');

  const handleGenerate = async () => {
    if (!prompt.trim() || isGenerating) return;

    setIsGenerating(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [{ text: prompt }]
        },
        config: {
          imageConfig: {
            aspectRatio: aspectRatio as any
          }
        }
      });

      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          const newImg: GeneratedImage = {
            id: Date.now().toString(),
            url: `data:image/png;base64,${part.inlineData.data}`,
            prompt: prompt,
            timestamp: new Date()
          };
          setImages(prev => [newImg, ...prev]);
        }
      }
      setPrompt('');
    } catch (error) {
      console.error('Image generation error:', error);
      alert('Không thể tạo hình ảnh. Vui lòng thử lại.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="h-full flex flex-col p-6 max-w-6xl mx-auto overflow-y-auto">
      <div className="mb-8">
        <h2 className="text-3xl font-bold mb-2">Tạo Hình Ảnh AI</h2>
        <p className="text-slate-400">Chuyển ý tưởng của bạn thành hình ảnh sống động trong giây lát.</p>
      </div>

      <div className="bg-slate-800/50 border border-slate-700 rounded-3xl p-6 mb-8 shadow-xl">
        <div className="flex flex-col space-y-4">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Mô tả hình ảnh bạn muốn tạo (Ví dụ: Một phi hành gia đang cưỡi ngựa trên mặt trăng, phong cách cyberpunk)..."
            className="w-full bg-slate-900 border border-slate-700 rounded-2xl px-5 py-4 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all min-h-[120px]"
          />
          
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center space-x-2">
              <span className="text-sm text-slate-400">Tỷ lệ khung hình:</span>
              <div className="flex bg-slate-900 rounded-xl p-1 border border-slate-700">
                {['1:1', '4:3', '16:9'].map(ratio => (
                  <button
                    key={ratio}
                    onClick={() => setAspectRatio(ratio)}
                    className={`px-4 py-1.5 rounded-lg text-sm transition-all ${aspectRatio === ratio ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'}`}
                  >
                    {ratio}
                  </button>
                ))}
              </div>
            </div>
            
            <button
              onClick={handleGenerate}
              disabled={!prompt.trim() || isGenerating}
              className={`
                px-8 py-3 rounded-xl font-bold transition-all flex items-center space-x-2
                ${prompt.trim() && !isGenerating 
                  ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/20' 
                  : 'bg-slate-700 text-slate-500 cursor-not-allowed'}
              `}
            >
              {isGenerating ? (
                <>
                  <svg className="animate-spin h-5 w-5 mr-3" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span>Đang tạo...</span>
                </>
              ) : (
                <>
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                  </svg>
                  <span>Tạo ngay</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {images.map((img) => (
          <div key={img.id} className="group relative bg-slate-800 rounded-3xl overflow-hidden border border-slate-700 shadow-lg hover:shadow-indigo-500/10 transition-all hover:-translate-y-1">
            <img src={img.url} alt={img.prompt} className="w-full h-auto aspect-square object-cover" />
            <div className="p-4">
              <p className="text-sm text-slate-300 line-clamp-2">{img.prompt}</p>
              <div className="mt-3 flex justify-between items-center">
                <span className="text-[10px] text-slate-500 uppercase font-bold">{img.timestamp.toLocaleDateString()}</span>
                <button 
                  onClick={() => {
                    const link = document.createElement('a');
                    link.href = img.url;
                    link.download = `ai-image-${img.id}.png`;
                    link.click();
                  }}
                  className="p-2 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors text-slate-300"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        ))}
        {images.length === 0 && !isGenerating && (
          <div className="col-span-full flex flex-col items-center justify-center py-20 text-slate-600">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-20 w-20 mb-4 opacity-20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <p className="text-lg">Chưa có hình ảnh nào được tạo</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ImageCreator;
