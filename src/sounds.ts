// A short local tone keeps the opt-in sound independent of a network connection.
let audio: AudioContext | undefined;
export function playTone(frequency: number) {
    if (typeof AudioContext === 'undefined') return;
    try {
        audio ??= new AudioContext();
        if (audio.state === 'suspended') void audio.resume().catch(() => {});
        const tone = audio.createOscillator();
        const gain = audio.createGain();
        tone.frequency.value = frequency;
        gain.gain.setValueAtTime(0.035, audio.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.09);
        tone.connect(gain).connect(audio.destination);
        tone.start();
        tone.stop(audio.currentTime + 0.1);
    } catch {
        // Some browsers disable audio until a user gesture.
    }
}
