import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { getSiteConfig } from "../utils/config";

export default function WhatsAppButton() {
  const [config, setConfig] = useState(getSiteConfig());

  useEffect(() => {
    const handleUpdate = () => {
      setConfig(getSiteConfig());
    };
    window.addEventListener("wrp_config_updated", handleUpdate);
    return () => window.removeEventListener("wrp_config_updated", handleUpdate);
  }, []);

  const cleanedPhone = config.phone.replace(/\D/g, "");
  const whatsappUrl = `https://wa.me/${cleanedPhone}?text=${encodeURIComponent(config.whatsappMessage)}`;

  return (
    <motion.a
      id="floating-whatsapp-btn"
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Fale conosco no WhatsApp"
      className="fixed bottom-6 right-6 z-50 flex items-center justify-center bg-[#25D366] hover:bg-[#20ba5a] text-white p-4 shadow-xl transition-colors duration-300 group rounded-full border border-[#25D366]/20"
      initial={{ opacity: 0, scale: 0.8, y: 50 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.95 }}
      transition={{ type: "spring", stiffness: 260, damping: 20 }}
    >
      {/* Decorative pulse border for visibility */}
      <span className="absolute inset-0 -m-1 rounded-full border border-[#25D366]/40 animate-ping group-hover:animate-none pointer-events-none" />

      {/* High-fidelity custom WhatsApp SVG */}
      <svg
        className="w-6 h-6 fill-current"
        viewBox="0 0 24 24"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M12.031 0C5.391 0 .002 5.391.002 12.029c0 2.125.556 4.197 1.614 6.023L0 24l6.136-1.613c1.785 1.017 3.81 1.553 5.885 1.554h.005c6.641 0 12.02-5.39 12.02-12.029C24.046 5.392 18.656 0 12.031 0zm0 22.06c-1.8 0-3.56-.48-5.11-1.39l-.36-.21-3.65.96.97-3.56-.23-.37C2.71 16.03 2 14.07 2 12.03c0-5.53 4.5-10.03 10.03-10.03 2.68 0 5.2 1.04 7.09 2.94a9.94 9.94 0 0 1 2.94 7.09c0 5.51-4.5 10.03-10.03 10.03zm5.5-7.53c-.3-.15-1.78-.88-2.05-.98-.27-.1-.47-.15-.67.15-.2.3-.77.98-.95 1.18-.18.2-.36.23-.66.08a8.38 8.38 0 0 1-2.47-1.52A9.26 9.26 0 0 1 9.2 11.6c-.18-.3-.02-.47.13-.62.14-.13.3-.35.45-.53.15-.17.2-.3.3-.5.1-.2.05-.38-.02-.53-.08-.15-.67-1.62-.92-2.22-.24-.59-.5-.51-.67-.52H7.9a1.01 1.01 0 0 0-.74.34c-.26.27-1 1-1 2.45s1.05 2.85 1.2 3.05c.15.2 2.07 3.16 5.01 4.43.7.3 1.25.48 1.68.62.71.22 1.35.19 1.86.11.57-.08 1.78-.73 2.03-1.43c.25-.7.25-1.3.18-1.42-.08-.13-.3-.2-.6-.35z" />
      </svg>
    </motion.a>
  );
}
