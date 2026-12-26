// The original 620svh page had 520svh of scroll travel. Add 40% of that
// travel inside the CRT before the next page starts opening.
const originalScrollScreens = 5.2
const addedScrollScreens = originalScrollScreens * 0.4
const totalScrollScreens = originalScrollScreens + addedScrollScreens

export const originalScrollShare = originalScrollScreens / totalScrollScreens
export const nextSceneRevealStart =
  (originalScrollScreens * 0.8 + addedScrollScreens) / totalScrollScreens
export const nextSceneRevealDuration =
  (originalScrollScreens * 0.1) / totalScrollScreens
