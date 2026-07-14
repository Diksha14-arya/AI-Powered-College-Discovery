"use client";
import React, { useState, useEffect, useRef } from 'react';
import { CollegeImage } from './types';
import { ZoomIn, ZoomOut, X, ChevronLeft, ChevronRight, RefreshCw, Maximize2 } from 'lucide-react';
import Image from 'next/image';

interface GalleryProps {
  images: CollegeImage[];
}

const CATEGORIES = [
  'All', 'Campus', 'Library', 'Hostel', 'Labs', 'Sports', 
  'Classrooms', 'Cafeteria', 'Research'
];

export const CampusGallery: React.FC<GalleryProps> = ({ images }) => {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [activeImageIndex, setActiveImageIndex] = useState<number | null>(null);
  const [zoomScale, setZoomScale] = useState(1);
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0 });
  const [loadedImages, setLoadedImages] = useState<Record<string, boolean>>({});

  const filteredImages = selectedCategory === 'All'
    ? images
    : images.filter(img => img.category.toLowerCase() === selectedCategory.toLowerCase());

  // Reset zoom on index change
  useEffect(() => {
    setZoomScale(1);
    setPanOffset({ x: 0, y: 0 });
  }, [activeImageIndex]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (activeImageIndex === null) return;
      if (e.key === 'Escape') setActiveImageIndex(null);
      if (e.key === 'ArrowRight') handleNext();
      if (e.key === 'ArrowLeft') handlePrev();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeImageIndex, filteredImages]);

  const handleNext = () => {
    if (activeImageIndex === null) return;
    setActiveImageIndex((activeImageIndex + 1) % filteredImages.length);
  };

  const handlePrev = () => {
    if (activeImageIndex === null) return;
    setActiveImageIndex((activeImageIndex - 1 + filteredImages.length) % filteredImages.length);
  };

  const zoomIn = () => setZoomScale(prev => Math.min(3, prev + 0.25));
  const zoomOut = () => setZoomScale(prev => Math.max(1, prev - 0.25));

  // Dragging / panning logic for zoomed-in images
  const handleMouseDown = (e: React.MouseEvent) => {
    if (zoomScale === 1) return;
    setIsDragging(true);
    dragStart.current = { x: e.clientX - panOffset.x, y: e.clientY - panOffset.y };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setPanOffset({
      x: e.clientX - dragStart.current.x,
      y: e.clientY - dragStart.current.y
    });
  };

  const handleMouseUp = () => setIsDragging(false);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      {/* Category Pills Slider */}
      <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '8px' }}>
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`tab-btn ${selectedCategory === cat ? 'active' : ''}`}
            style={{ 
              fontSize: '11px', 
              padding: '6px 14px', 
              borderRadius: '20px', 
              whiteSpace: 'nowrap',
              transition: 'var(--transition-smooth)'
            }}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Masonry Grid Layout */}
      {filteredImages.length > 0 ? (
        <div style={{
          columnCount: images.length > 0 ? 3 : 1,
          columnGap: '16px',
          margin: '0 auto',
          width: '100%'
        }}>
          {filteredImages.map((img, index) => {
            const isLoaded = loadedImages[img.id];
            return (
              <div
                key={img.id}
                onClick={() => setActiveImageIndex(index)}
                className="glass-panel"
                style={{
                  breakInside: 'avoid',
                  marginBottom: '16px',
                  position: 'relative',
                  overflow: 'hidden',
                  cursor: 'pointer',
                  background: 'white',
                  borderRadius: '12px',
                  boxShadow: '0 4px 20px rgba(0,0,0,0.02)',
                  transition: 'var(--transition-smooth)'
                }}
                onMouseEnter={(e) => {
                  const el = e.currentTarget.querySelector('.gallery-overlay') as HTMLElement;
                  if (el) el.style.opacity = '1';
                }}
                onMouseLeave={(e) => {
                  const el = e.currentTarget.querySelector('.gallery-overlay') as HTMLElement;
                  if (el) el.style.opacity = '0';
                }}
              >
                {/* Lazy / Blur placeholder loading wrapper */}
                <div style={{ 
                  position: 'relative', 
                  width: '100%', 
                  height: '200px',
                  background: 'rgba(59,130,246,0.02)',
                  filter: !isLoaded ? 'blur(8px)' : 'none',
                  transition: 'filter 0.5s ease-out'
                }}>
                  <Image
                    src={img.imageUrl}
                    alt={img.title}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 33vw"
                    style={{ objectFit: 'cover' }}
                    onLoad={() => setLoadedImages(prev => ({ ...prev, [img.id]: true }))}
                  />
                </div>

                {/* Hover overlay with labels */}
                <div 
                  className="gallery-overlay"
                  style={{
                    position: 'absolute',
                    top: 0, left: 0, right: 0, bottom: 0,
                    background: 'linear-gradient(to top, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.1) 80%)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'flex-end',
                    padding: '16px',
                    opacity: 0,
                    transition: 'opacity 0.3s ease',
                    zIndex: 2
                  }}
                >
                  <span className="badge badge-purple" style={{ fontSize: '9px', alignSelf: 'flex-start', marginBottom: '6px', color: 'white', background: 'hsl(var(--secondary-purple))' }}>
                    {img.category}
                  </span>
                  <h5 style={{ color: 'white', fontSize: '13px', fontWeight: 600, fontFamily: 'var(--font-display)' }}>
                    {img.title}
                  </h5>
                  {img.photographer && (
                    <span style={{ color: '#d1d5db', fontSize: '10px', marginTop: '2px' }}>
                      📸 {img.photographer}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="glass-panel" style={{ padding: '40px', textAlign: 'center', color: 'hsl(var(--text-muted))', background: 'white' }}>
          No images uploaded in this category yet.
        </div>
      )}

      {/* Fullscreen Lightbox Modal */}
      {activeImageIndex !== null && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(10, 10, 15, 0.95)',
          backdropFilter: 'blur(10px)',
          zIndex: 1000,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          userSelect: 'none'
        }}>
          {/* Controls Bar */}
          <div style={{
            position: 'absolute',
            top: '20px',
            left: '20px',
            right: '20px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            color: 'white',
            zIndex: 1005
          }}>
            <div>
              <h4 style={{ fontSize: '14px', fontFamily: 'var(--font-display)', fontWeight: 600 }}>
                {filteredImages[activeImageIndex].title}
              </h4>
              <span style={{ fontSize: '11px', color: '#9ca3af' }}>
                Category: {filteredImages[activeImageIndex].category} | License: {filteredImages[activeImageIndex].license || 'Standard'}
              </span>
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button onClick={zoomOut} className="tab-btn" style={{ padding: '8px', color: 'white', display: 'flex', alignItems: 'center' }} title="Zoom Out">
                <ZoomOut size={16} />
              </button>
              <button onClick={zoomIn} className="tab-btn" style={{ padding: '8px', color: 'white', display: 'flex', alignItems: 'center' }} title="Zoom In">
                <ZoomIn size={16} />
              </button>
              <button onClick={() => setZoomScale(1)} className="tab-btn" style={{ padding: '8px', color: 'white', display: 'flex', alignItems: 'center' }} title="Reset Zoom">
                <RefreshCw size={14} />
              </button>
              <button onClick={() => setActiveImageIndex(null)} className="tab-btn" style={{ padding: '8px', background: 'rgba(239, 68, 68, 0.2)', border: 'none', color: '#ef4444', display: 'flex', alignItems: 'center' }} title="Close">
                <X size={16} />
              </button>
            </div>
          </div>

          {/* Slider Prev Button */}
          <button
            onClick={handlePrev}
            style={{
              position: 'absolute',
              left: '20px',
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '50%',
              width: '44px',
              height: '44px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              cursor: 'pointer',
              zIndex: 1002,
              transition: 'var(--transition-smooth)'
            }}
            onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
            onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
          >
            <ChevronLeft size={24} />
          </button>

          {/* Image Container with Zoom & Drag Support */}
          <div
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            style={{
              width: '80%',
              height: '70%',
              position: 'relative',
              cursor: zoomScale > 1 ? (isDragging ? 'grabbing' : 'grab') : 'default',
              overflow: 'hidden',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <div style={{
              transform: `scale(${zoomScale}) translate(${panOffset.x / zoomScale}px, ${panOffset.y / zoomScale}px)`,
              transition: isDragging ? 'none' : 'transform 0.2s ease-out',
              position: 'relative',
              width: '100%',
              height: '100%'
            }}>
              <Image
                src={filteredImages[activeImageIndex].imageUrl}
                alt={filteredImages[activeImageIndex].title}
                fill
                style={{ objectFit: 'contain' }}
                priority
              />
            </div>
          </div>

          {/* Slider Next Button */}
          <button
            onClick={handleNext}
            style={{
              position: 'absolute',
              right: '20px',
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '50%',
              width: '44px',
              height: '44px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              cursor: 'pointer',
              zIndex: 1002,
              transition: 'var(--transition-smooth)'
            }}
            onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
            onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
          >
            <ChevronRight size={24} />
          </button>

          {/* Lightbox Footer details */}
          <div style={{
            position: 'absolute',
            bottom: '20px',
            color: '#9ca3af',
            fontSize: '12px',
            textAlign: 'center',
            zIndex: 1005
          }}>
            {filteredImages[activeImageIndex].source && (
              <span>Source: {filteredImages[activeImageIndex].source} </span>
            )}
            {filteredImages[activeImageIndex].photographer && (
              <span>| Photographer: {filteredImages[activeImageIndex].photographer} </span>
            )}
            <span>| File: {activeImageIndex + 1} of {filteredImages.length}</span>
          </div>

        </div>
      )}

    </div>
  );
};
