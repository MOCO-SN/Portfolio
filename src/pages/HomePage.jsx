import { useEffect, useState } from 'react';
import '../styles/portfolio.css';
import { saveClientInfo } from '../services/visitorTracker';
import LocationModal from '../components/portfolio/LocationModal';
import NotificationOverlay from '../components/portfolio/NotificationOverlay';
import ScrollProgress from '../components/portfolio/ScrollProgress';
import Navbar from '../components/portfolio/Navbar';
import HomeSection from '../components/portfolio/HomeSection';
import AboutSection from '../components/portfolio/AboutSection';
import EducationSkillsSection from '../components/portfolio/EducationSkillsSection';
import CertificationsSection from '../components/portfolio/CertificationsSection';
import SupportedSection from '../components/portfolio/SupportedSection';
import ProjectsSection from '../components/portfolio/ProjectsSection';
import PhotosSection from '../components/portfolio/PhotosSection';
import BlogsSection from '../components/portfolio/BlogsSection';
import LinksSection from '../components/portfolio/LinksSection';

export default function HomePage() {
  const [showNotice, setShowNotice] = useState(true);
  const [showLocationModal, setShowLocationModal] = useState(true);

  useEffect(() => {
    document.title =
      'Sachin Patel | Software Developer & Electronics Engineer Portfolio';
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'F12' || e.keyCode === 123) {
        e.preventDefault();
      }
      if (e.ctrlKey && e.shiftKey && ['I', 'C', 'J'].includes(e.key)) {
        e.preventDefault();
      }
      if (e.ctrlKey && e.key === 'U') {
        e.preventDefault();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleAllowLocation = async () => {
    setShowLocationModal(false);
    await saveClientInfo(true);
  };

  const handleDenyLocation = async () => {
    setShowLocationModal(false);
    await saveClientInfo(false);
  };

  return (
    <div
      className="portfolio-page"
      onContextMenu={(e) => e.preventDefault()}
    >
      <div className="website-content">
        <LocationModal
          isOpen={showLocationModal}
          onAllow={handleAllowLocation}
          onDeny={handleDenyLocation}
        />
        <NotificationOverlay
          isOpen={showNotice}
          onClose={() => setShowNotice(false)}
        />
        <ScrollProgress />
        <Navbar />
        <HomeSection />
        <AboutSection />
        <EducationSkillsSection />
        <CertificationsSection />
        <SupportedSection />
        <ProjectsSection />
        <PhotosSection />
        <BlogsSection />
        <LinksSection />
      </div>
    </div>
  );
}
