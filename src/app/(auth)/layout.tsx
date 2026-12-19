import { MotionProvider } from "@/components/motion/motion-provider";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <MotionProvider>
      <main className="min-h-screen bg-ivory">{children}</main>
    </MotionProvider>
  );
}
