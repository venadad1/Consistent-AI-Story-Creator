import React, { useState, useEffect } from 'react';
import { CharacterInput } from './components/CharacterInput';
import { ResultsGallery } from './components/ResultsGallery';
import { Character, GeneratedImage, GenerationStatus, AspectRatio } from './types';
import { generateImageWithGemini } from './services/gemini';
import { Wand2, Plus, Trash2, Settings2, Loader2, AlertCircle } from 'lucide-react';

const App = () => {
  // --- State ---
  const [characters, setCharacters] = useState<Character[]>([
    { id: '1', name: 'Character 1', image: null, mimeType: '', isSelected: true },
    { id: '2', name: 'Character 2', image: null, mimeType: '', isSelected: false },
    { id: '3', name: 'Character 3', image: null, mimeType: '', isSelected: false },
    { id: '4', name: 'Character 4', image: null, mimeType: '', isSelected: false },
  ]);

  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('16:9');
  const [customAspectRatio, setCustomAspectRatio] = useState<string>('21:9');
  
  const [prompts, setPrompts] = useState<string[]>([
    'Character 1 running in a futuristic park',
    'Character 1 and Character 2 having coffee'
  ]);

  const [images, setImages] = useState<GeneratedImage[]>([]);
  const [status, setStatus] = useState<GenerationStatus>({
    isGenerating: false,
    currentStep: 0,
    totalSteps: 0
  });

  // --- Handlers ---
  const updateCharacter = (updated: Character) => {
    setCharacters(prev => prev.map(c => c.id === updated.id ? updated : c));
  };

  const addPrompt = () => setPrompts([...prompts, '']);
  const removePrompt = (index: number) => setPrompts(prompts.filter((_, i) => i !== index));
  const updatePrompt = (index: number, val: string) => {
    const newPrompts = [...prompts];
    newPrompts[index] = val;
    setPrompts(newPrompts);
  };

  const handleGenerate = async () => {
    // 1. Validation
    const activePrompts = prompts.filter(p => p.trim() !== '');
    if (activePrompts.length === 0) {
      alert("Please add at least one prompt.");
      return;
    }

    // 2. Start Generation
    setStatus({ isGenerating: true, currentStep: 0, totalSteps: activePrompts.length });
    setImages([]); // Optional: clear previous, or append. Let's clear for "Batch" feel.

    try {
      const newImages: GeneratedImage[] = [];
      
      for (let i = 0; i < activePrompts.length; i++) {
        setStatus(prev => ({ ...prev, currentStep: i + 1 }));
        
        const prompt = activePrompts[i];
        
        try {
          const base64Image = await generateImageWithGemini(
            prompt, 
            characters, 
            aspectRatio, 
            customAspectRatio
          );

          newImages.push({
            id: crypto.randomUUID(),
            prompt: prompt,
            imageUrl: base64Image,
            timestamp: new Date(),
            index: i + 1,
            isLoading: false
          });

          // Update images progressively so user sees progress
          setImages([...newImages]);

        } catch (error) {
          console.error(`Failed to generate prompt ${i + 1}:`, error);
          // Could add an error placeholder image here if desired
        }
      }
    } catch (globalError) {
       console.error("Global generation error", globalError);
       setStatus(prev => ({ ...prev, error: "Generation stopped due to an error." }));
    } finally {
      setStatus({ isGenerating: false, currentStep: 0, totalSteps: 0 });
    }
  };

  const handleRegenerate = async (id: string) => {
    const targetImg = images.find(img => img.id === id);
    if (!targetImg) return;

    // Set loading for this specific image
    setImages(prev => prev.map(img => 
      img.id === id ? { ...img, isLoading: true } : img
    ));

    try {
      const newBase64 = await generateImageWithGemini(
        targetImg.prompt,
        characters, // Uses currently selected characters configuration
        aspectRatio,
        customAspectRatio
      );

      setImages(prev => prev.map(img => 
        img.id === id ? { 
          ...img, 
          imageUrl: newBase64, 
          timestamp: new Date(),
          isLoading: false 
        } : img
      ));

    } catch (error) {
      console.error("Regeneration failed:", error);
      alert("Failed to regenerate image. Check console for details.");
      setImages(prev => prev.map(img => 
        img.id === id ? { ...img, isLoading: false } : img
      ));
    }
  };

  return (
    <div className="flex h-screen bg-gray-900 text-gray-100">
      {/* --- Left Column: Control Panel --- */}
      <aside className="w-[450px] flex flex-col border-r border-gray-800 bg-gray-900/50 overflow-hidden flex-shrink-0">
        
        {/* Header */}
        <div className="p-6 border-b border-gray-800 bg-gray-900 z-10">
          <h1 className="text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent flex items-center gap-2">
            <Wand2 className="text-blue-400" />
            Story Creator
          </h1>
          <p className="text-xs text-gray-500 mt-1">Consistent Character Generation v1.0</p>
        </div>

        {/* Scrollable Controls */}
        <div className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar">
          
          {/* Section 1: Characters */}
          <section>
            <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2">
              <Settings2 size={14} /> Character References
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {characters.map(char => (
                <CharacterInput 
                  key={char.id} 
                  character={char} 
                  onChange={updateCharacter} 
                />
              ))}
            </div>
            <p className="text-xs text-gray-500 mt-2">
              Tip: Tick the checkbox to include the character in the generation.
            </p>
          </section>

          {/* Section 2: Settings */}
          <section>
            <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">
              Image Settings
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-xs text-gray-500 mb-1.5">Aspect Ratio</label>
                <div className="flex gap-2">
                   <select 
                    value={aspectRatio}
                    onChange={(e) => setAspectRatio(e.target.value as AspectRatio)}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm focus:border-blue-500 outline-none"
                  >
                    <option value="16:9">16:9 (Cinematic)</option>
                    <option value="9:16">9:16 (Portrait)</option>
                    <option value="1:1">1:1 (Square)</option>
                    <option value="4:3">4:3 (Classic)</option>
                    <option value="Custom">Custom</option>
                  </select>
                </div>
                {aspectRatio === 'Custom' && (
                  <div className="mt-2">
                    <input 
                      type="text" 
                      value={customAspectRatio}
                      onChange={(e) => setCustomAspectRatio(e.target.value)}
                      placeholder="e.g. 21:9"
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm focus:border-blue-500 outline-none"
                    />
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Section 3: Prompts */}
          <section>
             <div className="flex justify-between items-end mb-4">
               <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">
                 Story Board Prompts
               </h3>
               <button 
                onClick={addPrompt}
                className="text-xs flex items-center gap-1 text-blue-400 hover:text-blue-300 transition-colors"
               >
                 <Plus size={14} /> Add Scene
               </button>
             </div>
             
             <div className="space-y-3">
               {prompts.map((prompt, idx) => (
                 <div key={idx} className="flex gap-2 items-start group">
                   <div className="flex-none pt-2.5">
                     <span className="text-xs font-mono text-gray-600 w-6 block text-right">{idx + 1}.</span>
                   </div>
                   <textarea
                     value={prompt}
                     onChange={(e) => updatePrompt(idx, e.target.value)}
                     placeholder={`Describe scene ${idx + 1}...`}
                     className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm focus:border-blue-500 outline-none resize-none h-20 leading-relaxed"
                   />
                   <button 
                     onClick={() => removePrompt(idx)}
                     className="mt-2 p-1.5 text-gray-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
                   >
                     <Trash2 size={14} />
                   </button>
                 </div>
               ))}
             </div>
          </section>

        </div>

        {/* Footer: Generate Button */}
        <div className="p-6 border-t border-gray-800 bg-gray-900 z-10">
          <button
            onClick={handleGenerate}
            disabled={status.isGenerating}
            className={`
              w-full py-4 rounded-xl font-bold text-lg shadow-lg flex items-center justify-center gap-2 transition-all
              ${status.isGenerating 
                ? 'bg-gray-800 text-gray-400 cursor-not-allowed' 
                : 'bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-500 hover:to-orange-500 text-white shadow-red-900/20'}
            `}
          >
            {status.isGenerating ? (
              <>
                <Loader2 className="animate-spin" />
                Generating {status.currentStep} / {status.totalSteps}
              </>
            ) : (
              'Generate All Images'
            )}
          </button>
        </div>
      </aside>

      {/* --- Right Column: Results --- */}
      <main className="flex-1 bg-black/20 p-8 h-full overflow-hidden relative">
         <div className="absolute top-0 right-0 p-4 opacity-50 pointer-events-none">
           <div className="bg-blue-500/10 border border-blue-500/20 rounded-full px-4 py-1 text-xs text-blue-300">
              Model: Gemini 2.5 Flash
           </div>
         </div>
         
         <ResultsGallery images={images} onRegenerate={handleRegenerate} />
      </main>
    </div>
  );
};

export default App;