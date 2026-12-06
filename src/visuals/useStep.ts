import { useEffect, useState, type RefObject } from 'react';

// Current deck state for the slide that contains `ref`.
// `active` is false while another slide is showing; `step` starts at 0.
export function useStep(ref: RefObject<HTMLElement | null>) {
  const [state, setState] = useState({ active: false, step: 0 });

  useEffect(() => {
    const slide = ref.current?.closest<HTMLElement>('[data-slide]');
    if (!slide) return;

    const update = () =>
      setState({
        active: slide.hasAttribute('data-active'),
        step: Number(slide.dataset.currentStep ?? 0),
      });

    update();
    window.addEventListener('deck:change', update);
    return () => window.removeEventListener('deck:change', update);
  }, [ref]);

  return state;
}
