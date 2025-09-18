export function playSound(src: string) {
  const audio = new Audio(src);
  audio.volume = 1;
  audio.play().catch(e => {
    console.warn("Sound play error:", e);
  });
}
