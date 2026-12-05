import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, ChevronLeft, ChevronRight, ChevronDown, Maximize2 } from "lucide-react";
import { optimizeImage } from "@/lib/image-optimizer";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "./ui/dialog";
import { Button } from "./ui/button";
import { cn } from "@/lib/utils";
import { portfolioItems, PortfolioItem } from "../data/portfolioVideos";

type MediaType = "Videos" | "Pictures" | "Motion Graphics";

const MEDIA_TYPES: MediaType[] = ["Videos", "Pictures", "Motion Graphics"];

const CATEGORIES_BY_MEDIA_TYPE: Record<MediaType, string[]> = {
    "Videos": ["Documentary", "Corporate", "Live streams"],
    "Pictures": ["Documentary", "Corporate"],
    "Motion Graphics": [],
};

const PortfolioSection = () => {
    const [activeMediaType, setActiveMediaType] = useState<MediaType>("Videos");
    const [activeCategory, setActiveCategory] = useState("Documentary");
    const [hoveredType, setHoveredType] = useState<MediaType | null>(null);
    const [selectedItem, setSelectedItem] = useState<PortfolioItem | null>(null);
    const [visibleCount, setVisibleCount] = useState(6);
    const [loadedImages, setLoadedImages] = useState<Record<number, boolean>>({});
    const hoverCloseTimer = useRef<number | null>(null);

    const openHoverMenu = (type: MediaType) => {
        if (hoverCloseTimer.current) {
            window.clearTimeout(hoverCloseTimer.current);
            hoverCloseTimer.current = null;
        }
        if (CATEGORIES_BY_MEDIA_TYPE[type].length > 0 && type !== activeMediaType) {
            setHoveredType(type);
        } else {
            setHoveredType(null);
        }
    };

    const scheduleCloseHoverMenu = () => {
        if (hoverCloseTimer.current) {
            window.clearTimeout(hoverCloseTimer.current);
        }
        hoverCloseTimer.current = window.setTimeout(() => {
            setHoveredType(null);
        }, 120);
    };

    useEffect(() => {
        return () => {
            if (hoverCloseTimer.current) {
                window.clearTimeout(hoverCloseTimer.current);
            }
        };
    }, []);

    const handleSelectMediaType = (type: MediaType, category?: string) => {
        const validCategories = CATEGORIES_BY_MEDIA_TYPE[type];
        setActiveMediaType(type);
        if (category && validCategories.includes(category)) {
            setActiveCategory(category);
        } else if (validCategories.length > 0 && !validCategories.includes(activeCategory)) {
            setActiveCategory(validCategories[0]);
        }
        setVisibleCount(6);
        setHoveredType(null);
    };

    const handleImageLoad = (id: number) => {
        setLoadedImages(prev => ({ ...prev, [id]: true }));
    };

    const filteredItems = useMemo(() => {
        return portfolioItems.filter(item => {
            if (activeMediaType === "Motion Graphics") {
                return item.category === "Motion Graphics" && !item.isImage;
            }
            const matchesCategory = item.category === activeCategory;
            const matchesMediaType = activeMediaType === "Videos"
                ? (!item.isImage && item.category !== "Motion Graphics")
                : Boolean(item.isImage);
            return matchesCategory && matchesMediaType;
        });
    }, [activeMediaType, activeCategory]);

    const visibleItems = filteredItems.slice(0, visibleCount);
    const activeCategories = CATEGORIES_BY_MEDIA_TYPE[activeMediaType];

    const selectedIndex = selectedItem
        ? filteredItems.findIndex(item => item.id === selectedItem.id)
        : -1;

    const handleNext = useCallback(() => {
        if (selectedIndex === -1 || filteredItems.length <= 1) return;
        const nextIndex = (selectedIndex + 1) % filteredItems.length;
        setSelectedItem(filteredItems[nextIndex]);
    }, [selectedIndex, filteredItems]);

    const handlePrev = useCallback(() => {
        if (selectedIndex === -1 || filteredItems.length <= 1) return;
        const prevIndex = (selectedIndex - 1 + filteredItems.length) % filteredItems.length;
        setSelectedItem(filteredItems[prevIndex]);
    }, [selectedIndex, filteredItems]);

    useEffect(() => {
        if (!selectedItem) return;
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "ArrowRight") handleNext();
            if (e.key === "ArrowLeft") handlePrev();
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [selectedItem, handleNext, handlePrev]);

    return (
        <section id="portfolio" className="py-24 bg-background">
            <div className="container mx-auto px-4">
                <div className="text-center mb-14">
                    <h2 className="text-4xl md:text-6xl font-bold mb-4 text-[#0C3249] dark:text-foreground tracking-tight">
                        Our Work
                    </h2>
                    <div className="w-24 h-1.5 bg-gold mx-auto rounded-full mb-10" />

                    {/* Primary Media Type Selector (Videos / Pictures / Motion Graphics) */}
                    <div className="relative flex flex-wrap justify-center gap-3 sm:gap-4 mb-6 z-30">
                        {MEDIA_TYPES.map((type) => {
                            const isActive = activeMediaType === type;
                            const subCategories = CATEGORIES_BY_MEDIA_TYPE[type];
                            const hasSubCategories = subCategories.length > 0;
                            const isHovered = hoveredType === type;

                            return (
                                <div
                                    key={type}
                                    className="relative"
                                    onMouseEnter={() => openHoverMenu(type)}
                                    onMouseLeave={scheduleCloseHoverMenu}
                                >
                                    <button
                                        type="button"
                                        onClick={() => handleSelectMediaType(type)}
                                        aria-expanded={hasSubCategories ? (isActive || isHovered) : undefined}
                                        className={cn(
                                            "relative inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-semibold tracking-wider transition-all duration-300 border cursor-pointer select-none",
                                            isActive
                                                ? "bg-gold text-black border-gold shadow-md shadow-gold/20"
                                                : "bg-background text-muted-foreground border-border hover:border-[#0C3249]/40 dark:hover:border-white/30 hover:text-foreground"
                                        )}
                                    >
                                        <span>{type}</span>
                                        {hasSubCategories && (
                                            <ChevronDown
                                                size={14}
                                                className={cn(
                                                    "transition-transform duration-200 opacity-75",
                                                    (isHovered || isActive) && "rotate-180 opacity-100"
                                                )}
                                            />
                                        )}
                                    </button>

                                    {/* Smooth Hover Quick-Jump Menu for inactive tabs (with invisible hover bridge, never overlaps cards) */}
                                    <AnimatePresence>
                                        {hasSubCategories && isHovered && (
                                            <motion.div
                                                initial={{ opacity: 0, y: -6, scale: 0.96 }}
                                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                                exit={{ opacity: 0, y: -6, scale: 0.96 }}
                                                transition={{ duration: 0.18, ease: "easeOut" }}
                                                className="hidden md:block absolute left-1/2 top-full -translate-x-1/2 pt-2.5 z-50"
                                            >
                                                <div className="flex items-center gap-1.5 rounded-full border border-white/15 bg-[#0C3249]/95 p-1.5 shadow-2xl backdrop-blur-xl">
                                                    {subCategories.map((category) => (
                                                        <button
                                                            key={category}
                                                            type="button"
                                                            onClick={() => handleSelectMediaType(type, category)}
                                                            className={cn(
                                                                "whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-semibold tracking-wide transition-all duration-200 cursor-pointer",
                                                                activeMediaType === type && activeCategory === category
                                                                    ? "bg-gold text-black shadow-sm"
                                                                    : "text-white/85 hover:bg-white/15 hover:text-white"
                                                            )}
                                                        >
                                                            {category}
                                                        </button>
                                                    ))}
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            );
                        })}
                    </div>

                    {/* Active Sub-Category Bar (Always centered in-flow, zero card overlap) */}
                    <div className="min-h-[48px] flex items-center justify-center">
                        <AnimatePresence mode="wait">
                            {activeCategories.length > 0 && (
                                <motion.div
                                    key={activeMediaType}
                                    initial={{ opacity: 0, y: -6 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -6 }}
                                    transition={{ duration: 0.2, ease: "easeOut" }}
                                    className="inline-flex flex-wrap items-center justify-center gap-2 rounded-full bg-muted/80 dark:bg-white/5 border border-border p-1.5"
                                >
                                    {activeCategories.map((category) => {
                                        const isSelected = activeCategory === category;
                                        return (
                                            <button
                                                key={category}
                                                type="button"
                                                onClick={() => {
                                                    setActiveCategory(category);
                                                    setVisibleCount(6);
                                                }}
                                                className={cn(
                                                    "relative px-5 py-2 rounded-full text-xs sm:text-sm font-semibold tracking-wide transition-colors duration-200 cursor-pointer",
                                                    isSelected
                                                        ? "text-white"
                                                        : "text-muted-foreground hover:text-foreground"
                                                )}
                                            >
                                                {isSelected && (
                                                    <motion.span
                                                        layoutId="activeCategoryPill"
                                                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                                                        className="absolute inset-0 rounded-full bg-[#0C3249] shadow-md shadow-[#0C3249]/20"
                                                    />
                                                )}
                                                <span className="relative z-10">{category}</span>
                                            </button>
                                        );
                                    })}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>

                {/* Grid */}
                <motion.div
                    layout
                    className="grid md:grid-cols-2 lg:grid-cols-3 gap-8"
                >
                    <AnimatePresence mode="popLayout">
                        {visibleItems.map((item) => {
                            const isLoaded = loadedImages[item.id];
                            const cardSrc = item.isImage
                                ? optimizeImage(item.thumbnail, { width: 1000, quality: 85 })
                                : item.thumbnail;

                            return (
                                <motion.div
                                    layout
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    transition={{ duration: 0.35, ease: "easeOut" }}
                                    key={item.id}
                                    className="group relative aspect-video rounded-2xl overflow-hidden cursor-pointer shadow-lg hover:shadow-2xl transition-shadow duration-300 bg-[#0C3249]/10 border border-border/60"
                                    onClick={() => setSelectedItem(item)}
                                >
                                    {/* Shimmer Placeholder */}
                                    {!isLoaded && (
                                        <div className="absolute inset-0 bg-[#0C3249]/10 dark:bg-zinc-800 animate-pulse z-0" />
                                    )}

                                    <img
                                        src={cardSrc}
                                        alt={item.title || `${item.category} ${item.isImage ? "photo" : "video"}`}
                                        className={cn(
                                            "w-full h-full object-cover object-[50%_22%] transition-transform duration-700 ease-out group-hover:scale-[1.03] z-10",
                                            isLoaded ? "opacity-100 animate-in fade-in duration-500" : "opacity-0"
                                        )}
                                        onLoad={() => handleImageLoad(item.id)}
                                        onError={(e) => {
                                            const target = e.currentTarget;
                                            if (target.dataset.fallbackApplied) return;
                                            target.dataset.fallbackApplied = "1";
                                            if (target.src.includes("maxresdefault.jpg")) {
                                                target.src = target.src.replace("maxresdefault.jpg", "hqdefault.jpg");
                                            } else if (target.src !== item.thumbnail) {
                                                target.src = item.thumbnail;
                                            }
                                        }}
                                        loading="lazy"
                                        decoding="async"
                                    />

                                    {/* Video Overlay & Play Button */}
                                    {!item.isImage ? (
                                        <>
                                            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent opacity-75 group-hover:opacity-100 transition-opacity duration-300 z-20" />
                                            <div className="absolute inset-0 flex items-center justify-center z-30">
                                                <div className="w-16 h-16 bg-white/15 backdrop-blur-md border border-white/25 rounded-full flex items-center justify-center text-white scale-90 opacity-0 group-hover:scale-100 group-hover:opacity-100 transition-all duration-300 shadow-2xl">
                                                    <Play fill="white" size={28} className="ml-1" />
                                                </div>
                                            </div>
                                        </>
                                    ) : (
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20 flex items-end justify-end p-4">
                                            <span className="inline-flex items-center gap-1.5 rounded-full bg-black/55 backdrop-blur-md border border-white/20 px-3 py-1.5 text-xs font-medium text-white translate-y-1 group-hover:translate-y-0 transition-transform duration-300">
                                                <Maximize2 size={13} />
                                                View
                                            </span>
                                        </div>
                                    )}
                                </motion.div>
                            );
                        })}
                    </AnimatePresence>
                </motion.div>

                {/* See More Button */}
                {visibleCount < filteredItems.length && (
                    <div className="mt-12 text-center">
                        <Button
                            variant="outline"
                            onClick={() => setVisibleCount(prev => prev + 6)}
                            className="rounded-full px-8 py-6 text-base font-semibold border-[#0C3249] text-[#0C3249] dark:border-white/30 dark:text-foreground hover:bg-[#0C3249] hover:text-white transition-all duration-300 cursor-pointer"
                        >
                            See More
                        </Button>
                    </div>
                )}

                {/* Media Modal */}
                <Dialog open={!!selectedItem} onOpenChange={() => setSelectedItem(null)}>
                    <DialogContent className="max-w-5xl p-0 overflow-hidden bg-black border border-white/10 animate-in fade-in zoom-in duration-300">
                        <DialogHeader className="sr-only">
                            <DialogTitle>{selectedItem?.title || selectedItem?.category}</DialogTitle>
                            <DialogDescription>{selectedItem?.description || `${selectedItem?.category} media preview`}</DialogDescription>
                        </DialogHeader>
                        <div className="flex flex-col">
                            {/* Video/Image Container */}
                            <div className="relative pt-[56.25%] bg-black group/modal overflow-hidden">
                                <AnimatePresence mode="wait">
                                    <motion.div
                                        key={selectedItem?.id}
                                        initial={{ opacity: 0, x: 30 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: -30 }}
                                        transition={{ duration: 0.25, ease: "easeOut" }}
                                        className="absolute inset-0 w-full h-full flex items-center justify-center"
                                    >
                                        {selectedItem && (
                                            selectedItem.isImage ? (
                                                <img
                                                    src={optimizeImage(selectedItem.thumbnail, { width: 1800, quality: 90 })}
                                                    alt={selectedItem.title || selectedItem.category}
                                                    className="max-w-full max-h-full object-contain"
                                                    onError={(e) => {
                                                        const target = e.currentTarget;
                                                        if (target.src !== selectedItem.thumbnail) {
                                                            target.src = selectedItem.thumbnail;
                                                        }
                                                    }}
                                                />
                                            ) : (
                                                <iframe
                                                    src={selectedItem.videoUrl}
                                                    title={selectedItem.title || `${selectedItem.category} video`}
                                                    className="w-full h-full"
                                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                                    allowFullScreen
                                                />
                                            )
                                        )}
                                    </motion.div>
                                </AnimatePresence>

                                {/* Navigation Arrows */}
                                {filteredItems.length > 1 && (
                                    <>
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handlePrev();
                                            }}
                                            className="absolute left-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-black/50 hover:bg-black/85 text-white/85 hover:text-white border border-white/20 transition-all opacity-0 group-hover/modal:opacity-100 cursor-pointer z-50 flex items-center justify-center shadow-lg"
                                            aria-label="Previous item"
                                        >
                                            <ChevronLeft size={24} />
                                        </button>
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleNext();
                                            }}
                                            className="absolute right-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-black/50 hover:bg-black/85 text-white/85 hover:text-white border border-white/20 transition-all opacity-0 group-hover/modal:opacity-100 cursor-pointer z-50 flex items-center justify-center shadow-lg"
                                            aria-label="Next item"
                                        >
                                            <ChevronRight size={24} />
                                        </button>
                                    </>
                                )}
                            </div>

                            {/* Project Info Bar */}
                            {selectedItem && (
                                <div className="px-6 py-4 bg-zinc-950 text-white border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
                                    <div className="flex items-center gap-3">
                                        <span className="inline-block bg-[#0C3249] text-[11px] font-bold uppercase tracking-widest px-2.5 py-1 rounded">
                                            {selectedItem.category}
                                        </span>
                                        {!selectedItem.isImage && selectedItem.title && (
                                            <h3 className="text-lg font-bold">{selectedItem.title}</h3>
                                        )}
                                        {!selectedItem.isImage && selectedItem.description && (
                                            <p className="text-zinc-400 text-sm hidden sm:block">
                                                {selectedItem.description}
                                            </p>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-4 text-xs font-mono text-zinc-400">
                                        {selectedItem.duration && <span>Duration: {selectedItem.duration}</span>}
                                        {selectedIndex !== -1 && (
                                            <span>{selectedIndex + 1} / {filteredItems.length}</span>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    </DialogContent>
                </Dialog>
            </div>

            {/* Bottom CTA */}
            <div className="mt-24 py-20 bg-[#0C3249]">
                <div className="container mx-auto px-4 text-center">
                    <h2 className="text-3xl md:text-5xl font-bold text-white mb-8">
                        Ready to Create Something Powerful?
                    </h2>
                    <Button
                        size="lg"
                        className="bg-white text-[#0C3249] hover:bg-zinc-100 rounded-full px-12 py-7 text-xl font-bold shadow-2xl transition-all hover:scale-105 active:scale-95 cursor-pointer"
                        onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })}
                    >
                        Request a Quote
                    </Button>
                </div>
            </div>
        </section>
    );
};

export default PortfolioSection;
