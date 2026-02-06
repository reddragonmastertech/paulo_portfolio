import { useState, useMemo, useCallback, useEffect } from 'react'
import { FaStar, FaGlobe, FaEye, FaChevronLeft, FaChevronRight } from 'react-icons/fa'
import { useProjects, getProjectCategories } from '../../hooks/useProjects'
import SEOHead from '../SEO/SEOHead'
import { SEO_CONFIGS } from '../SEO/seoConfigs'
import { motion, AnimatePresence } from 'framer-motion'
import { techIconMap, defaultIcon } from '../../utils/iconMapper'
import techStackData from '../../data/techStack.json'

function Projects() {
  const [filter, setFilter] = useState('all')
  const [selectedProject, setSelectedProject] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const { projects = [], loading, error, filteredProjects = [] } = useProjects(filter)
  const categories = useMemo(() => getProjectCategories(Array.isArray(projects) ? projects : []), [projects])

  const handleFilterChange = useCallback((newFilter) => {
    setFilter(newFilter)
  }, [])

  const handleImageClick = useCallback((project) => {
    setSelectedProject(project)
    setIsModalOpen(true)
  }, [])

  const handleCloseModal = useCallback(() => {
    setIsModalOpen(false)
    setSelectedProject(null)
  }, [])

  // Loading state
  if (loading) {
    return (
      <section className="section-padding py-20">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <div className="w-48 h-10 bg-neutral-800/50 rounded-xl mx-auto mb-4 animate-pulse" />
            <div className="w-96 h-6 bg-neutral-800/50 rounded-lg mx-auto animate-pulse" />
          </div>
          <div className="space-y-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-neutral-800/30 rounded-2xl h-48 animate-pulse" />
            ))}
          </div>
        </div>
      </section>
    )
  }

  if (error) {
    return (
      <section className="section-padding py-20 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-400 text-xl mb-4">Error loading projects</p>
          <p className="text-neutral-400">{error}</p>
        </div>
      </section>
    )
  }

  return (
    <>
      <SEOHead {...SEO_CONFIGS.projects} />
      <style>{`
        .tech-icon-wrapper:hover .tech-icon-svg {
          filter: grayscale(0) !important;
        }
        .solution-scrollbar {
          scrollbar-width: thin;
          scrollbar-color: rgba(168, 85, 247, 0.5) rgba(39, 39, 42, 0.3);
        }
        .solution-scrollbar::-webkit-scrollbar {
          width: 8px;
        }
        .solution-scrollbar::-webkit-scrollbar-track {
          background: rgba(39, 39, 42, 0.3);
          border-radius: 10px;
        }
        .solution-scrollbar::-webkit-scrollbar-thumb {
          background: linear-gradient(180deg, rgba(168, 85, 247, 0.8), rgba(139, 92, 246, 0.8));
          border-radius: 10px;
          border: 2px solid rgba(39, 39, 42, 0.3);
        }
        .solution-scrollbar::-webkit-scrollbar-thumb:hover {
          background: linear-gradient(180deg, rgba(168, 85, 247, 1), rgba(139, 92, 246, 1));
        }
      `}</style>
      <section className="section-padding py-20">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <motion.div 
            className="text-center mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              <span className="gradient-text">Projects</span>
            </h2>
            <p className="text-neutral-400 text-lg max-w-2xl mx-auto">
              A collection of projects showcasing my skills in full-stack development
            </p>
          </motion.div>

          {/* Filter Pills */}
          <motion.div 
            className="flex flex-wrap justify-center gap-2 mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            {categories.map((category) => (
              <button
                key={category.value}
                onClick={() => handleFilterChange(category.value)}
                className={`px-5 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                  filter === category.value
                    ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-neutral-900 shadow-lg shadow-amber-500/20'
                    : 'bg-neutral-800/50 text-neutral-400 hover:text-white hover:bg-neutral-700/50 border border-neutral-700/50'
                }`}
              >
                {category.label}
              </button>
            ))}
          </motion.div>

          {/* Projects Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence mode="popLayout">
              {filteredProjects.map((project, index) => (
                <ProjectCard 
                  key={`${project.title}-${index}`} 
                  project={project} 
                  index={index}
                  onImageClick={handleImageClick}
                />
              ))}
            </AnimatePresence>
          </div>

          {/* Project Detail Modal */}
          <AnimatePresence>
            {isModalOpen && selectedProject && (
              <ProjectDetailModal 
                project={selectedProject}
                onClose={handleCloseModal}
              />
            )}
          </AnimatePresence>

          {filteredProjects.length === 0 && (
            <motion.div 
              className="text-center py-12"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <p className="text-neutral-400">No projects found in this category</p>
            </motion.div>
          )}
        </div>
      </section>
    </>
  )
}

// Project Card Component - Vertical Layout
function ProjectCard({ project, index, onImageClick }) {
  const [imageError, setImageError] = useState(false)

  // Get technology icons
  const getTechIcon = (techName) => {
    // Try to match technology name to icon key (case-insensitive, partial match)
    const techLower = techName.toLowerCase()
    const iconKey = Object.keys(techIconMap).find(key => 
      techLower.includes(key.toLowerCase()) || key.toLowerCase().includes(techLower)
    )
    return iconKey ? techIconMap[iconKey] : defaultIcon
  }

  // Get technology color from techStack.json
  const getTechColor = (techName) => {
    // Search through all categories in techStack.json
    for (const category of techStackData.categories) {
      const tech = category.technologies.find(t => 
        t.name.toLowerCase() === techName.toLowerCase() ||
        techName.toLowerCase().includes(t.name.toLowerCase()) ||
        t.name.toLowerCase().includes(techName.toLowerCase())
      )
      if (tech) {
        return tech.color
      }
    }
    // Fallback colors for common technologies
    const techLower = techName.toLowerCase()
    if (techLower.includes('react')) return '#61DAFB'
    if (techLower.includes('node')) return '#339933'
    if (techLower.includes('python')) return '#3776AB'
    if (techLower.includes('java')) return '#ED8B00'
    if (techLower.includes('spring')) return '#6DB33F'
    if (techLower.includes('postgres')) return '#336791'
    if (techLower.includes('mongodb')) return '#47A248'
    if (techLower.includes('docker')) return '#2496ED'
    if (techLower.includes('kubernetes')) return '#326CE5'
    if (techLower.includes('aws')) return '#FF9900'
    if (techLower.includes('azure')) return '#0078D4'
    if (techLower.includes('tailwind')) return '#06B6D4'
    if (techLower.includes('typescript')) return '#3178C6'
    if (techLower.includes('javascript')) return '#F7DF1E'
    return null
  }

  const handleImageClick = (e) => {
    e.stopPropagation()
    if (onImageClick) {
      onImageClick(project)
    }
  }

  const handleVisitSite = (e) => {
    e.stopPropagation()
    if (project.link) {
      window.open(project.link, '_blank', 'noopener,noreferrer')
    }
  }

  // Get first image from image array
  const projectImage = Array.isArray(project.image) && project.image.length > 0 
    ? project.image[0] 
    : project.image || ''

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
      className="group relative flex flex-col"
    >
      <div className={`flex flex-col bg-neutral-900/60 backdrop-blur-sm rounded-2xl border transition-all duration-500 overflow-hidden hover:border-amber-500/30 hover:shadow-xl hover:shadow-amber-500/10 ${
        project.feature 
          ? 'border-amber-500/20 shadow-lg shadow-amber-500/5' 
          : 'border-neutral-800'
      }`}>
        {/* Featured Badge */}
        {project.feature && (
          <div className="absolute top-3 right-3 z-10">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-gradient-to-r from-amber-500 to-amber-600 text-neutral-900 text-xs font-medium shadow-lg">
              <FaStar className="w-3 h-3" />
            </span>
          </div>
        )}

        {/* Project Image - 70-75% of card height - Clickable for modal */}
        <div 
          className="relative w-full aspect-[4/3] overflow-hidden bg-neutral-800/50 flex-shrink-0 cursor-pointer"
          onClick={handleImageClick}
        >
          {!imageError ? (
            <img
              src={projectImage}
              alt={project.title}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
              onError={() => setImageError(true)}
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-neutral-800 to-neutral-900">
              <span className="text-5xl font-bold text-neutral-600">{project.title.charAt(0)}</span>
            </div>
          )}
          {/* Subtle overlay on hover */}
          <div className="absolute inset-0 bg-gradient-to-t from-neutral-900/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          {/* Click indicator */}
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300 flex items-center justify-center">
            <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center w-10 h-10 rounded-full bg-neutral-900/80 backdrop-blur-sm border border-neutral-700">
              <FaEye className="w-5 h-5 text-white" />
            </div>
          </div>
        </div>

        {/* Project Title and Subtitle - 10-15% of card height */}
        <div className="px-4 py-3 flex-shrink-0 border-b border-neutral-800/50 flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <h3 className="text-xl font-bold text-white group-hover:text-amber-400 transition-colors duration-300 line-clamp-2 mb-1">
              {project.title}
            </h3>
            {project.subtitle && (
              <p className="text-sm text-neutral-400 italic line-clamp-1">
                {project.subtitle}
              </p>
            )}
          </div>
          {/* Visit Site Icon Button */}
          {project.link && (
            <button
              onClick={handleVisitSite}
              className="flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-lg bg-neutral-800/50 hover:bg-amber-500/20 border border-neutral-700/50 hover:border-amber-500/50 text-neutral-400 hover:text-amber-400 transition-all duration-300 group/btn cursor-pointer"
              title="Visit Website"
              aria-label="Visit Website"
            >
              <FaGlobe className="w-3.5 h-3.5 group-hover/btn:scale-110 transition-transform" />
            </button>
          )}
        </div>

        {/* Technologies Icons - 5-10% of card height */}
        <div className="px-4 py-3 pb-4 flex items-center gap-2 flex-wrap flex-shrink-0 technologies-container">
          {project.technologies && project.technologies.length > 0 ? (
            project.technologies.slice(0, 8).map((tech, i) => {
              const TechIcon = getTechIcon(tech)
              const isImageIcon = typeof TechIcon === 'object' && TechIcon?.type === 'image'
              const techColor = getTechColor(tech)
              
              const uniqueClass = `tech-icon-${project.title}-${i}`
              
              return (
                <div
                  key={i}
                  className={`tech-icon-wrapper ${uniqueClass} w-6 h-6 flex items-center justify-center rounded-md bg-neutral-800/50 border border-neutral-700/50 hover:border-amber-500/30 transition-all duration-300 relative group/tech`}
                  title={tech}
                >
                  {techColor && !isImageIcon && (
                    <style>{`
                      .${uniqueClass} .tech-icon-svg {
                        filter: grayscale(0) !important;
                        color: ${techColor} !important;
                      }
                    `}</style>
                  )}
                  {isImageIcon ? (
                    <img 
                      src={TechIcon.src} 
                      alt={tech}
                      className="w-4 h-4 object-contain filter grayscale-0 transition-all duration-300"
                    />
                  ) : (
                    <TechIcon 
                      className="w-4 h-4 transition-all duration-300 tech-icon-svg" 
                      style={techColor ? { 
                        color: techColor
                      } : { 
                        color: 'rgb(163 163 163)'
                      }}
                    />
                  )}
                </div>
              )
            })
          ) : null}
          {project.technologies && project.technologies.length > 8 && (
            <span className="text-xs text-neutral-500 px-2">
              +{project.technologies.length - 8}
            </span>
          )}
        </div>
      </div>
    </motion.article>
  )
}

// Image Carousel Component
function ImageCarousel({ images, title }) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [imageErrors, setImageErrors] = useState({})

  const imagesArray = Array.isArray(images) ? images : images ? [images] : []

  const handleNext = (e) => {
    e.stopPropagation()
    setCurrentIndex((prev) => (prev + 1) % imagesArray.length)
  }

  const handlePrev = (e) => {
    e.stopPropagation()
    setCurrentIndex((prev) => (prev - 1 + imagesArray.length) % imagesArray.length)
  }

  const handleImageError = (index) => {
    setImageErrors(prev => ({ ...prev, [index]: true }))
  }

  if (imagesArray.length === 0) {
    return (
      <div className="relative w-full aspect-[4/3] overflow-hidden bg-neutral-800/50 flex items-center justify-center">
        <span className="text-6xl font-bold text-neutral-600">{title?.charAt(0) || '?'}</span>
      </div>
    )
  }

  if (imagesArray.length === 1) {
    return (
      <div className="relative w-full aspect-[4/3] overflow-hidden bg-neutral-800/50 flex items-center justify-center">
        {!imageErrors[0] ? (
          <img
            src={imagesArray[0]}
            alt={title}
            className="max-w-full max-h-full w-auto h-auto object-contain"
            onError={() => handleImageError(0)}
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="text-6xl font-bold text-neutral-600">{title?.charAt(0) || '?'}</span>
          </div>
        )}
      </div>
    )
  }

  if (imagesArray.length === 2) {
    return (
      <div className="relative w-full aspect-[4/3] overflow-hidden bg-neutral-800/50 flex items-center justify-center">
        {!imageErrors[0] ? (
          <img
            src={imagesArray[0]}
            alt={title}
            className="max-w-full max-h-full w-auto h-auto object-contain"
            onError={() => handleImageError(0)}
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="text-6xl font-bold text-neutral-600">{title?.charAt(0) || '?'}</span>
          </div>
        )}
      </div>
    )
  }

  // Carousel for 3+ images
  return (
    <div className="relative w-full aspect-[4/3] overflow-hidden bg-neutral-800/50 group">
      {/* Images Container */}
      <div className="relative w-full h-full">
        {imagesArray.map((image, index) => (
          <motion.div
            key={index}
            className="absolute inset-0 flex items-center justify-center"
            initial={false}
            animate={{
              x: `${(index - currentIndex) * 100}%`,
              opacity: Math.abs(index - currentIndex) <= 1 ? 1 : 0
            }}
            transition={{ duration: 0.5, ease: "easeInOut" }}
          >
            {!imageErrors[index] ? (
              <img
                src={image}
                alt={`${title} - Image ${index + 1}`}
                className="max-w-full max-h-full w-auto h-auto object-contain"
                onError={() => handleImageError(index)}
                loading="lazy"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-neutral-800 to-neutral-900">
                <span className="text-6xl font-bold text-neutral-600">{title?.charAt(0) || '?'}</span>
              </div>
            )}
          </motion.div>
        ))}
      </div>

      {/* Navigation Arrows */}
      {imagesArray.length > 2 && (
        <>
          <button
            onClick={handlePrev}
            className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center rounded-full bg-black/50 hover:bg-black/70 backdrop-blur-sm border border-neutral-700/50 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10"
            aria-label="Previous image"
          >
            <FaChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={handleNext}
            className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center rounded-full bg-black/50 hover:bg-black/70 backdrop-blur-sm border border-neutral-700/50 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10"
            aria-label="Next image"
          >
            <FaChevronRight className="w-4 h-4" />
          </button>
        </>
      )}

      {/* Dots Indicator */}
      {imagesArray.length > 2 && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-10">
          {imagesArray.map((_, index) => (
            <button
              key={index}
              onClick={(e) => {
                e.stopPropagation()
                setCurrentIndex(index)
              }}
              className={`w-2 h-2 rounded-full transition-all duration-300 ${
                index === currentIndex
                  ? 'bg-white w-6'
                  : 'bg-white/50 hover:bg-white/75'
              }`}
              aria-label={`Go to image ${index + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  )
}

// Project Detail Modal Component
function ProjectDetailModal({ project, onClose }) {

  // Get technology icons (same as ProjectCard)
  const getTechIcon = (techName) => {
    const techLower = techName.toLowerCase()
    const iconKey = Object.keys(techIconMap).find(key => 
      techLower.includes(key.toLowerCase()) || key.toLowerCase().includes(techLower)
    )
    return iconKey ? techIconMap[iconKey] : defaultIcon
  }

  // Get technology color (same as ProjectCard)
  const getTechColor = (techName) => {
    for (const category of techStackData.categories) {
      const tech = category.technologies.find(t => 
        t.name.toLowerCase() === techName.toLowerCase() ||
        techName.toLowerCase().includes(t.name.toLowerCase()) ||
        t.name.toLowerCase().includes(techName.toLowerCase())
      )
      if (tech) {
        return tech.color
      }
    }
    return null
  }

  // Get category label
  const getCategoryLabel = (category) => {
    const categoryMap = {
      fullstack: 'Full Stack',
      frontend: 'Frontend',
      backend: 'Backend',
      automation: 'Automation'
    }
    return categoryMap[category] || category.charAt(0).toUpperCase() + category.slice(1)
  }

  // Get images array
  const projectImages = Array.isArray(project.image) && project.image.length > 0 
    ? project.image 
    : project.image ? [project.image] : []

  // Handle ESC key to close modal
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        onClose()
      }
    }
    document.addEventListener('keydown', handleEscape)
    // Prevent body scroll when modal is open
    document.body.style.overflow = 'hidden'
    
    return () => {
      document.removeEventListener('keydown', handleEscape)
      document.body.style.overflow = 'unset'
    }
  }, [onClose])

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-6xl max-h-[90vh] my-8 bg-neutral-900 rounded-2xl border border-neutral-800 overflow-hidden shadow-2xl flex flex-col"
      >
        {/* Modal Content - Responsive Layout */}
        <div className="flex flex-col lg:flex-row flex-1 min-h-0 overflow-hidden">
          {/* Mobile/Tablet: Single Column | Desktop: Left Section - 60% width */}
          <div className="lg:w-[60%] flex flex-col border-r border-neutral-800 min-w-0 overflow-hidden flex-1 min-h-0">
            {/* Project Image Carousel - Fixed on mobile */}
            <div className="w-full flex-shrink-0">
              <ImageCarousel images={projectImages} title={project.title} />
            </div>

            {/* Desktop: Category, Industry, Technology Icons */}
            <div className="hidden lg:flex lg:flex-col min-w-0 flex-1 min-h-0 overflow-hidden">
              {/* Category Tags */}
              <div className="px-4 xl:px-6 py-3 xl:py-4 border-b border-neutral-800 flex items-center gap-2 xl:gap-3 flex-wrap min-w-0 flex-shrink-0">
                {project.category && Array.isArray(project.category) && project.category.length > 0 && (
                  project.category.map((cat, idx) => (
                    <span key={idx} className="px-2 xl:px-3 py-1 xl:py-1.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/30 text-xs xl:text-sm font-medium flex-shrink-0">
                      {getCategoryLabel(cat)}
                    </span>
                  ))
                )}
                {project.category && !Array.isArray(project.category) && (
                  <span className="px-2 xl:px-3 py-1 xl:py-1.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/30 text-xs xl:text-sm font-medium flex-shrink-0">
                    {getCategoryLabel(project.category)}
                  </span>
                )}
                {/* Visit Website Icon Button */}
                {project.link && (
                  <a
                    href={project.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ml-auto flex-shrink-0 w-8 h-8 xl:w-10 xl:h-10 flex items-center justify-center rounded-lg bg-neutral-800/50 hover:bg-amber-500/20 border border-neutral-700/50 hover:border-amber-500/50 text-neutral-400 hover:text-amber-400 transition-all duration-300 cursor-pointer"
                    title="Visit Website"
                    aria-label="Visit Website"
                  >
                    <FaGlobe className="w-3.5 h-3.5 xl:w-4 xl:h-4" />
                  </a>
                )}
              </div>

              {/* Industry Tags */}
              <div className="px-4 xl:px-6 py-3 xl:py-4 border-b border-neutral-800 flex items-center gap-2 xl:gap-3 flex-wrap min-w-0 flex-shrink-0">
                {project.industry && Array.isArray(project.industry) && project.industry.length > 0 && (
                  project.industry.map((ind, idx) => (
                    <span key={idx} className="px-2 xl:px-3 py-1 xl:py-1.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/30 text-xs xl:text-sm font-medium flex-shrink-0">
                      {ind}
                    </span>
                  ))
                )}
                {project.industry && !Array.isArray(project.industry) && (
                  <span className="px-2 xl:px-3 py-1 xl:py-1.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/30 text-xs xl:text-sm font-medium flex-shrink-0">
                    {project.industry}
                  </span>
                )}
              </div>

              {/* Technology Icons */}
              <div className="px-4 xl:px-6 py-4 flex-1 min-h-0 flex items-center gap-2 xl:gap-3 2xl:gap-4 flex-wrap content-start overflow-y-auto">
                {project.technologies && project.technologies.length > 0 ? (
                  project.technologies.map((tech, i) => {
                    const TechIcon = getTechIcon(tech)
                    const isImageIcon = typeof TechIcon === 'object' && TechIcon?.type === 'image'
                    const techColor = getTechColor(tech)
                    const uniqueClass = `modal-tech-icon-${project.title}-${i}`
                    
                    return (
                      <div key={i}>
                        {techColor && !isImageIcon && (
                          <style>{`
                            .${uniqueClass} .modal-tech-icon-svg {
                              filter: grayscale(0) !important;
                              color: ${techColor} !important;
                            }
                          `}</style>
                        )}
                        <div
                          className={`${uniqueClass} w-8 h-8 xl:w-10 xl:h-10 2xl:w-12 2xl:h-12 flex items-center justify-center rounded-lg bg-neutral-800/50 border border-neutral-700/50 hover:border-amber-500/30 transition-all duration-300 group/modal-tech flex-shrink-0`}
                          title={tech}
                        >
                          {isImageIcon ? (
                            <img 
                              src={TechIcon.src} 
                              alt={tech}
                              className="w-5 h-5 xl:w-6 xl:h-6 2xl:w-7 2xl:h-7 object-contain filter grayscale-0 transition-all duration-300"
                            />
                          ) : (
                            <TechIcon 
                              className="w-5 h-5 xl:w-6 xl:h-6 2xl:w-7 2xl:h-7 transition-all duration-300 modal-tech-icon-svg" 
                              style={techColor ? { 
                                color: techColor
                              } : { 
                                color: 'rgb(163 163 163)'
                              }}
                            />
                          )}
                        </div>
                      </div>
                    )
                  })
                ) : null}
              </div>
            </div>
          </div>

          {/* Desktop: Right Section - 40% width | Mobile: Scrollable Content */}
          <div className="lg:w-[40%] flex flex-col min-h-0 overflow-hidden">
            {/* Title and Role - Fixed */}
            <div className="px-4 sm:px-6 py-4 sm:py-6 border-b border-neutral-800 flex items-start justify-between gap-4 flex-shrink-0">
              <div className="flex-1">
                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-yellow-400 mb-2">{project.title}</h2>
                {project.role && (
                  <p className="text-white text-sm sm:text-base italic">{project.role}</p>
                )}
              </div>
              {/* Visit Website Icon Button */}
              {project.link && (
                <a
                  href={project.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-shrink-0 w-10 h-10 flex items-center justify-center rounded-lg bg-neutral-800/50 hover:bg-amber-500/20 border border-neutral-700/50 hover:border-amber-500/50 text-neutral-400 hover:text-amber-400 transition-all duration-300 cursor-pointer"
                  title="Visit Website"
                  aria-label="Visit Website"
                >
                  <FaGlobe className="w-4 h-4" />
                </a>
              )}
            </div>

            {/* Scrollable Content Section */}
            <div className="flex flex-col flex-1 min-h-0 overflow-hidden">
              <div className="flex-1 min-h-0 overflow-y-auto solution-scrollbar">
                {/* Description */}
                <div className="px-4 sm:px-6 py-4 sm:py-6 border-b border-neutral-800">
                  <h3 className="text-base sm:text-lg font-semibold text-blue-400 mb-3">Description</h3>
                  <p className="text-white text-sm sm:text-base leading-relaxed">{project.description}</p>
                </div>

                {/* Problem */}
                {project.problem && (
                  <div className="px-4 sm:px-6 py-4 sm:py-6 border-b border-neutral-800">
                    <h3 className="text-base sm:text-lg font-semibold text-red-400 mb-3">Problem</h3>
                    <p className="text-white text-sm sm:text-base leading-relaxed">{project.problem}</p>
                  </div>
                )}

                {/* Solution */}
                <div className="px-4 sm:px-6 py-4 sm:py-6 border-b border-neutral-800 lg:border-b-0">
                  <h3 className="text-base sm:text-lg font-semibold text-green-400 mb-3">Solution</h3>
                  {project.solution && (
                    <p className="text-white text-sm sm:text-base leading-relaxed mb-4">{project.solution}</p>
                  )}
                  {project.contribution && Array.isArray(project.contribution) && project.contribution.length > 0 && (
                    <ul className="space-y-3">
                      {project.contribution.map((contrib, idx) => (
                        <li key={idx} className="text-white text-sm sm:text-base leading-relaxed flex items-start gap-3">
                          <span className="text-purple-300 text-xl leading-none mt-1 flex-shrink-0" style={{ textShadow: '0 0 8px rgba(196, 181, 253, 0.5)' }}>•</span>
                          <span className="flex-1 pl-2">{contrib}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* Mobile/Tablet: Technology Icons */}
                <div className="px-4 sm:px-6 py-4 sm:py-6 border-b border-neutral-800 lg:hidden">
                  <h3 className="text-base sm:text-lg font-semibold text-amber-400 mb-3">Skills</h3>
                  <div className="flex items-center gap-3 flex-wrap">
                    {project.technologies && project.technologies.length > 0 ? (
                      project.technologies.map((tech, i) => {
                        const TechIcon = getTechIcon(tech)
                        const isImageIcon = typeof TechIcon === 'object' && TechIcon?.type === 'image'
                        const techColor = getTechColor(tech)
                        const uniqueClass = `modal-tech-icon-mobile-${project.title}-${i}`
                        
                        return (
                          <div key={i}>
                            {techColor && !isImageIcon && (
                              <style>{`
                                .${uniqueClass} .modal-tech-icon-svg {
                                  filter: grayscale(0) !important;
                                  color: ${techColor} !important;
                                }
                              `}</style>
                            )}
                            <div
                              className={`${uniqueClass} w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center rounded-lg bg-neutral-800/50 border border-neutral-700/50 hover:border-amber-500/30 transition-all duration-300 group/modal-tech`}
                              title={tech}
                            >
                              {isImageIcon ? (
                                <img 
                                  src={TechIcon.src} 
                                  alt={tech}
                                  className="w-6 h-6 sm:w-7 sm:h-7 object-contain filter grayscale-0 transition-all duration-300"
                                />
                              ) : (
                                <TechIcon 
                                  className="w-6 h-6 sm:w-7 sm:h-7 transition-all duration-300 modal-tech-icon-svg" 
                                  style={techColor ? { 
                                    color: techColor
                                  } : { 
                                    color: 'rgb(163 163 163)'
                                  }}
                                />
                              )}
                            </div>
                          </div>
                        )
                      })
                    ) : null}
                  </div>
                </div>

                {/* Mobile/Tablet: Category Tags */}
                <div className="px-4 sm:px-6 py-4 sm:py-6 border-b border-neutral-800 lg:hidden">
                  <h3 className="text-base sm:text-lg font-semibold text-amber-400 mb-3">Category</h3>
                  <div className="flex items-center gap-3 flex-wrap">
                    {project.category && Array.isArray(project.category) && project.category.length > 0 && (
                      project.category.map((cat, idx) => (
                        <span key={idx} className="px-3 py-1.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/30 text-sm font-medium">
                          {getCategoryLabel(cat)}
                        </span>
                      ))
                    )}
                    {project.category && !Array.isArray(project.category) && (
                      <span className="px-3 py-1.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/30 text-sm font-medium">
                        {getCategoryLabel(project.category)}
                      </span>
                    )}
                  </div>
                </div>

                {/* Mobile/Tablet: Industry Tags */}
                <div className="px-4 sm:px-6 py-4 sm:py-6 lg:hidden">
                  <h3 className="text-base sm:text-lg font-semibold text-blue-400 mb-3">Industry</h3>
                  <div className="flex items-center gap-3 flex-wrap">
                    {project.industry && Array.isArray(project.industry) && project.industry.length > 0 && (
                      project.industry.map((ind, idx) => (
                        <span key={idx} className="px-3 py-1.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/30 text-sm font-medium">
                          {ind}
                        </span>
                      ))
                    )}
                    {project.industry && !Array.isArray(project.industry) && (
                      <span className="px-3 py-1.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/30 text-sm font-medium">
                        {project.industry}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}

export default Projects
