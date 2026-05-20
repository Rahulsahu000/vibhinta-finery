import { useEffect, useRef } from 'react';

/**
 * Returns a ref. When the element enters the viewport (threshold),
 * the returned `isIntersecting` state is toggled.
 * Useful for lazy-playing videos.
 *
 * @param {IntersectionObserverInit} options
 * @returns {{ ref: React.RefObject, isIntersecting: boolean }}
 */
const useIntersection = (options = { threshold: 0.3 }) => {
  const ref = useRef(null);
  const observerRef = useRef(null);
  const callbacksRef = useRef([]);

  useEffect(() => {
    observerRef.current = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        callbacksRef.current.forEach((cb) => cb(entry.isIntersecting));
      });
    }, options);

    if (ref.current) observerRef.current.observe(ref.current);

    return () => observerRef.current?.disconnect();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return ref;
};

export default useIntersection;
