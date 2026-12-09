import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Inn Academy | F&B Management Program",
  description:
    "Εξειδικευμένο πρόγραμμα στον τομέα του Food & Beverage Management. Online εκπαίδευση, 4 Masterclasses στην Αθήνα, πιστοποιητικό από το IST College & βεβαίωση από την InnAcademy.",
  robots: { index: false, follow: false },
};

export default function FnbLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
