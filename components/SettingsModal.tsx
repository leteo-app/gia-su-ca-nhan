
import React from 'react';
import { XIcon, MonitorIcon, SmartphoneIcon, TabletIcon, CheckIcon } from './IconComponents';

export type DeviceMode = 'auto' | 'mobile' | 'tablet' | 'desktop';
export type FontSize = 'small' | 'medium' | 'large';
export type ThemeMode = 'light' | 'dark' | 'sepia';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  deviceMode: DeviceMode;
  setDeviceMode: (mode: DeviceMode) => void;
  fontSize: FontSize;
  setFontSize: (size: FontSize) => void;
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  deviceMode,
  setDeviceMode,
  fontSize,
  setFontSize,
  theme,
  setTheme,
}) => {
  if (!isOpen) return null;

  const deviceOptions = [
    { id: 'auto', label: 'Tự động', icon: <MonitorIcon className="w-5 h-5" /> },
    { id: 'mobile', label: 'Điện thoại', icon: <SmartphoneIcon className="w-5 h-5" /> },
    { id: 'tablet', label: 'Máy tính bảng', icon: <TabletIcon className="w-5 h-5" /> },
    { id: 'desktop', label: 'Máy tính/Laptop', icon: <MonitorIcon className="w-5 h-5" /> },
  ];

  const fontSizeOptions = [
    { id: 'small', label: 'Nhỏ', size: 'text-sm' },
    { id: 'medium', label: 'Vừa', size: 'text-base' },
    { id: 'large', label: 'Lớn', size: 'text-lg' },
  ];

  const themeOptions = [
    { id: 'light', label: 'Sáng', bg: 'bg-white', text: 'text-gray-900', border: 'border-gray-200' },
    { id: 'dark', label: 'Tối', bg: 'bg-gray-900', text: 'text-white', border: 'border-gray-700' },
    { id: 'sepia', label: 'Giấy cũ', bg: 'bg-[#f4ecd8]', text: 'text-[#5b4636]', border: 'border-[#d3c1a5]' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden transform animate-in zoom-in-95 duration-200">
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-6 flex justify-between items-center text-white">
          <h2 className="text-xl font-bold">Tùy chỉnh giao diện</h2>
          <button onClick={onClose} className="p-2 hover:bg-white/20 rounded-full transition-colors">
            <XIcon className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 space-y-8 overflow-y-auto max-h-[70vh]">
          {/* Device Mode */}
          <section className="space-y-3">
            <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider">Chế độ hiển thị (Thiết bị)</h3>
            <div className="grid grid-cols-2 gap-3">
              {deviceOptions.map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => setDeviceMode(opt.id as DeviceMode)}
                  className={`flex items-center gap-3 p-3 rounded-xl border-2 transition-all ${
                    deviceMode === opt.id
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-gray-100 hover:border-gray-200 text-gray-600'
                  }`}
                >
                  {opt.icon}
                  <span className="text-sm font-bold">{opt.label}</span>
                  {deviceMode === opt.id && <CheckIcon className="w-4 h-4 ml-auto" />}
                </button>
              ))}
            </div>
          </section>

          {/* Font Size */}
          <section className="space-y-3">
            <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider">Cỡ chữ hiển thị</h3>
            <div className="flex bg-gray-100 p-1 rounded-xl">
              {fontSizeOptions.map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => setFontSize(opt.id as FontSize)}
                  className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${
                    fontSize === opt.id
                      ? 'bg-white shadow-sm text-blue-600'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </section>

          {/* Theme */}
          <section className="space-y-3">
            <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider">Chủ đề màu sắc</h3>
            <div className="grid grid-cols-3 gap-3">
              {themeOptions.map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => setTheme(opt.id as ThemeMode)}
                  className={`flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all ${
                    theme === opt.id
                      ? 'border-blue-500 ring-2 ring-blue-100'
                      : 'border-gray-100 hover:border-gray-200'
                  }`}
                >
                  <div className={`w-full h-12 rounded-lg ${opt.bg} ${opt.border} border shadow-inner flex items-center justify-center`}>
                    <span className={`${opt.text} text-xs font-bold`}>Aa</span>
                  </div>
                  <span className="text-xs font-bold text-gray-600">{opt.label}</span>
                </button>
              ))}
            </div>
          </section>
        </div>

        <div className="p-6 bg-gray-50 border-t border-gray-100 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-full font-bold shadow-lg hover:shadow-blue-200 transition-all active:scale-95"
          >
            Hoàn tất
          </button>
        </div>
      </div>
    </div>
  );
};
