// Keyboard and mouse input controller with one-shot action edge triggers.

export function createInputController() {
  const keys = new Set();
  let useItemQueued = false;
  let rescueQueued = false;
  let pauseQueued = false;
  let cameraQueued = false;
  let muteQueued = false;

  const onKeyDown = (e) => {
    const code = e.code;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) {
      e.preventDefault();
    }
    if (!keys.has(code)) {
      if (code === 'KeyE' || code === 'KeyF' || code === 'KeyX') useItemQueued = true;
      if (code === 'KeyR') rescueQueued = true;
      if (code === 'Escape' || code === 'KeyP') pauseQueued = true;
      if (code === 'KeyC') cameraQueued = true;
      if (code === 'KeyM') muteQueued = true;
    }
    keys.add(code);
  };

  const onKeyUp = (e) => {
    keys.delete(e.code);
  };

  const onBlur = () => {
    keys.clear();
  };

  window.addEventListener('keydown', onKeyDown, { passive: false });
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);

  return {
    queueItem() {
      useItemQueued = true;
    },
    queuePause() {
      pauseQueued = true;
    },
    queueCamera() {
      cameraQueued = true;
    },
    queueMute() {
      muteQueued = true;
    },
    consumeMeta() {
      const meta = {
        pause: pauseQueued,
        camera: cameraQueued,
        mute: muteQueued,
      };
      pauseQueued = false;
      cameraQueued = false;
      muteQueued = false;
      return meta;
    },
    readDrive() {
      const up = keys.has('KeyW') || keys.has('ArrowUp');
      const down = keys.has('KeyS') || keys.has('ArrowDown');
      const left = keys.has('KeyA') || keys.has('ArrowLeft');
      const right = keys.has('KeyD') || keys.has('ArrowRight');
      const drift = keys.has('ShiftLeft') || keys.has('ShiftRight') || keys.has('Space');
      const useItem = useItemQueued;
      const rescue = rescueQueued;
      useItemQueued = false;
      rescueQueued = false;
      return {
        throttle: up ? 1 : 0,
        brake: down ? 1 : 0,
        steer: (left ? 1 : 0) - (right ? 1 : 0),
        drift,
        useItem,
        rescue,
      };
    },
    destroy() {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    },
  };
}
