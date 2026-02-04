import { useState, useEffect, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  FaBars,
  FaTimes,
  FaHome,
  FaUser,
  FaLaptopCode,
  FaCogs,
  FaFile,
  FaEnvelope,
  FaWhatsapp,
  FaLinkedin,
  FaArrowRight,
} from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";
import settingData from "../../../data/setting.json";
import contactData from "../../../data/contact.json";

// Icon mapping
const navIconMap = {
  home: FaHome,
  user: FaUser,
  laptopCode: FaLaptopCode,
  cogs: FaCogs,
  file: FaFile,
  envelope: FaEnvelope
};

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const [hoveredItem, setHoveredItem] = useState(null);

  // Navigation items configuration from JSON
  const navItems = settingData.navigation.navItems.map(item => ({
    ...item,
    icon: navIconMap[item.icon] || FaHome
  }));

  useEffect(() => {
    const handleScroll = () => {
      const offset = window.scrollY;
      setScrolled(offset > 50);

      // Determine active section based on scroll position
      const sections = navItems.map(item => item.id);
      const sectionElements = sections.map((id) => document.getElementById(id));

      for (let i = sections.length - 1; i >= 0; i--) {
        const section = sectionElements[i];
        if (section) {
          const rect = section.getBoundingClientRect();
          if (rect.top <= 100) {
            setActiveSection(sections[i]);
            break;
          }
        }
      }
    };

    const handleKeyPress = (e) => {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };

    const handleResize = () => {
      if (window.innerWidth >= 1024 && isOpen) {
        setIsOpen(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    window.addEventListener("keydown", handleKeyPress);
    window.addEventListener("resize", handleResize);
    
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("keydown", handleKeyPress);
      window.removeEventListener("resize", handleResize);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, navItems]);

  const scrollToSection = useCallback((sectionId) => {
    if (location.pathname !== "/") {
      navigate("/");
      setTimeout(() => {
        const element = document.getElementById(sectionId);
        if (element) {
          const offsetTop = element.offsetTop - 80;
          window.scrollTo({ top: offsetTop, behavior: "smooth" });
        }
      }, 100);
    } else {
      const element = document.getElementById(sectionId);
      if (element) {
        const offsetTop = element.offsetTop - 80;
        window.scrollTo({ top: offsetTop, behavior: "smooth" });
      }
    }
    setIsOpen(false);
  }, [location.pathname, navigate]);

  const handleMobileNavClick = useCallback((sectionId) => {
    setIsOpen(false);
    setTimeout(() => {
      scrollToSection(sectionId);
    }, 150);
  }, [scrollToSection]);

  return (
    <>
      <motion.header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          scrolled
            ? "py-2"
            : "py-4"
        }`}
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
      >
        {/* Main Navbar Container */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            className={`relative flex items-center justify-between rounded-2xl transition-all duration-500 ${
              scrolled
                ? "bg-neutral-900/90 backdrop-blur-xl border border-neutral-800/80 shadow-2xl shadow-black/30 px-6 py-3"
                : "bg-transparent px-2 py-2"
            }`}
            layout
          >
            {/* Logo Section */}
            <motion.button
              onClick={() => scrollToSection("home")}
              className="relative flex items-center gap-3 group"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              {/* Animated Logo Container */}
              <div className="relative">
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-amber-500/60 to-amber-600/40 rounded-xl blur-lg opacity-40 group-hover:opacity-70 transition-opacity duration-300"
                  animate={{
                    scale: [1, 1.1, 1],
                  }}
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                />
                <div className="relative w-14 h-14 bg-gradient-to-br from-neutral-800 to-neutral-900 rounded-xl border border-neutral-700/50 flex items-center justify-center overflow-hidden">
                  <img 
                    src={settingData.navigation.brand.logo} 
                    alt={`${settingData.navigation.brand.name} Dev Logo`} 
                    className="w-11 h-11 object-contain"
                  />
                </div>
              </div>
              
              {/* Brand Name */}
              <div className="hidden sm:block">
                <motion.span 
                  className="text-xl font-bold bg-gradient-to-r from-neutral-100 via-amber-200 to-neutral-300 bg-clip-text text-transparent"
                >
                  {settingData.navigation.brand.name}
                </motion.span>
                <span className="text-neutral-500 font-medium text-sm block -mt-1">{settingData.navigation.brand.tagline}</span>
              </div>
            </motion.button>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center">
              {/* Nav Pills Container */}
              <div className="relative flex items-center gap-1 p-1.5 bg-neutral-800/50 backdrop-blur-sm rounded-2xl border border-neutral-700/30">
                {navItems.map((item) => (
                  <motion.button
                    key={item.id}
                    onClick={() => scrollToSection(item.id)}
                    onMouseEnter={() => setHoveredItem(item.id)}
                    onMouseLeave={() => setHoveredItem(null)}
                    className={`relative px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 ${
                      activeSection === item.id
                        ? "text-neutral-900"
                        : "text-neutral-400 hover:text-neutral-200"
                    }`}
                    whileTap={{ scale: 0.95 }}
                  >
                    {/* Active Background */}
                    {activeSection === item.id && (
                      <motion.div
                        className="absolute inset-0 bg-gradient-to-r from-amber-400 to-amber-500 rounded-xl shadow-lg shadow-amber-500/20"
                        layoutId="navbar-active-pill"
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      />
                    )}
                    
                    {/* Hover Background */}
                    {hoveredItem === item.id && activeSection !== item.id && (
                      <motion.div
                        className="absolute inset-0 bg-neutral-700/50 rounded-xl"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                      />
                    )}
                    
                    <span className="relative z-10">{item.label}</span>
                  </motion.button>
                ))}
              </div>
            </nav>

            {/* Desktop Right Section */}
            <div className="hidden lg:flex items-center gap-3">
              {/* Action Buttons - Email, WhatsApp, LinkedIn */}
              <div className="flex items-center gap-2 mr-2">
                <motion.a
                  href={contactData.contactInfo.email.url}
                  className="w-10 h-10 rounded-xl bg-neutral-800/50 border border-neutral-700/30 flex items-center justify-center text-neutral-400 hover:text-amber-400 hover:bg-neutral-700/50 hover:border-amber-500/30 transition-all duration-300"
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  whileTap={{ scale: 0.95 }}
                  aria-label={contactData.contactInfo.email.label}
                >
                  <FaEnvelope className="w-5 h-5" />
                </motion.a>
                <motion.a
                  href={contactData.contactInfo.whatsapp.url}
                  target="_blank"
                  rel="noreferrer"
                  className="w-10 h-10 rounded-xl bg-neutral-800/50 border border-neutral-700/30 flex items-center justify-center text-neutral-400 hover:text-green-400 hover:bg-neutral-700/50 hover:border-green-500/30 transition-all duration-300"
                  whileHover={{ scale: 1.1, rotate: -5 }}
                  whileTap={{ scale: 0.95 }}
                  aria-label={contactData.contactInfo.whatsapp.label}
                >
                  <FaWhatsapp className="w-5 h-5" />
                </motion.a>
                <motion.a
                  href={contactData.contactInfo.linkedin.url}
                  target="_blank"
                  rel="noreferrer"
                  className="w-10 h-10 rounded-xl bg-neutral-800/50 border border-neutral-700/30 flex items-center justify-center text-neutral-400 hover:text-blue-400 hover:bg-neutral-700/50 hover:border-blue-500/30 transition-all duration-300"
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  whileTap={{ scale: 0.95 }}
                  aria-label={contactData.contactInfo.linkedin.label}
                >
                  <FaLinkedin className="w-5 h-5" />
                </motion.a>
              </div>

              {/* CTA Button */}
              <motion.button
                onClick={() => scrollToSection("contact")}
                className="group relative px-6 py-2.5 rounded-xl font-semibold text-sm overflow-hidden"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                {/* Button Background */}
                <div className="absolute inset-0 bg-gradient-to-r from-amber-500 to-amber-600 transition-all duration-300" />
                <div className="absolute inset-0 bg-gradient-to-r from-amber-400 to-amber-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                
                {/* Shine Effect */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                  <div className="absolute inset-0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
                </div>
                
                <span className="relative z-10 flex items-center gap-2 text-neutral-900">
                  Let's Talk
                  <FaArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform duration-300" />
                </span>
              </motion.button>
            </div>

            {/* Mobile Menu Button */}
            <motion.button
              onClick={() => setIsOpen(!isOpen)}
              className="lg:hidden relative w-12 h-12 rounded-xl bg-neutral-800/50 backdrop-blur-sm border border-neutral-700/30 flex items-center justify-center text-neutral-300 hover:text-white transition-colors duration-300"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              aria-label={isOpen ? "Close menu" : "Open menu"}
            >
              <AnimatePresence mode="wait">
                {isOpen ? (
                  <motion.div
                    key="close"
                    initial={{ rotate: -90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: 90, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <FaTimes className="w-5 h-5" />
                  </motion.div>
                ) : (
                  <motion.div
                    key="menu"
                    initial={{ rotate: 90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: -90, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <FaBars className="w-5 h-5" />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.button>
          </motion.div>
        </div>
      </motion.header>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40 lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
            />

            {/* Mobile Menu Panel */}
            <motion.div
              className="fixed top-0 right-0 h-full w-full max-w-sm bg-neutral-900/98 backdrop-blur-xl border-l border-neutral-800/80 z-50 lg:hidden overflow-hidden"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
            >
              {/* Menu Header */}
              <div className="flex items-center justify-between p-6 border-b border-neutral-800/80">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-amber-500 to-amber-600 rounded-xl flex items-center justify-center">
                    <img 
                      src={settingData.navigation.brand.logo} 
                      alt="Logo" 
                      className="w-9 h-9 object-contain"
                    />
                  </div>
                  <div>
                    <span className="text-lg font-bold text-white">Menu</span>
                    <p className="text-xs text-neutral-500">Navigate to sections</p>
                  </div>
                </div>
                <motion.button
                  onClick={() => setIsOpen(false)}
                  className="w-10 h-10 rounded-xl bg-neutral-800/50 border border-neutral-700/30 flex items-center justify-center text-neutral-400 hover:text-white transition-colors"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <FaTimes className="w-5 h-5" />
                </motion.button>
              </div>

              {/* Navigation Links */}
              <div className="p-4 space-y-2">
                {navItems.map((item, index) => (
                  <motion.button
                    key={item.id}
                    onClick={() => handleMobileNavClick(item.id)}
                    className={`group w-full flex items-center gap-4 p-4 rounded-2xl transition-all duration-300 ${
                      activeSection === item.id
                        ? "bg-gradient-to-r from-amber-500/10 to-amber-600/10 border border-amber-500/20"
                        : "hover:bg-neutral-800/50 border border-transparent"
                    }`}
                    initial={{ opacity: 0, x: 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 + 0.1 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    {/* Icon */}
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-300 ${
                      activeSection === item.id
                        ? "bg-gradient-to-br from-amber-500 to-amber-600 text-neutral-900 shadow-lg shadow-amber-500/20"
                        : "bg-neutral-800/50 text-neutral-400 group-hover:bg-neutral-700/50 group-hover:text-amber-400"
                    }`}>
                      <item.icon className="w-5 h-5" />
                    </div>
                    
                    {/* Label */}
                    <div className="flex-1 text-left">
                      <span className={`font-medium transition-colors duration-300 ${
                        activeSection === item.id ? "text-white" : "text-neutral-300 group-hover:text-white"
                      }`}>
                        {item.label}
                      </span>
                      {activeSection === item.id && (
                        <span className="block text-xs text-amber-400 mt-0.5">Current section</span>
                      )}
                    </div>

                    {/* Arrow */}
                    <FaArrowRight className={`w-4 h-4 transition-all duration-300 ${
                      activeSection === item.id
                        ? "text-amber-400"
                        : "text-neutral-600 group-hover:text-neutral-400 group-hover:translate-x-1"
                    }`} />
                  </motion.button>
                ))}
              </div>

              {/* Action Buttons - Email, WhatsApp, LinkedIn */}
              <div className="absolute bottom-0 left-0 right-0 p-6 border-t border-neutral-800/80 bg-neutral-900/80 backdrop-blur-sm">
                <p className="hidden md:block text-xs text-neutral-500 mb-4 uppercase tracking-wider">Connect with me</p>
                <div className="flex items-center justify-center gap-3">
                  <motion.a
                    href={contactData.contactInfo.email.url}
                    className="w-12 h-12 rounded-xl bg-neutral-800/50 border border-neutral-700/30 flex items-center justify-center text-neutral-300 hover:text-amber-400 hover:bg-neutral-700/50 transition-all duration-300"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    aria-label={contactData.contactInfo.email.label}
                  >
                    <FaEnvelope className="w-5 h-5" />
                  </motion.a>
                  <motion.a
                    href={contactData.contactInfo.whatsapp.url}
                    target="_blank"
                    rel="noreferrer"
                    className="w-12 h-12 rounded-xl bg-green-500/10 border border-green-500/20 flex items-center justify-center text-green-400 hover:bg-green-500/20 transition-all duration-300"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    aria-label={contactData.contactInfo.whatsapp.label}
                  >
                    <FaWhatsapp className="w-5 h-5" />
                  </motion.a>
                  <motion.a
                    href={contactData.contactInfo.linkedin.url}
                    target="_blank"
                    rel="noreferrer"
                    className="w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 hover:bg-blue-500/20 transition-all duration-300"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    aria-label={contactData.contactInfo.linkedin.label}
                  >
                    <FaLinkedin className="w-5 h-5" />
                  </motion.a>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

export default Navbar;
