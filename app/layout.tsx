import type { Metadata } from "next";
import "./globals.css";
export const metadata:Metadata={title:"ADVORA — Advertise Smarter. Reach Further.",description:"Jukwaa la AI la kutengeneza matangazo na kusimamia kampeni za biashara."};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="sw"><body>{children}</body></html>}