"use client";

import { useState } from "react";

type ProjectImageSliderProps = {
  images: string[];
  title: string;
};

export default function ProjectImageSlider({ images, title }: ProjectImageSliderProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  if (images.length === 0) return null;

  const showControls = images.length > 1;
  const showPrevious = () => setActiveIndex((index) => (index - 1 + images.length) % images.length);
  const showNext = () => setActiveIndex((index) => (index + 1) % images.length);

  return (
    <div className="cover project-slider" aria-label={`${title} 이미지`}>
      <img src={images[activeIndex]} alt={`${title} 이미지 ${activeIndex + 1}`} />
      {showControls && (
        <>
          <button className="slider-arrow slider-previous" type="button" onClick={showPrevious} aria-label="이전 이미지">
            ‹
          </button>
          <button className="slider-arrow slider-next" type="button" onClick={showNext} aria-label="다음 이미지">
            ›
          </button>
          <div className="slider-indicator" aria-live="polite">
            {activeIndex + 1} / {images.length}
          </div>
        </>
      )}
    </div>
  );
}
