import Navbar from './Navbar';
import BottomNav from './BottomNav';

export default function Layout({ children, bottomPadding = 'pb-24 md:pb-12' }) {
  return (
    <div className={`min-h-screen flex flex-col ${bottomPadding}`}>
      <Navbar />
      {children}
      <BottomNav />
    </div>
  );
}
