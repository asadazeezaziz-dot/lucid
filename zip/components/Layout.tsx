
import React from 'react';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen w-full flex justify-center bg-white md:bg-[#fcfcfc] selection:bg-black selection:text-white">
      {/* 
        Responsive container: 
        - Edge-to-edge on mobile
        - Elegant centered column (max-w-xl) on desktop for better readability
      */}
      <div className="relative w-full md:max-w-xl h-screen bg-white flex flex-col md:border-x md:border-gray-100 transition-all duration-300">
        <div className="flex-1 w-full bg-white relative flex flex-col overflow-hidden">
          {children}
        </div>
      </div>
    </div>
  );
};

export default Layout;
