import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUI, type TransitionKind } from '../store/useUI';
import { navigateWithTransition } from '../lib/transitionController';

export function useDirectionNavigate() {
  const navigate = useNavigate();
  const setNavDirection = useUI((s) => s.setNavDirection);
  const setTransitionKind = useUI((s) => s.setTransitionKind);

  return useCallback(
    (
      to: string,
      direction: 1 | -1 = 1,
      kind: TransitionKind = 'sibling',
    ) => {
      setNavDirection(direction);
      setTransitionKind(kind);
      navigateWithTransition(to, navigate, { kind, direction });
    },
    [navigate, setNavDirection, setTransitionKind],
  );
}
