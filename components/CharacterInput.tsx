import React, { useRef } from 'react';
import { Character } from '../types';
import { Upload, X, Check, Image as ImageIcon } from 'lucide-react';

interface CharacterInputProps {
  character: Character;
  onChange: (updated: Character) => void;
}

export const CharacterInput: React.FC<CharacterInputProps> = ({ character, onChange }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onChange({
          ...character,
          image: reader.result as string,
          mimeType: file.type,
          isSelected: true // Auto-select on upload
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const clearImage = () => {
    onChange({
      ...character,
      image: null,
      isSelected: false
    });
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className={`
      relative p-3 rounded-xl border transition-all duration-200
      ${character.isSelected && character.image 
        ? 'border-blue-500 bg-gray-800' 
        : 'border-gray-700 bg-gray-800/50 hover:border-gray-600'}
    `}>
      <div className="flex items-center gap-3 mb-2">
        <input 
          type="checkbox" 
          checked={character.isSelected}
          disabled={!character.image}
          onChange={(e) => onChange({ ...character, isSelected: e.target.checked })}
          className="w-4 h-4 rounded border-gray-600 bg-gray-700 text-blue-500 focus:ring-blue-500 disabled:opacity-50"
        />
        <input
          type="text"
          value={character.name}
          onChange={(e) => onChange({ ...character, name: e.target.value })}
          className="bg-transparent border-b border-gray-600 focus:border-blue-500 outline-none text-sm font-medium w-full px-1 py-0.5"
          placeholder="Character Name"
        />
      </div>

      <div 
        className="relative group w-full aspect-square bg-gray-900 rounded-lg border-2 border-dashed border-gray-700 hover:border-gray-500 transition-colors flex flex-col items-center justify-center cursor-pointer overflow-hidden"
        onClick={() => !character.image && fileInputRef.current?.click()}
      >
        {character.image ? (
          <>
            <img 
              src={character.image} 
              alt={character.name} 
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
               <button 
                onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}
                className="p-2 bg-blue-600 rounded-full hover:bg-blue-500 text-white"
                title="Replace Image"
              >
                <Upload size={16} />
              </button>
              <button 
                onClick={(e) => { e.stopPropagation(); clearImage(); }}
                className="p-2 bg-red-600 rounded-full hover:bg-red-500 text-white"
                title="Remove Image"
              >
                <X size={16} />
              </button>
            </div>
          </>
        ) : (
          <div className="text-gray-500 flex flex-col items-center gap-2 p-2 text-center">
            <ImageIcon size={24} />
            <span className="text-xs">Upload Ref</span>
          </div>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />
    </div>
  );
};
