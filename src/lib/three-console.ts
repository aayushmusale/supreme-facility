import { setConsoleFunction } from "three";

/**
 * three.js (r183+) logs "THREE.Clock: This module has been deprecated" whenever a Clock is created.
 * We never create one: @react-three/fiber does, inside every <Canvas>, and its latest release (9.8.2)
 * has not moved to THREE.Timer yet. The warning cannot be fixed from this project, so this routes
 * three's logs through the official setConsoleFunction hook and drops only that one message.
 * Everything else, including every other warning and error, is logged exactly as before.
 *
 * Remove this file (and its imports) once @react-three/fiber stops using THREE.Clock.
 */
const FIBER_CLOCK_WARNING = "THREE.Clock: This module has been deprecated";

// A module runs once, so this installs once. Only in the browser: that is where the canvases run.
if (typeof window !== "undefined") {
  setConsoleFunction((type: string, message: string, ...params: unknown[]) => {
    if (type === "warn" && typeof message === "string" && message.startsWith(FIBER_CLOCK_WARNING)) return;

    const stack = params[0] as { isStackTrace?: boolean; getError?: (message: string) => Error } | undefined;
    if (type === "error" && stack?.isStackTrace && stack.getError) {
      console.error(stack.getError(message));
      return;
    }
    const log = type === "warn" ? console.warn : type === "error" ? console.error : console.log;
    log(message, ...params);
  });
}
