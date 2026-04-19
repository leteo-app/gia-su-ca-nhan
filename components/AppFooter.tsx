
import React from 'react';

export const AppFooter: React.FC<{ theme?: string }> = ({ theme = 'light' }) => {
  return (
    <div className="text-center pb-4 pt-1 px-4 bg-transparent">
      <p className={`text-[10px] md:text-xs font-bold tracking-widest uppercase ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`}>
        HỌC TẬP CÙNG GIA SƯ CÁ NHÂN
      </p>
    </div>
  );
};
