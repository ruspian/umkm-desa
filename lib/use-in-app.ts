"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

// true kalau situs dibuka di dalam aplikasi Android (WebView), supaya menu unduh
// aplikasi tidak muncul di aplikasi itu sendiri
export const useInApp = () =>
  useSyncExternalStore(
    subscribe,
    () => /;\s*wv\)/.test(navigator.userAgent),
    () => false,
  );
