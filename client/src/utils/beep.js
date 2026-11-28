let ctx;

export function beep(freq = 880, ms = 160, volume = 0.25) {
    try {
        ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
        if (ctx.state === "suspended") ctx.resume();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(volume, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + ms / 1000);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + ms / 1000);
    } catch {
        /* sound is optional, never break the page */
    }
}

// two rising tones: "someone is asking something"
export function doubleBeep() {
    beep(880, 150);
    setTimeout(() => beep(1175, 220), 200);
}