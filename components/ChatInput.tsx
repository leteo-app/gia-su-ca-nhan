
import React, { useState, useRef, ChangeEvent, KeyboardEvent, ClipboardEvent } from 'react';
import { PaperclipIcon, SendIcon, XIcon, FileIcon } from './IconComponents';

interface ChatInputProps {
  onSendMessage: (text: string, files: File[]) => void;
  isLoading: boolean;
}

interface AttachedFile {
    file: File;
    previewUrl: string | null;
}

export const ChatInput: React.FC<ChatInputProps & { theme?: string }> = ({ onSendMessage, isLoading, theme = 'light' }) => {
  const [text, setText] = useState('');
  const [attachedFiles, setAttachedFiles] = useState<AttachedFile[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFiles = async (files: FileList | File[]) => {
    const newAttachedFiles: AttachedFile[] = [];
    
    for (const file of Array.from(files)) {
        let previewUrl: string | null = null;
        if (file.type.startsWith('image/')) {
            previewUrl = await new Promise<string>((resolve) => {
                const reader = new FileReader();
                reader.onloadend = () => resolve(reader.result as string);
                reader.readAsDataURL(file);
            });
        }
        newAttachedFiles.push({ file, previewUrl });
    }
    
    setAttachedFiles(prev => [...prev, ...newAttachedFiles]);
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files && files.length > 0) {
      processFiles(files);
    }
    // Reset value để có thể chọn lại cùng một tệp nếu cần
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handlePaste = (event: ClipboardEvent<HTMLTextAreaElement>) => {
    const items = event.clipboardData.items;
    const pastedFiles: File[] = [];
    for (let i = 0; i < items.length; i++) {
        if (items[i].kind === 'file') {
            const file = items[i].getAsFile();
            if (file) pastedFiles.push(file);
        }
    }
    if (pastedFiles.length > 0) {
        event.preventDefault();
        processFiles(pastedFiles);
    }
  };

  const removeFile = (index: number) => {
    setAttachedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleSend = () => {
    if ((text.trim() || attachedFiles.length > 0) && !isLoading) {
      onSendMessage(text, attachedFiles.map(af => af.file));
      setText('');
      setAttachedFiles([]);
    }
  };

  const handleKeyPress = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleSend();
    }
  };

  const getInputBgClass = () => {
    switch (theme) {
      case 'dark': return 'bg-gray-800 border-gray-700 text-white focus-within:border-blue-500 focus-within:ring-blue-900/30';
      case 'sepia': return 'bg-[#efe6d1] border-[#d3c1a5] text-[#5b4636] focus-within:border-[#b8a07e] focus-within:ring-[#d3c1a5]/30';
      default: return 'bg-white border-gray-100 text-gray-800 focus-within:border-blue-400 focus-within:ring-blue-50';
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-2">
       {attachedFiles.length > 0 && (
          <div className="flex gap-3 overflow-x-auto pb-4 mb-2 no-scrollbar animate-in slide-in-from-bottom-2 duration-300">
              {attachedFiles.map((af, idx) => (
                <div key={idx} className={`relative shrink-0 w-32 border-2 rounded-2xl p-2 shadow-md transition-colors ${
                  theme === 'dark' ? 'bg-gray-800 border-gray-700' : theme === 'sepia' ? 'bg-[#efe6d1] border-[#d3c1a5]' : 'bg-white border-blue-100'
                }`}>
                    <div className="flex flex-col items-center justify-center h-full">
                        {af.previewUrl ? (
                            <img src={af.previewUrl} alt="Preview" className="rounded-xl object-cover h-20 w-full border border-gray-100" />
                        ) : (
                            <div className="flex flex-col items-center p-1 text-center">
                                <div className={`${theme === 'dark' ? 'bg-gray-700' : 'bg-blue-50'} p-2 rounded-lg mb-1`}>
                                    <FileIcon className={`w-8 h-8 ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`} />
                                </div>
                                <span className={`text-[10px] font-bold truncate w-full px-1 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>{af.file.name}</span>
                            </div>
                        )}
                    </div>
                    <button 
                        onClick={() => removeFile(idx)} 
                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-lg hover:bg-red-600 active:scale-90 transition-all border-2 border-white"
                        title="Xóa tệp"
                    >
                        <XIcon className="w-3.5 h-3.5" />
                    </button>
                </div>
              ))}
          </div>
        )}
      <div className={`flex items-end rounded-[2rem] p-3 border-2 shadow-xl transition-all duration-200 ${getInputBgClass()}`}>
        <button
          onClick={() => fileInputRef.current?.click()}
          className={`p-3 rounded-full transition-all active:scale-90 ${
            theme === 'dark' ? 'text-gray-500 hover:text-blue-400 hover:bg-gray-700' : 'text-gray-400 hover:text-blue-500 hover:bg-blue-50'
          }`}
          title="Đính kèm tệp (Ảnh, PDF, Word...)"
        >
          <PaperclipIcon className="w-6 h-6" />
        </button>
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          className="hidden"
          multiple
          accept="image/*, application/pdf, application/msword, application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        />
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyPress={handleKeyPress}
          onPaste={handlePaste}
          placeholder="Bạn hãy giải giúp mình bài này với..."
          className="flex-1 bg-transparent border-none focus:ring-0 resize-none p-2 text-lg outline-none placeholder:text-gray-400"
          rows={1}
          style={{maxHeight: '150px'}}
        />
        <button
          onClick={handleSend}
          disabled={isLoading || (!text.trim() && attachedFiles.length === 0)}
          className={`p-3 rounded-full text-white shadow-lg transition-all active:scale-90 disabled:scale-100 ${
            isLoading || (!text.trim() && attachedFiles.length === 0) 
              ? 'bg-gray-200 cursor-not-allowed text-gray-400 shadow-none' 
              : 'bg-blue-500 hover:bg-blue-600 hover:shadow-blue-200'
          }`}
          title="Gửi cho mình"
        >
          <SendIcon className="w-7 h-7" />
        </button>
      </div>
    </div>
  );
};
