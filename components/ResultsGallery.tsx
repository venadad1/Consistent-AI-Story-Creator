import React, { useState } from 'react';
import { GeneratedImage } from '../types';
import { Download, Eye, X, RefreshCw, Loader2 } from 'lucide-react';

interface ResultsGalleryProps {
  images: GeneratedImage[];
  onRegenerate: (id: string) => void;
}

export const ResultsGallery: React.FC<ResultsGalleryProps> = ({ images, onRegenerate }) => {
  const [previewImage, setPreviewImage] = useState<GeneratedImage | null>(null);

  const downloadImage = (img: GeneratedImage) => {
    const link = document.createElement('a');
    link.href = img.imageUrl;
    
    // Format Date: DDMonYYYY
    const dateStr = img.timestamp.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    }).replace(/ /g, '');
    
    // Format Index: 001, 002...
    const indexStr = String(img.index).padStart(3, '0');
    
    link.download = `${indexStr}_${dateStr}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const downloadAll = async () => {
    // Sequential download with small delay to prevent browser blocking
    for (const img of images) {
      downloadImage(img);
      await new Promise(r => setTimeout(r, 200));
    }
  };

  if (images.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-gray-500 border-2 border-dashed border-gray-800 rounded-2xl p-8">
        <div className="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center mb-4">
          <Eye size={32} className="opacity-50" />
        </div>
        <p className="text-lg font-medium">No images generated yet</p>
        <p className="text-sm">Configure your characters and prompts to start.</p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          Gallery <span className="text-sm font-normal text-gray-400 bg-gray-800 px-2 py-0.5 rounded-full">{images.length}</span>
        </h2>
        <button 
          onClick={downloadAll}
          className="flex items-center gap-2 bg-gray-800 hover:bg-gray-700 text-white px-4 py-2 rounded-lg transition-colors border border-gray-700"
        >
          <Download size={18} />
          Download All
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 overflow-y-auto pb-20 pr-2">
        {images.map((img) => (
          <div key={img.id} className="group relative bg-gray-800 rounded-xl overflow-hidden shadow-lg border border-gray-700 hover:border-blue-500/50 transition-all">
            <div className="aspect-square bg-black/40 relative">
               {img.isLoading && (
                 <div className="absolute inset-0 z-20 bg-black/70 flex items-center justify-center flex-col gap-2">
                   <Loader2 className="animate-spin text-blue-500" size={32} />
                   <span className="text-xs text-gray-300 font-medium">Regenerating...</span>
                 </div>
               )}
               
               <img 
                 src={img.imageUrl} 
                 alt={`Generated ${img.index}`} 
                 className={`w-full h-full object-cover transition-opacity ${img.isLoading ? 'opacity-50' : 'opacity-100'}`}
               />
               
               {!img.isLoading && (
                 <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                   <button 
                     onClick={() => setPreviewImage(img)}
                     className="p-2 bg-white/10 hover:bg-white/20 rounded-full text-white backdrop-blur-sm transition-colors"
                     title="Preview"
                   >
                     <Eye size={20} />
                   </button>
                   <button 
                     onClick={() => onRegenerate(img.id)}
                     className="p-2 bg-white/10 hover:bg-white/20 rounded-full text-white backdrop-blur-sm transition-colors"
                     title="Regenerate this image"
                   >
                     <RefreshCw size={20} />
                   </button>
                   <button 
                     onClick={() => downloadImage(img)}
                     className="p-2 bg-white/10 hover:bg-white/20 rounded-full text-white backdrop-blur-sm transition-colors"
                     title="Download"
                   >
                     <Download size={20} />
                   </button>
                 </div>
               )}
            </div>
            <div className="p-3">
              <p className="text-xs text-gray-400 font-mono mb-1">
                 #{String(img.index).padStart(3, '0')}
              </p>
              <p className="text-sm text-gray-300 line-clamp-2 leading-snug" title={img.prompt}>
                {img.prompt}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Full Screen Preview Modal */}
      {previewImage && (
        <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4">
          <button 
            onClick={() => setPreviewImage(null)}
            className="absolute top-4 right-4 p-2 text-white/70 hover:text-white"
          >
            <X size={32} />
          </button>
          <div className="max-w-7xl max-h-[90vh] flex flex-col gap-4">
             <img 
               src={previewImage.imageUrl} 
               alt="Full preview" 
               className="max-w-full max-h-[80vh] object-contain rounded-lg shadow-2xl border border-gray-700"
             />
             <div className="bg-gray-800/80 backdrop-blur rounded-lg p-4 max-w-2xl mx-auto border border-white/10 text-center">
                <p className="text-white">{previewImage.prompt}</p>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};