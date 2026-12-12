import { useEffect, useLayoutEffect, useRef, useState } from 'react';

export default function SkeletonImage({
  src,
  alt = '',
  className = '',
  wrapperClassName = '',
  wrapperStyle,
  imgStyle,
  loading = 'lazy',
  decoding = 'async',
  animateOnScroll = true,
  onClick,
  onLoad: onLoadProp,
  onError: onErrorProp,
}) {
  const wrapRef = useRef(null);
  const imgRef = useRef(null);

  const [shouldLoad, setShouldLoad] = useState(!animateOnScroll);
  const [isInView, setIsInView] = useState(!animateOnScroll);
  const [statusBySrc, setStatusBySrc] = useState({ src, status: 'loading' });
  const [hiddenSkeletonSrc, setHiddenSkeletonSrc] = useState(null);

  const status = statusBySrc.src === src ? statusBySrc.status : 'loading';

  useEffect(() => {
    if (!animateOnScroll) {
      setShouldLoad(true);
      setIsInView(true);
      return undefined;
    }

    const node = wrapRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setShouldLoad(true);
      setIsInView(true);
      return undefined;
    }

    const loadObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoad(true);
          loadObserver.disconnect();
        }
      },
      { rootMargin: '80px 0px', threshold: 0 }
    );

    const viewObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setIsInView(true);
          viewObserver.disconnect();
        }
      },
      { rootMargin: '0px 0px -20px 0px', threshold: 0.06 }
    );

    loadObserver.observe(node);
    viewObserver.observe(node);

    return () => {
      loadObserver.disconnect();
      viewObserver.disconnect();
    };
  }, [animateOnScroll, src]);

  useLayoutEffect(() => {
    if (!src) {
      setStatusBySrc({ src, status: 'error' });
      return;
    }

    if (!shouldLoad) {
      setStatusBySrc({ src, status: 'loading' });
      return;
    }

    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      setStatusBySrc({ src, status: 'loaded' });
    } else {
      setStatusBySrc({ src, status: 'loading' });
    }
  }, [src, shouldLoad]);

  const isLoaded = status === 'loaded';
  const isError = status === 'error';
  const isRevealed = isLoaded && isInView;
  const showSkeleton = !isError && hiddenSkeletonSrc !== src;
  const isSkeletonFading = isRevealed && hiddenSkeletonSrc !== src;

  useEffect(() => {
    if (!isRevealed) return undefined;
    const timer = window.setTimeout(() => {
      setHiddenSkeletonSrc(src);
    }, 380);
    return () => window.clearTimeout(timer);
  }, [isRevealed, src]);

  const handleLoad = (e) => {
    setStatusBySrc({ src, status: 'loaded' });
    onLoadProp?.(e);
  };

  const handleError = (e) => {
    setStatusBySrc({ src, status: 'error' });
    onErrorProp?.(e);
  };

  const imgStateClass = isRevealed
    ? animateOnScroll
      ? 'is-scroll-revealed'
      : 'is-revealed'
    : 'is-hidden';

  return (
    <div
      ref={wrapRef}
      className={`img-skeleton-wrap${!isRevealed && !isError ? ' is-loading' : ''}${
        isError ? ' is-error' : ''
      }${wrapperClassName ? ` ${wrapperClassName}` : ''}`}
      style={wrapperStyle}
    >
      {showSkeleton && (
        <div
          className={`img-skeleton${isSkeletonFading ? ' is-fading' : ''}`}
          aria-hidden="true"
        />
      )}

      {isError ? (
        <div className="img-skeleton-fallback" role="img" aria-label={alt}>
          <i className="fas fa-image" aria-hidden="true" />
        </div>
      ) : (
        shouldLoad && (
          <img
            ref={imgRef}
            src={src}
            alt={alt}
            className={`${className ? `${className} ` : ''}skeleton-img-el ${imgStateClass}`}
            style={imgStyle}
            loading={loading}
            decoding={decoding}
            onClick={onClick}
            onLoad={handleLoad}
            onError={handleError}
          />
        )
      )}
    </div>
  );
}
