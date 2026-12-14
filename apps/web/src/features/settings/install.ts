/** The parts of the browser that tell whether the app was put on the Home Screen. */
interface InstallDevice {
  navigator: { standalone?: boolean | undefined };
  matchMedia?: ((query: string) => { matches: boolean }) | undefined;
}

/**
 * True if the app runs from the Home Screen or the dock, without the browser around it:
 * `navigator.standalone` on iPhone and iPad, the display mode everywhere else. Then the guide
 * for putting it there has done its work and stays hidden.
 */
export function isInstalledApp(
  device: InstallDevice = {
    navigator: window.navigator as InstallDevice['navigator'],
    matchMedia:
      typeof window.matchMedia === 'function' ? window.matchMedia.bind(window) : undefined,
  },
): boolean {
  if (device.navigator.standalone === true) {
    return true;
  }
  try {
    return (
      device.matchMedia?.('(display-mode: standalone), (display-mode: fullscreen)').matches === true
    );
  } catch {
    return false;
  }
}
