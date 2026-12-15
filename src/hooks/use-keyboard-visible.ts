import { useEffect, useState } from 'react';
import { Keyboard, Platform } from 'react-native';

const KEYBOARD_SETTLE_DELAY = 160;

export const useKeyboardVisible = (): boolean => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    let hideTimeout: ReturnType<typeof setTimeout> | null = null;
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const handleShow = () => {
      if (hideTimeout) {
        clearTimeout(hideTimeout);
        hideTimeout = null;
      }
      setIsVisible(true);
    };

    const handleHide = () => {
      if (hideTimeout) clearTimeout(hideTimeout);
      hideTimeout = setTimeout(() => {
        hideTimeout = null;
        setIsVisible(false);
      }, KEYBOARD_SETTLE_DELAY);
    };

    const showSubscription = Keyboard.addListener(showEvent, handleShow);
    const hideSubscription = Keyboard.addListener(hideEvent, handleHide);

    return () => {
      if (hideTimeout) clearTimeout(hideTimeout);
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);

  return isVisible;
};
