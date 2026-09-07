import { ref, onMounted, onBeforeUnmount } from 'vue';
import { timeStr } from '../utils/format';

export const useClock = () => {
  const nowText = ref(timeStr());
  let timer: ReturnType<typeof setInterval> | null = null;

  onMounted(() => {
    timer = setInterval(() => {
      nowText.value = timeStr();
    }, 1000);
  });

  onBeforeUnmount(() => {
    if (timer) clearInterval(timer);
  });

  return { nowText };
};
