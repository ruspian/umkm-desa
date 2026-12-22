// Dirender ulang di setiap pindah halaman, jadi isinya memudar masuk pelan
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-in">{children}</div>;
}
