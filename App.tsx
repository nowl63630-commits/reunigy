import React, { useState } from 'react';
import { UploadedImage, GenerationStatus } from './types';
import { generateReunionImage } from './services/geminiService';
import { ImageUploader } from './components/ImageUploader';
import { Heart, Sparkles, AlertCircle, Download, RefreshCw, Loader2 } from 'lucide-react';

const App: React.FC = () => {
  const [childPhoto, setChildPhoto] = useState<UploadedImage | null>(null);
  const [adultPhoto, setAdultPhoto] = useState<UploadedImage | null>(null);
  const [status, setStatus] = useState<GenerationStatus>('idle');
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!childPhoto || !adultPhoto) return;

    setStatus('generating');
    setError(null);
    setGeneratedImage(null);

    try {
      const resultImageUrl = await generateReunionImage(childPhoto, adultPhoto);
      setGeneratedImage(resultImageUrl);
      setStatus('success');
    } catch (err) {
      console.error(err);
      setError("We couldn't generate the reunion photo. Please ensure both photos are clear and try again.");
      setStatus('error');
    }
  };

  const handleReset = () => {
    setStatus('idle');
    setChildPhoto(null);
    setAdultPhoto(null);
    setGeneratedImage(null);
    setError(null);
  };

  const isReady = childPhoto !== null && adultPhoto !== null;

  return (
    <div className="min-h-screen bg-brand-50 selection:bg-brand-200">
      <header className="bg-white border-b border-brand-100 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 text-brand-900">
            <div className="w-8 h-8 bg-brand-500 rounded-lg flex items-center justify-center text-white">
              <Heart size={18} fill="currentColor" />
            </div>
            <h1 className="font-bold text-xl tracking-tight">Reunify</h1>
          </div>
          <p className="text-sm text-brand-500 hidden sm:block">Built with Gemini Nano Banana</p>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8 sm:py-12">
        <div className="text-center mb-12 space-y-4">
          <h2 className="text-3xl sm:text-4xl font-bold text-brand-900">
            Embrace Your Inner Child
          </h2>
          <p className="text-lg text-brand-600 max-w-2xl mx-auto">
            Upload a photo from your childhood and one from today. Our AI will create a heartwarming moment where your past and present selves meet.
          </p>
        </div>

        {/* Upload Section */}
        <div className="grid md:grid-cols-2 gap-8 mb-10">
          <div className="space-y-4">
            <ImageUploader
              label="Childhood Photo"
              subLabel="Upload a photo of you as a child"
              image={childPhoto}
              onImageChange={setChildPhoto}
              disabled={status === 'generating'}
            />
          </div>
          <div className="space-y-4">
            <ImageUploader
              label="Current Photo"
              subLabel="Upload a recent photo of yourself"
              image={adultPhoto}
              onImageChange={setAdultPhoto}
              disabled={status === 'generating'}
            />
          </div>
        </div>

        {/* Action Area */}
        <div className="flex flex-col items-center justify-center mb-16">
          {status === 'idle' && (
            <button
              onClick={handleGenerate}
              disabled={!isReady}
              className={`
                group relative px-8 py-4 rounded-full font-semibold text-lg shadow-lg hover:shadow-xl transition-all duration-300 flex items-center gap-2
                ${isReady 
                  ? 'bg-brand-900 text-white hover:-translate-y-1' 
                  : 'bg-brand-200 text-brand-400 cursor-not-allowed'
                }
              `}
            >
              <Sparkles size={20} className={isReady ? "group-hover:text-yellow-300 transition-colors" : ""} />
              Generate Reunion
            </button>
          )}

          {status === 'generating' && (
            <div className="flex flex-col items-center gap-4 p-8 bg-white rounded-2xl shadow-sm border border-brand-100 max-w-md w-full">
              <Loader2 className="animate-spin text-brand-500" size={40} />
              <div className="text-center">
                <p className="font-medium text-brand-900 text-lg">Creating Magic...</p>
                <p className="text-brand-500 text-sm mt-1">Bringing your memories together. This might take a moment.</p>
              </div>
            </div>
          )}

          {status === 'error' && (
            <div className="flex flex-col items-center gap-4">
              <div className="flex items-center gap-2 text-red-600 bg-red-50 px-4 py-3 rounded-lg border border-red-100">
                <AlertCircle size={20} />
                <p>{error}</p>
              </div>
              <button 
                onClick={() => setStatus('idle')}
                className="text-brand-600 hover:text-brand-900 font-medium text-sm underline underline-offset-4"
              >
                Try Again
              </button>
            </div>
          )}
        </div>

        {/* Results Section */}
        {status === 'success' && generatedImage && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-xl border border-brand-100 animate-in fade-in slide-in-from-bottom-8 duration-700">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold text-brand-900">Your Reunion</h3>
              <div className="flex gap-2">
                <button
                  onClick={handleReset}
                  className="p-2 text-brand-500 hover:text-brand-900 hover:bg-brand-50 rounded-full transition-colors"
                  title="Start Over"
                >
                  <RefreshCw size={20} />
                </button>
                <a
                  href={generatedImage}
                  download="reunify-memory.png"
                  className="flex items-center gap-2 bg-brand-900 text-white px-4 py-2 rounded-full hover:bg-brand-700 transition-colors text-sm font-medium"
                >
                  <Download size={16} />
                  Download
                </a>
              </div>
            </div>
            
            <div className="aspect-square w-full max-w-2xl mx-auto bg-brand-50 rounded-xl overflow-hidden shadow-inner flex items-center justify-center">
               <img 
                 src={generatedImage} 
                 alt="Reunion generated by AI" 
                 className="w-full h-full object-contain"
               />
            </div>

            <p className="text-center text-brand-400 text-sm mt-6 italic">
              "To connect with the child you were, is to heal the adult you've become."
            </p>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;