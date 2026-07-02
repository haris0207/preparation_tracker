import './globals.css';
import Sidebar from '@/components/Sidebar';

export const metadata = {
  title: 'Project GATE 2027',
  description: 'GATE CS preparation tracker — study blocks, progress, and revision management',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="dark">
      <head>
        <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />
      </head>
      <body className="bg-background text-on-surface font-body-md antialiased min-h-screen">
        <div className="flex min-h-screen">
          <Sidebar />
          {/* Main content wrapper matches Stitch spacing */}
          <div className="flex-1 md:ml-[220px] flex flex-col min-h-screen">
            {/* Top Bar spacing */}
            <header className="flex justify-between items-center px-4 md:px-12 h-16 w-full bg-transparent z-40 sticky top-0 backdrop-blur-sm">
              <div className="font-headline-sm text-headline-sm font-bold tracking-tight text-on-surface md:hidden">
                GATE 2027
              </div>
              <div className="hidden md:block"></div>
              <div className="flex items-center gap-4 text-on-surface-variant">
                <button className="hover:text-primary transition-colors cursor-pointer active:opacity-70 p-2 rounded-full hover:bg-white/5">
                  <span className="material-symbols-outlined">notifications</span>
                </button>
                <button className="hover:text-primary transition-colors cursor-pointer active:opacity-70 p-2 rounded-full hover:bg-white/5">
                  <span className="material-symbols-outlined">dark_mode</span>
                </button>
                <button className="hover:text-primary transition-colors cursor-pointer active:opacity-70 p-2 rounded-full hover:bg-white/5">
                  <span className="material-symbols-outlined">account_circle</span>
                </button>
              </div>
            </header>
            <main className="flex-1 p-4 md:p-12 max-w-[1200px] w-full mx-auto">
              {children}
            </main>
          </div>
        </div>
      </body>
    </html>
  );
}
