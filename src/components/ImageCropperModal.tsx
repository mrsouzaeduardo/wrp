import React, { useState, useEffect, useRef } from "react";
import { Crop, ZoomIn, ZoomOut, Maximize, Check, X, ShieldAlert, Sparkles, Image as ImageIcon } from "lucide-react";
import { motion } from "motion/react";

interface ImageCropperModalProps {
  isOpen: boolean;
  file: File;
  defaultAspectRatio?: "4:3" | "16:9" | "free";
  onClose: () => void;
  onConfirm: (croppedFile: File) => void;
}

export default function ImageCropperModal({
  isOpen,
  file,
  defaultAspectRatio = "4:3",
  onClose,
  onConfirm
}: ImageCropperModalProps) {
  const [aspectRatio, setAspectRatio] = useState<"4:3" | "16:9" | "free">(defaultAspectRatio);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [imageSrc, setImageSrc] = useState<string>("");
  const [originalSize, setOriginalSize] = useState<string>("");
  const [estimatedSize, setEstimatedSize] = useState<string>("");
  const [loading, setLoading] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  // Load the selected file as a DataURL preview
  useEffect(() => {
    if (!file) return;

    // Reset settings
    setZoom(1);
    setOffset({ x: 0, y: 0 });

    const sizeInMB = (file.size / 1024 / 1024).toFixed(2);
    setOriginalSize(`${sizeInMB} MB`);
    
    // Estimate compressed size based on typical compression of 80% JPEG
    const est = Math.max(0.08, file.size * 0.08 / 1024 / 1024).toFixed(2);
    setEstimatedSize(`${est} MB`);

    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        setImageSrc(e.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  }, [file]);

  if (!isOpen || !file) return null;

  // Drag handlers for cropping position adjustment
  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
    setDragStart({ x: e.clientX - offset.x, y: e.clientY - offset.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    const newX = e.clientX - dragStart.x;
    const newY = e.clientY - dragStart.y;
    
    // Boundary checks can be dynamically calculated, but simple clamping or free drag is enough
    setOffset({ x: newX, y: newY });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Touch handlers for mobile devices
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      setIsDragging(true);
      const touch = e.touches[0];
      setDragStart({ x: touch.clientX - offset.x, y: touch.clientY - offset.y });
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging || e.touches.length !== 1) return;
    const touch = e.touches[0];
    const newX = touch.clientX - dragStart.x;
    const newY = touch.clientY - dragStart.y;
    setOffset({ x: newX, y: newY });
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
  };

  // Reset offset and zoom
  const handleReset = () => {
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  };

  // Build aspect ratio dimensions for the viewport container
  const getViewportStyle = () => {
    if (aspectRatio === "4:3") {
      return "aspect-[4/3] max-h-[300px] w-full max-w-[400px]";
    } else if (aspectRatio === "16:9") {
      return "aspect-video max-h-[300px] w-full max-w-[533px]";
    } else {
      return "aspect-[4/3] max-h-[300px] w-full max-w-[400px] border-amber-500/50";
    }
  };

  // The actual cropping computation using canvas drawing
  const handleConfirmCrop = async () => {
    setLoading(true);
    try {
      const img = new Image();
      img.src = imageSrc;
      
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          onConfirm(file); // Fallback to original
          setLoading(false);
          return;
        }

        // Define output canvas resolution (maximum size to guarantee lightweight payloads)
        let targetWidth = 1200;
        let targetHeight = 900; // default for 4:3

        if (aspectRatio === "16:9") {
          targetWidth = 1200;
          targetHeight = 675;
        } else if (aspectRatio === "free") {
          // Keep original aspect ratio but compress and downscale if too wide
          const sourceRatio = img.width / img.height;
          if (img.width > 1200) {
            targetWidth = 1200;
            targetHeight = Math.round(1200 / sourceRatio);
          } else {
            targetWidth = img.width;
            targetHeight = img.height;
          }
        }

        canvas.width = targetWidth;
        canvas.height = targetHeight;

        // Render cropped canvas based on zoom and offset
        // We know the viewport size in the DOM and the image size in the DOM.
        // Let's calculate the transformation ratios accurately.
        const viewport = containerRef.current;
        const domImage = imageRef.current;

        if (viewport && domImage && aspectRatio !== "free") {
          const vRect = viewport.getBoundingClientRect();
          const iRect = domImage.getBoundingClientRect();

          // Scale factor between the original high-res image and the displayed DOM image (at zoom=1)
          // We need to calculate what offset and size to crop from the actual high-res image.
          // Ratio of real high-res coordinates vs displayed image coordinates:
          const rWidth = img.width;
          const rHeight = img.height;

          // Compute crop coordinates
          // Coordinate system centered on original img
          const scaleToReal = rWidth / iRect.width; // scaling factor from displayed width to original width
          
          // Center of viewport in displayed coordinates
          const vcX = vRect.width / 2;
          const vcY = vRect.height / 2;

          // How far is the top-left of the viewport from the top-left of the image?
          // offset.x is the displacement of image.
          // Disp of viewport center relative to image center:
          // X_view_start = (i_center_x - offset.x) - v_width/2
          
          const cropX_disp = (iRect.width / 2 - offset.x) - vRect.width / 2;
          const cropY_disp = (iRect.height / 2 - offset.y) - vRect.height / 2;

          // Map to original high-res coordinates
          let sourceX = cropX_disp * scaleToReal;
          let sourceY = cropY_disp * scaleToReal;
          let sourceW = vRect.width * scaleToReal;
          let sourceH = vRect.height * scaleToReal;

          // Safeguards: check bounding
          if (sourceX < 0) {
            sourceW += sourceX;
            sourceX = 0;
          }
          if (sourceY < 0) {
            sourceH += sourceY;
            sourceY = 0;
          }
          if (sourceX + sourceW > rWidth) {
            sourceW = rWidth - sourceX;
          }
          if (sourceY + sourceH > rHeight) {
            sourceH = rHeight - sourceY;
          }

          // Draw the selected crop slice
          ctx.drawImage(
            img,
            sourceX,
            sourceY,
            Math.max(10, sourceW),
            Math.max(10, sourceH),
            0,
            0,
            targetWidth,
            targetHeight
          );
        } else {
          // Free or no-crop: Just draw full image downscaled
          ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
        }

        // Export as JPEG with 80% quality (best compression to visually lossless balance)
        canvas.toBlob(
          (blob) => {
            if (blob) {
              const compressedFile = new File([blob], file.name.replace(/\.[^/.]+$/, "") + ".jpg", {
                type: "image/jpeg",
                lastModified: Date.now()
              });
              
              console.log(
                `Ajuste de Imagem Concluído! De ${originalSize} para ${(compressedFile.size / 1024 / 1024).toFixed(2)} MB.`
              );
              onConfirm(compressedFile);
            } else {
              onConfirm(file);
            }
            setLoading(false);
          },
          "image/jpeg",
          0.82
        );
      };

      img.onerror = () => {
        onConfirm(file);
        setLoading(false);
      };
    } catch (e) {
      console.error("Erro na compressão e corte:", e);
      onConfirm(file);
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-sm z-[2000] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="bg-white text-slate-800 rounded-none shadow-2xl max-w-lg w-full flex flex-col overflow-hidden text-left border border-slate-300"
      >
        {/* Modal Header */}
        <div className="bg-slate-950 px-5 py-4 text-white flex justify-between items-center border-b border-amber-500/20">
          <div>
            <span className="text-[9px] font-mono uppercase tracking-[0.25em] text-amber-500 font-bold block mb-0.5">
              Otimização de Mídia
            </span>
            <h3 className="text-sm font-serif tracking-wide uppercase font-bold flex items-center gap-1.5">
              <Crop size={14} className="text-amber-500" />
              Compressão e Corte de Imagem
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 ml-auto cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        {/* Info Banner */}
        <div className="bg-amber-50 px-5 py-2.5 flex items-center gap-2 border-b border-amber-100">
          <Sparkles className="text-amber-600 flex-shrink-0" size={14} />
          <p className="text-[10px] text-amber-900 font-medium leading-tight">
            Fotos de celulares modernos ({originalSize}) são compactadas automaticamente para aumentar em até <span className="font-bold">10x a velocidade de carregamento</span> do site dos clientes.
          </p>
        </div>

        {/* Workspace Body */}
        <div className="p-5 flex flex-col items-center">
          
          {/* Main Visual Crop Frame */}
          <div className="w-full flex justify-center mb-5 bg-slate-100 overflow-hidden relative border border-slate-200">
            
            {/* Aspect box container container */}
            <div
              ref={containerRef}
              className={`relative overflow-hidden flex items-center justify-center shadow-inner border border-amber-500 bg-[#E2E8F0] select-none ${getViewportStyle()}`}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
              style={{ cursor: isDragging ? "grabbing" : "grab" }}
            >
              {/* Actual Image behind cover */}
              {imageSrc && (
                <img
                  ref={imageRef}
                  src={imageSrc}
                  alt="Pré-visualização para o corte"
                  draggable={false}
                  className="max-w-none origin-center pointer-events-none transition-transform duration-75"
                  style={{
                    transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoom})`,
                    maxHeight: "100%",
                    maxWidth: "100%",
                    objectFit: "contain"
                  }}
                />
              )}

              {/* Composition Guidelines: Rule of Thirds Grid Overlay (only visible in cropped mode) */}
              {aspectRatio !== "free" && (
                <div className="absolute inset-0 pointer-events-none grid grid-cols-3 grid-rows-3 opacity-30">
                  <div className="border-r border-b border-dashed border-white"></div>
                  <div className="border-r border-b border-dashed border-white"></div>
                  <div className="border-b border-dashed border-white"></div>
                  <div className="border-r border-b border-dashed border-white"></div>
                  <div className="border-r border-b border-dashed border-white"></div>
                  <div className="border-b border-dashed border-white"></div>
                  <div className="border-r border-dashed border-white"></div>
                  <div className="border-r border-dashed border-white"></div>
                  <div></div>
                </div>
              )}

              {/* Badge indicating crop box bounds limit */}
              {aspectRatio !== "free" && (
                <span className="absolute bottom-2 right-2 bg-slate-900/80 backdrop-blur-xs text-[8px] text-amber-400 font-mono font-bold tracking-wider px-2 py-0.5 uppercase z-10 border border-slate-800">
                  Zona de Corte {aspectRatio}
                </span>
              )}
            </div>
          </div>

          {/* Interactive controls */}
          <div className="w-full space-y-4">
            
            {/* Zoom Slider */}
            {aspectRatio !== "free" && (
              <div className="space-y-1.5 bg-slate-50 p-3 border border-slate-200">
                <div className="flex justify-between items-center text-[10px] font-mono text-slate-500 font-bold uppercase tracking-wider">
                  <span className="flex items-center gap-1"><ZoomOut size={12} /> Reduzir</span>
                  <span className="text-slate-900 font-black font-sans text-xs">Arraste para Enquadrar ({(zoom * 100).toFixed(0)}%)</span>
                  <span className="flex items-center gap-1">Ampliar <ZoomIn size={12} /></span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="4"
                  step="0.05"
                  value={zoom}
                  onChange={(e) => setZoom(parseFloat(e.target.value))}
                  className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-slate-900"
                />
                <p className="text-[9px] text-slate-400 text-center font-normal">
                  Dica: Você também pode clicar e arrastar a foto acima para centralizar o enquadramento perfeito!
                </p>
              </div>
            )}

            {/* Formatting & Options */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider font-mono block mb-1">
                  Proporção do Enquadramento
                </label>
                <div className="flex bg-slate-100 p-0.5 border border-slate-200">
                  <button
                    type="button"
                    onClick={() => { setAspectRatio("4:3"); handleReset(); }}
                    className={`flex-1 text-[10px] font-bold uppercase tracking-wider py-1.5 text-center cursor-pointer ${
                      aspectRatio === "4:3" ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    4:3
                  </button>
                  <button
                    type="button"
                    onClick={() => { setAspectRatio("16:9"); handleReset(); }}
                    className={`flex-1 text-[10px] font-bold uppercase tracking-wider py-1.5 text-center cursor-pointer ${
                      aspectRatio === "16:9" ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    16:9
                  </button>
                  <button
                    type="button"
                    onClick={() => { setAspectRatio("free"); handleReset(); }}
                    className={`flex-1 text-[10px] font-bold uppercase tracking-wider py-1.5 text-center cursor-pointer ${
                      aspectRatio === "free" ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    Livre
                  </button>
                </div>
              </div>

              <div>
                <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider font-mono block mb-1">
                  Status de Compressão
                </label>
                <div className="bg-emerald-50 border border-emerald-200 p-1.5 flex flex-col justify-center h-[34px]">
                  <div className="flex justify-between text-[10px] text-emerald-800 font-bold font-sans">
                    <span>Final estimado:</span>
                    <span className="font-mono text-emerald-900 font-extrabold">{estimatedSize}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Actions Footer */}
        <div className="bg-slate-50 px-5 py-4 border-t border-slate-200 flex justify-end gap-3.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4.5 py-2.5 text-[10px] uppercase tracking-wider text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 font-bold font-sans cursor-pointer flex items-center gap-1"
          >
            <X size={12} /> Cancelar
          </button>
          
          <button
            type="button"
            onClick={handleConfirmCrop}
            disabled={loading}
            className="px-5 py-2.5 text-[10px] uppercase tracking-wider text-white bg-slate-900 hover:bg-slate-800 hover:border-slate-800 border border-slate-900 font-bold font-sans cursor-pointer disabled:bg-slate-300 disabled:border-slate-300 disabled:text-slate-500 flex items-center gap-1.5"
          >
            {loading ? (
              <>Otimizando Imagem...</>
            ) : (
              <>
                <Check size={12} className="text-amber-500" /> Confirmar & Otimizar
              </>
            )}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
