
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

class HapticManager {
    private hasHardware: boolean = false;

    constructor() {
        if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
            this.hasHardware = true;
        }
    }

    private vibrate(pattern: number | number[]) {
        if (!this.hasHardware) return;
        try {
            // Navigator.vibrate returns true if successful, false otherwise
            navigator.vibrate(pattern);
        } catch (e) {
            // Fail silently if blocked or not supported in specific context
        }
    }

    /** Subtle tick for small interactions (toggles, small buttons) */
    public light() { 
        this.vibrate(10); 
    }

    /** Distinct tap for standard interactions (page turns, choices) */
    public medium() { 
        this.vibrate(30); 
    }

    /** Heavy thud for major actions (launch, reset, open book) */
    public heavy() { 
        this.vibrate(70); 
    }

    /** Pulse for success or attention */
    public success() { 
        this.vibrate([30, 50, 30]); 
    }
}

export const hapticManager = new HapticManager();
