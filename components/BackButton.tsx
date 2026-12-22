"use client";

const BackButton = () => (
  <button
    type="button"
    onClick={() => window.history.back()}
    className="pop-btn inline-flex items-center rounded-full bg-card px-6 py-3 font-bold text-foreground"
  >
    Kembali
  </button>
);

export default BackButton;
