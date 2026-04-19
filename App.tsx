
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Header } from './components/Header';
import { ChatInput } from './components/ChatInput';
import { ChatMessage } from './components/ChatMessage';
import { Spinner } from './components/Spinner';
import { AppFooter } from './components/AppFooter';
import { WordIcon } from './components/IconComponents';
import { SettingsModal, type DeviceMode, type FontSize, type ThemeMode } from './components/SettingsModal';
import { type Message, Role, type ContentPart } from './types';
import { generateResponse } from './services/geminiService';
import { readFileContent } from './services/fileReaderService';
import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType } from 'docx';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: Role.MODEL,
      parts: [{ text: "Chào mừng bạn! Mình là Gia sư cá nhân, rất vui được đồng hành cùng bạn chinh phục mọi kiến thức. Mình có thể giúp bạn học tập tốt hơn. Để mình hỗ trợ tốt nhất, bạn hãy cho mình biết bạn tên là gì và đang học lớp mấy nhé? 😊" }],
    },
  ]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  
  // Display Settings
  const [deviceMode, setDeviceMode] = useState<DeviceMode>('auto');
  const [fontSize, setFontSize] = useState<FontSize>('medium');
  const [theme, setTheme] = useState<ThemeMode>('light');

  const chatContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTo({
        top: chatContainerRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
    if ((window as any).MathJax?.typesetPromise) {
      (window as any).MathJax.typesetPromise();
    }
  }, [messages, isLoading]);

  const handleSendMessage = useCallback(async (text: string, files: File[]) => {
    if (!text.trim() && files.length === 0) return;

    setIsLoading(true);
    
    // Tạo phần tin nhắn hiển thị cho User
    const uiParts: ContentPart[] = [];
    if (text.trim()) uiParts.push({ text: text.trim() });
    
    // Phần nội dung gửi cho API (bao gồm text tệp đã trích xuất)
    const apiParts: ContentPart[] = [];
    if (text.trim()) apiParts.push({ text: text.trim() });

    try {
        const fileProcessingPromises = files.map(async (file) => {
            if (file.type.startsWith('image/')) {
                const base64Image = await new Promise<string>((resolve, reject) => {
                    const reader = new FileReader();
                    reader.readAsDataURL(file);
                    reader.onload = () => resolve((reader.result as string).split(',')[1]);
                    reader.onerror = error => reject(error);
                });

                const imagePart = {
                    inlineData: { mimeType: file.type, data: base64Image }
                };
                uiParts.push(imagePart);
                apiParts.push(imagePart);
            } else {
                // Hiển thị tên tệp trên UI
                uiParts.push({ text: `\n\n📄 *Mình đang xem tệp: ${file.name}*` });
                
                // Trích xuất nội dung văn bản cho API
                try {
                    const content = await readFileContent(file);
                    apiParts.push({ text: `\n\n[Dữ liệu từ tệp "${file.name}"]\n\n${content}\n\n[Hết nội dung tệp]` });
                } catch (err) {
                    console.error(`Error reading ${file.name}:`, err);
                    apiParts.push({ text: `\n\n[Lỗi: Không thể đọc nội dung tệp "${file.name}"]` });
                }
            }
        });

        await Promise.all(fileProcessingPromises);

        const newUserMessage: Message = {
            role: Role.USER,
            parts: uiParts,
        };
        
        const apiUserMessage: Message = {
            role: Role.USER,
            parts: apiParts,
        };

        setMessages(prev => [...prev, newUserMessage]);
        
        const botResponse = await generateResponse(messages, apiUserMessage);
        setMessages(prev => [...prev, botResponse]);

    } catch (error) {
        console.error('Error processing message:', error);
        const errorMessage: Message = {
            role: Role.MODEL,
            parts: [{ text: `Có lỗi xảy ra khi mình xử lý yêu cầu của bạn. Bạn thử gửi lại tệp hoặc nhắn lại cho mình nhé!` }],
        };
        setMessages(prev => [...prev, errorMessage]);
    } finally {
        setIsLoading(false);
    }
  }, [messages]);

  const handleExportWord = async () => {
    if (messages.length === 0) return;
    setIsExporting(true);

    try {
      const docChildren = [
        new Paragraph({
          text: "Nội dung cuộc trò chuyện với Gia sư cá nhân",
          heading: HeadingLevel.HEADING_1,
          alignment: AlignmentType.CENTER,
          spacing: { after: 400 },
        }),
      ];

      messages.forEach((msg) => {
        const roleText = msg.role === Role.USER ? "Bạn:" : "Gia sư:";
        docChildren.push(
          new Paragraph({
            children: [
              new TextRun({
                text: roleText,
                bold: true,
                color: msg.role === Role.USER ? "4F46E5" : "2563EB",
                size: 28,
              }),
            ],
            spacing: { before: 200 },
          })
        );

        msg.parts.forEach((part) => {
          if ('text' in part) {
            const lines = part.text.split('\n');
            lines.forEach(line => {
              if (line.trim()) {
                docChildren.push(
                  new Paragraph({
                    children: [new TextRun({ text: line, size: 24 })],
                    spacing: { after: 120 },
                  })
                );
              }
            });
          } else {
            docChildren.push(
              new Paragraph({
                children: [new TextRun({ text: "[Hình ảnh/Tệp đính kèm]", italics: true, color: "94A3B8" })],
              })
            );
          }
        });
      });

      const doc = new Document({
        sections: [{ children: docChildren }],
      });

      const blob = await Packer.toBlob(doc);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `CuocTroChuyen_GiaSuCaNhan_${new Date().toLocaleDateString('vi-VN').replace(/\//g, '-')}.docx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Export Word error:", error);
      alert("Có lỗi xảy ra khi xuất file Word. Vui lòng thử lại!");
    } finally {
      setIsExporting(false);
    }
  };


  const getDeviceWidthClass = () => {
    switch (deviceMode) {
      case 'mobile': return 'max-w-[375px] border-x border-gray-200 shadow-2xl';
      case 'tablet': return 'max-w-[768px] border-x border-gray-200 shadow-2xl';
      case 'desktop': return 'max-w-[1280px]';
      default: return 'max-w-6xl';
    }
  };

  const getFontSizeClass = () => {
    switch (fontSize) {
      case 'small': return 'text-sm';
      case 'large': return 'text-xl';
      default: return 'text-base';
    }
  };

  const getThemeClasses = () => {
    switch (theme) {
      case 'dark': return 'bg-gray-900 text-gray-100';
      case 'sepia': return 'bg-[#f4ecd8] text-[#5b4636]';
      default: return 'bg-[#f8fafc] text-gray-800';
    }
  };

  const getChatBgClass = () => {
    switch (theme) {
      case 'dark': return 'bg-gray-800/50';
      case 'sepia': return 'bg-[#efe6d1]/50';
      default: return 'bg-white/50';
    }
  };

  return (
    <div className={`flex flex-col h-screen font-serif transition-colors duration-300 ${getThemeClasses()}`}>
      <Header onOpenSettings={() => setIsSettingsOpen(true)} />
      
      {/* Global Actions Bar */}
      <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : theme === 'sepia' ? 'bg-[#efe6d1] border-[#d3c1a5]' : 'bg-white border-gray-100'} border-b px-4 py-2 flex justify-end transition-colors`}>
        <button 
          onClick={handleExportWord}
          disabled={isExporting || messages.length <= 1}
          className="flex items-center gap-2 px-4 py-1.5 bg-green-500 hover:bg-green-600 disabled:bg-gray-200 text-white rounded-full text-sm font-bold shadow-md hover:shadow-green-100 transition-all active:scale-95"
        >
          {isExporting ? <Spinner /> : <WordIcon className="w-4 h-4" />}
          {isExporting ? 'Đang xuất...' : 'Xuất Word (.docx)'}
        </button>
      </div>

      <main ref={chatContainerRef} className={`flex-1 overflow-y-auto p-4 md:p-8 space-y-8 scroll-smooth flex flex-col items-center ${getThemeClasses()}`}>
        <div className={`${getDeviceWidthClass()} ${getFontSizeClass()} space-y-8 w-full transition-all duration-500 bg-inherit min-h-full p-2 rounded-xl`}>
            {messages.map((msg, index) => (
            <ChatMessage key={index} message={msg} theme={theme} />
            ))}
            {isLoading && (
            <div className="flex justify-start animate-in fade-in duration-300">
                <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : theme === 'sepia' ? 'bg-[#efe6d1] border-[#d3c1a5]' : 'bg-white border-blue-50'} border-2 rounded-2xl rounded-tl-none p-5 shadow-lg`}>
                    <div className="flex items-center space-x-3">
                        <span className="text-sm font-bold text-blue-500 animate-pulse">Gia sư đang suy nghĩ</span>
                        <Spinner />
                    </div>
                </div>
            </div>
            )}
        </div>
      </main>
      <footer className={`${theme === 'dark' ? 'bg-gray-900/80 border-gray-800' : theme === 'sepia' ? 'bg-[#f4ecd8]/80 border-[#d3c1a5]' : 'bg-white/80 border-gray-100'} backdrop-blur-md border-t sticky bottom-0 z-10 pb-safe transition-colors`}>
        <div className="p-4 md:p-6">
          <ChatInput onSendMessage={handleSendMessage} isLoading={isLoading} theme={theme} />
        </div>
        <AppFooter theme={theme} />
      </footer>

      <SettingsModal 
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        deviceMode={deviceMode}
        setDeviceMode={setDeviceMode}
        fontSize={fontSize}
        setFontSize={setFontSize}
        theme={theme}
        setTheme={setTheme}
      />
    </div>
  );
};

export default App;
