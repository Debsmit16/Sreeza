"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { SessionProvider } from "next-auth/react";
import { useTheme } from "next-themes";
import { motion, AnimatePresence } from "framer-motion";
import {
    GraduationCap,
    LayoutDashboard,
    BookOpen,
    Brain,
    FileText,
    Image as ImageIcon,
    BarChart3,
    Zap,
    Layers,
    LogOut,
    Menu,
    X,
    Moon,
    Sun,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

const navItems = [
    { href: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
    { href: "/dashboard/planner", icon: BookOpen, label: "Study Planner" },
    { href: "/dashboard/tutor", icon: Brain, label: "AI Tutor" },
    { href: "/dashboard/documents", icon: FileText, label: "Documents" },
    { href: "/dashboard/diagrams", icon: ImageIcon, label: "Diagrams" },
    { href: "/dashboard/flashcards", icon: Layers, label: "Flashcards" },
    { href: "/dashboard/revision", icon: Zap, label: "Revision" },
    { href: "/dashboard/analytics", icon: BarChart3, label: "Analytics" },
];

const mobileNavItems = navItems.slice(0, 5); // Show only 5 on mobile bottom nav

function ThemeToggle() {
    const { theme, setTheme } = useTheme();

    return (
        <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="rounded-xl"
        >
            {theme === "dark" ? (
                <Sun className="w-5 h-5" />
            ) : (
                <Moon className="w-5 h-5" />
            )}
        </Button>
    );
}

function Sidebar() {
    const pathname = usePathname();

    return (
        <div className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 border-r border-border bg-sidebar-background">
            {/* Logo */}
            <div className="flex items-center gap-2 px-6 h-16 border-b border-border">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-sky-500 to-teal-500 flex items-center justify-center">
                    <GraduationCap className="w-5 h-5 text-white" />
                </div>
                <span className="text-lg font-bold gradient-text">MedicoAI</span>
            </div>

            {/* Nav */}
            <ScrollArea className="flex-1 py-4">
                <nav className="space-y-1 px-3">
                    {navItems.map((item) => {
                        const isActive = pathname === item.href;
                        return (
                            <Link key={item.href} href={item.href}>
                                <div
                                    className={cn(
                                        "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200",
                                        isActive
                                            ? "bg-primary/10 text-primary"
                                            : "text-muted-foreground hover:text-foreground hover:bg-muted"
                                    )}
                                >
                                    <item.icon className="w-5 h-5 flex-shrink-0" />
                                    <span>{item.label}</span>
                                    {isActive && (
                                        <motion.div
                                            layoutId="sidebar-indicator"
                                            className="absolute left-0 w-1 h-6 bg-primary rounded-r-full"
                                        />
                                    )}
                                </div>
                            </Link>
                        );
                    })}
                </nav>
            </ScrollArea>

            {/* Bottom */}
            <div className="p-4 border-t border-border space-y-2">
                <ThemeToggle />
                <Button
                    variant="ghost"
                    className="w-full justify-start gap-3 text-muted-foreground hover:text-destructive rounded-xl"
                    onClick={() => signOut({ callbackUrl: "/" })}
                >
                    <LogOut className="w-5 h-5" />
                    Sign Out
                </Button>
            </div>
        </div>
    );
}

function MobileHeader() {
    const [open, setOpen] = useState(false);
    const pathname = usePathname();

    return (
        <header className="md:hidden fixed top-0 left-0 right-0 z-50 glass h-14">
            <div className="flex items-center justify-between px-4 h-full">
                <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-sky-500 to-teal-500 flex items-center justify-center">
                        <GraduationCap className="w-4 h-4 text-white" />
                    </div>
                    <span className="font-bold gradient-text">MedicoAI</span>
                </div>

                <div className="flex items-center gap-2">
                    <ThemeToggle />
                    <Sheet open={open} onOpenChange={setOpen}>
                        <SheetTrigger asChild>
                            <Button variant="ghost" size="icon" className="rounded-xl">
                                {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                            </Button>
                        </SheetTrigger>
                        <SheetContent side="right" className="w-64 p-0">
                            <div className="flex flex-col h-full">
                                <div className="p-6 border-b border-border">
                                    <h2 className="text-lg font-bold">Navigation</h2>
                                </div>
                                <ScrollArea className="flex-1 py-4">
                                    <nav className="space-y-1 px-3">
                                        {navItems.map((item) => {
                                            const isActive = pathname === item.href;
                                            return (
                                                <Link
                                                    key={item.href}
                                                    href={item.href}
                                                    onClick={() => setOpen(false)}
                                                >
                                                    <div
                                                        className={cn(
                                                            "flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium transition-colors",
                                                            isActive
                                                                ? "bg-primary/10 text-primary"
                                                                : "text-muted-foreground hover:text-foreground hover:bg-muted"
                                                        )}
                                                    >
                                                        <item.icon className="w-5 h-5" />
                                                        <span>{item.label}</span>
                                                    </div>
                                                </Link>
                                            );
                                        })}
                                    </nav>
                                </ScrollArea>
                                <div className="p-4 border-t border-border">
                                    <Button
                                        variant="ghost"
                                        className="w-full justify-start gap-3 text-muted-foreground hover:text-destructive rounded-xl"
                                        onClick={() => signOut({ callbackUrl: "/" })}
                                    >
                                        <LogOut className="w-5 h-5" />
                                        Sign Out
                                    </Button>
                                </div>
                            </div>
                        </SheetContent>
                    </Sheet>
                </div>
            </div>
        </header>
    );
}

function MobileBottomNav() {
    const pathname = usePathname();

    return (
        <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 glass mobile-bottom-nav border-t border-border">
            <div className="flex items-center justify-around px-2 py-2">
                {mobileNavItems.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                        <Link key={item.href} href={item.href} className="relative">
                            <div
                                className={cn(
                                    "flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl transition-all duration-200",
                                    isActive ? "text-primary" : "text-muted-foreground"
                                )}
                            >
                                <item.icon className="w-5 h-5" />
                                <span className="text-[10px] font-medium">{item.label.split(" ").pop()}</span>
                                {isActive && (
                                    <motion.div
                                        layoutId="mobile-nav-indicator"
                                        className="absolute -top-0.5 w-8 h-0.5 bg-primary rounded-full"
                                    />
                                )}
                            </div>
                        </Link>
                    );
                })}
            </div>
        </nav>
    );
}

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <SessionProvider>
            <div className="min-h-screen bg-background">
                <Sidebar />
                <MobileHeader />

                {/* Main content */}
                <main className="md:pl-64">
                    <div className="pt-14 md:pt-0 pb-20 md:pb-0">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={usePathname()}
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -8 }}
                                transition={{ duration: 0.2 }}
                            >
                                {children}
                            </motion.div>
                        </AnimatePresence>
                    </div>
                </main>

                <MobileBottomNav />
            </div>
        </SessionProvider>
    );
}
