import { useState } from 'react';
import { BottomNav } from '@/components/BottomNav';
import { Dashboard } from '@/screens/Dashboard';
import { ToolsScreen } from '@/screens/ToolsScreen';
import { ChatScreen } from '@/screens/ChatScreen';
import { ImageScreen } from '@/screens/ImageScreen';
import { PhotoScreen } from '@/screens/PhotoScreen';
import { WriterScreen } from '@/screens/WriterScreen';
import { TranslatorScreen } from '@/screens/TranslatorScreen';
import { PdfScreen } from '@/screens/PdfScreen';
import { VoiceScreen } from '@/screens/VoiceScreen';
import { VideoScreen } from '@/screens/VideoScreen';
import { PremiumScreen } from '@/screens/PremiumScreen';
import { ProfileScreen } from '@/screens/ProfileScreen';
import { AdminScreen } from '@/screens/AdminScreen';
import { SettingsScreen } from '@/screens/SettingsScreen';
import type { Screen } from '@/lib/types';

function App() {
  const [screen, setScreen] = useState<Screen>('dashboard');

  const home = screen === 'dashboard';

  const backToHome = () => setScreen('dashboard');

  const toolScreens: Record<string, React.ReactNode> = {
    chat: <ChatScreen onBack={backToHome} />,
    image: <ImageScreen onBack={backToHome} />,
    photo: <PhotoScreen onBack={backToHome} />,
    writer: <WriterScreen onBack={backToHome} />,
    translator: <TranslatorScreen onBack={backToHome} />,
    pdf: <PdfScreen onBack={backToHome} />,
    voice: <VoiceScreen onBack={backToHome} />,
    video: <VideoScreen onBack={backToHome} />,
  };

  let content: React.ReactNode;
  if (home) content = <Dashboard onNavigate={setScreen} />;
  else if (screen === 'tools') content = <ToolsScreen onNavigate={setScreen} />;
  else if (screen === 'premium') content = <PremiumScreen onBack={backToHome} />;
  else if (screen === 'profile') content = <ProfileScreen onNavigate={setScreen} />;
  else if (screen === 'admin') content = <AdminScreen onBack={() => setScreen('profile')} />;
  else if (screen === 'settings') content = <SettingsScreen onBack={() => setScreen('profile')} />;
  else content = toolScreens[screen] ?? <Dashboard onNavigate={setScreen} />;

  return (
    <div className="mx-auto flex h-screen max-w-md flex-col overflow-hidden bg-neutral-100 shadow-2xl sm:my-0">
      <main className="flex-1 overflow-y-auto">{content}</main>
      <BottomNav current={screen} onNavigate={setScreen} />
    </div>
  );
}

export default App;
