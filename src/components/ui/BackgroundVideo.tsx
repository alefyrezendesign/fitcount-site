import { useEffect, useRef } from 'react';

export function BackgroundVideo({ src, mobileSrc, poster, mobilePoster, className }: { src: string; mobileSrc?: string; poster: string; mobilePoster?: string; className: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const mobileViewport = matchMedia('(max-width: 767px)');
    let visible = false;
    function sync() {
      if (!video) return;
      const mobile = mobileViewport.matches;
      video.poster = mobile && mobilePoster ? mobilePoster : poster;
      if (visible && !document.hidden && !motion.matches) {
          const selectedSrc = mobile && mobileSrc ? mobileSrc : src;
          if (video.getAttribute('src') !== selectedSrc) {
            video.pause();
            video.src = selectedSrc;
          }
          void video.play().catch(() => {});
          return;
      }
      video.pause();
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(video);
    document.addEventListener('visibilitychange', sync);
    motion.addEventListener('change', sync);
    mobileViewport.addEventListener('change', sync);
    return () => {
      observer.disconnect();
      motion.removeEventListener('change', sync);
      mobileViewport.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
      video.pause();
    };
  }, [src, mobileSrc, poster, mobilePoster]);
  return <video ref={ref} className={className} poster={poster} muted playsInline loop preload="none" aria-hidden="true" />;
}
