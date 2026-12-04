import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { Button } from "./ui/button";
import { cn } from "@/lib/utils";

const navLinks = [
    { name: "Home", href: "home" },
    { name: "Services", href: "services" },
    { name: "Portfolio", href: "portfolio" },
    { name: "About", href: "about" },
    { name: "Contact", href: "contact" },
];

const Navbar = () => {
    const [scrolled, setScrolled] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    const [activeSection, setActiveSection] = useState("home");

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 16);
        window.addEventListener("scroll", handleScroll);
        handleScroll();
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    useEffect(() => {
        const sections = navLinks
            .map((link) => document.getElementById(link.href))
            .filter(Boolean) as HTMLElement[];

        if (sections.length === 0) return;

        const observer = new IntersectionObserver(
            (entries) => {
                const visible = entries
                    .filter((entry) => entry.isIntersecting)
                    .sort((a, b) => (b.intersectionRatio || 0) - (a.intersectionRatio || 0));

                if (visible.length > 0) {
                    setActiveSection(visible[0].target.id);
                }
            },
            {
                rootMargin: "-140px 0px -60% 0px",
                threshold: [0.1, 0.35, 0.6],
            }
        );

        sections.forEach((section) => observer.observe(section));
        return () => observer.disconnect();
    }, []);

    const handleNavClick = (href: string) => {
        const target = document.getElementById(href);
        if (target) {
            target.scrollIntoView({ behavior: "smooth", block: "start" });
        }
        setActiveSection(href);
        setIsOpen(false);
    };

    return (
        <header className="fixed inset-x-0 top-0 z-50">
            <div
                className={cn(
                    "mx-auto flex w-full max-w-[1440px] items-center justify-between px-4 transition-all duration-300",
                    scrolled
                        ? "bg-[#081B35]/96 backdrop-blur-xl border-b border-white/10 py-2 shadow-[0_32px_80px_-52px_rgba(0,0,0,0.82)]"
                        : "bg-transparent py-4"
                )}
            >
                <div className="flex flex-1 justify-center px-2 md:px-4">
                    <div className={cn(
                        "relative flex w-full max-w-[1080px] items-center justify-between gap-4 rounded-[2rem] border border-white/10 bg-[#081B35]/95 px-4 py-3 shadow-[0_26px_90px_-44px_rgba(0,0,0,0.8)] transition-all duration-300",
                        scrolled ? "backdrop-blur-xl" : ""
                    )}>
                        <div className="absolute inset-x-0 top-0 h-px bg-white/10" />
                        <div className="absolute left-5 top-1/2 h-3 w-3 -translate-y-1/2 rounded-full bg-white/10 shadow-[0_0_20px_rgba(255,255,255,0.12)]" />
                        <div className="absolute right-5 top-1/2 h-3 w-3 -translate-y-1/2 rounded-full bg-white/10 shadow-[0_0_20px_rgba(255,255,255,0.12)]" />

                        <div className="flex items-center gap-3">
                            <div className="relative flex h-12 w-12 items-center justify-center rounded-full border border-white/10 bg-[#0F2D5C] shadow-inner shadow-black/70">
                                <div className="absolute inset-0 rounded-full bg-gradient-to-br from-white/10 via-transparent to-transparent" />
                                <div className="relative h-7 w-7 rounded-full bg-[#081B35] border border-white/10">
                                    <div className="absolute inset-1 rounded-full bg-[#0B1A2F]" />
                                </div>
                            </div>
                            <div className="hidden xl:flex flex-col leading-tight text-white uppercase tracking-[0.24em]">
                                <span className="text-[0.65rem] text-white/60">Shutter</span>
                                <span className="text-sm font-semibold">Production</span>
                            </div>
                        </div>

                        <div className="relative flex flex-1 items-center justify-center">
                            <div className="absolute inset-y-0 left-0 right-0 mx-auto h-[72px] w-full max-w-[720px] rounded-[1.75rem] border border-white/10 bg-[#081B35]/0" />
                            <nav className="relative z-10 flex flex-1 items-center justify-center gap-10 text-[0.75rem] uppercase tracking-[0.35em] text-white/70">
                                {navLinks.map(({ name, href }) => {
                                    const isActive = activeSection === href;
                                    return (
                                        <button
                                            key={href}
                                            type="button"
                                            onClick={() => handleNavClick(href)}
                                            className={cn(
                                                "relative text-[0.75rem] font-semibold uppercase tracking-[0.35em] transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/50",
                                                isActive ? "text-white" : "text-white/55 hover:text-white"
                                            )}
                                            aria-label={`Go to ${name}`}
                                        >
                                            <span>{name}</span>
                                            {isActive && (
                                                <span className="absolute -bottom-3 left-1/2 h-1 rounded-full bg-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.4)]" style={{ width: "2.2rem", transform: "translateX(-50%)" }} />
                                            )}
                                        </button>
                                    );
                                })}
                            </nav>
                        </div>

                        <div className="flex items-center gap-3">
                            <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-2 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]">
                                <span className="h-2.5 w-2.5 rounded-full bg-amber-400 shadow-[0_0_18px_rgba(245,158,11,0.45)]" />
                                <span className="text-[0.65rem] uppercase tracking-[0.35em] text-white/70">Live</span>
                            </div>
                            <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-2 shadow-[0_16px_40px_-28px_rgba(246,195,67,0.45)]">
                                <motion.span
                                    animate={{ scale: [0.95, 1.25, 0.95] }}
                                    transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
                                    className="h-3 w-3 rounded-full bg-[#FF2A2A] shadow-[0_0_18px_rgba(255,42,42,0.45)]"
                                />
                                <span className="text-[0.65rem] uppercase tracking-[0.35em] text-white/75">REC</span>
                            </div>
                            <Button
                                size="sm"
                                variant="outline"
                                className="h-11 rounded-full border border-[#F6C343]/30 bg-[#081B35]/10 px-5 text-white/95 shadow-[0_18px_40px_-24px_rgba(246,195,67,0.25)] hover:bg-white/10"
                                onClick={() => handleNavClick("contact")}
                            >
                                Request Quote
                            </Button>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-3 md:hidden py-3">
                    <button
                        onClick={() => setIsOpen((prev) => !prev)}
                        aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
                        className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-[#0F2D5C]/95 text-white transition-all duration-300 hover:bg-[#0F2D5C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/70"
                    >
                        {isOpen ? <X size={20} /> : <Menu size={20} />}
                    </button>
                </div>
            </div>

            {isOpen && (
                <div className="absolute inset-x-0 top-full z-40 bg-[#081B35]/95 border-t border-white/10 backdrop-blur-xl px-4 py-4 shadow-2xl md:hidden">
                    <div className="rounded-[2rem] border border-white/10 bg-[#0F2D5C]/95 p-4 shadow-[0_20px_80px_-40px_rgba(0,0,0,0.8)]">
                        <div className="flex flex-col gap-3">
                            {navLinks.map(({ name, href }) => {
                                const isActive = activeSection === href;
                                return (
                                    <button
                                        key={href}
                                        type="button"
                                        onClick={() => handleNavClick(href)}
                                        className={cn(
                                            "flex w-full items-center gap-3 rounded-2xl border px-4 py-4 text-left text-sm transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/70",
                                            isActive
                                                ? "border-gold bg-white/10 text-white"
                                                : "border-white/10 bg-white/5 text-white/80 hover:border-gold hover:bg-white/10 hover:text-white"
                                        )}
                                    >
                                        <span className="uppercase tracking-[0.2em]">{name}</span>
                                    </button>
                                );
                            })}
                            <Button
                                size="lg"
                                className="w-full rounded-2xl bg-[#F6C343] text-[#081B35] shadow-lg shadow-[#F6C343]/30"
                                onClick={() => {
                                    setIsOpen(false);
                                    handleNavClick("contact");
                                }}
                            >
                                Request Quote
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </header>
    );
};

export default Navbar;
