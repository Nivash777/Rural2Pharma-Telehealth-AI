import { useEffect, useRef, useState } from 'react';
import { Upload, X, Image as ImageIcon, CheckCircle2, AlertCircle } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { patientNavItems } from '../../utils/patientNavItems';
import Badge from '../../components/common/Badge';
import api from '../../api/client';

export default function ImageUpload() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [description, setDescription] = useState('');
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [images, setImages] = useState([]);
  const [analysisMode, setAnalysisMode] = useState('skin');
  const [skinResult, setSkinResult] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    api
      .get('/images')
      .then((res) => setImages(res.data.images || []))
      .catch(() => {});
  }, []);

  const validateAndSelectFile = (selected) => {
    setError('');
    setSuccess('');
    if (!selected) return;

    const validTypes = ['image/jpeg', 'image/jpg', 'image/png'];
    if (!validTypes.includes(selected.type)) {
      setError('Only JPG, JPEG, and PNG images are allowed.');
      return;
    }

    if (selected.size > 10 * 1024 * 1024) {
      setError('File size must be 10 MB or less.');
      return;
    }

    setFile(selected);
    setPreview(URL.createObjectURL(selected));
  };

  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSelectFile(e.dataTransfer.files[0]);
    }
  };

  const handleRemove = () => {
    setFile(null);
    setPreview('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      setError('Please select an image to upload.');
      return;
    }

    setUploading(true);
    setProgress(0);
    setError('');
    setSuccess('');
    setSkinResult(null);

    const formData = new FormData();
    formData.append('image', file);
    formData.append('description', description);

    const endpoint = analysisMode === 'skin' ? '/images/predict/skin' : '/images';

    try {
      const { data } = await api.post(endpoint, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (evt) => {
          if (evt.total) {
            setProgress(Math.round((evt.loaded * 100) / evt.total));
          }
        },
      });
      setImages((prev) => [data.image, ...prev]);
      if (analysisMode === 'skin') {
        setSkinResult({
          predictions: data.predictions || [],
          warning: data.warning,
          explanation: data.explanation,
          imageUrl: preview,
        });
        setSuccess('Skin image analyzed. Review the experimental results and safety warning below.');
      } else {
        setSuccess('Medical image uploaded securely. Status: Awaiting ML Integration.');
      }
      setDescription('');
      handleRemove();
    } catch (err) {
      setError(err.response?.data?.message || 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <DashboardLayout navItems={patientNavItems} title="Upload Medical Image">
      <div className="grid lg:grid-cols-2 gap-6">
        <form
          onSubmit={handleUpload}
          className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5"
        >
          <div>
            <h2 className="font-bold text-lg text-navy-900">Upload Clinical / Skin Image</h2>
            <p className="text-xs text-slate-500 mt-1">
              Accepted formats: JPG, JPEG, PNG (Max 10 MB). Images are stored securely for doctor
              review and skin disease screening.
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Analysis Type
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setAnalysisMode('skin')}
                className={`px-3 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                  analysisMode === 'skin'
                    ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                    : 'bg-white border-slate-300 text-slate-600 hover:bg-slate-50'
                }`}
              >
                Skin Disease Detection
              </button>
              <button
                type="button"
                onClick={() => setAnalysisMode('general')}
                className={`px-3 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                  analysisMode === 'general'
                    ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                    : 'bg-white border-slate-300 text-slate-600 hover:bg-slate-50'
                }`}
              >
                General Medical Image
              </button>
            </div>
          </div>

          {!preview ? (
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-slate-300 hover:border-emerald-500 rounded-2xl p-8 text-center cursor-pointer transition-colors bg-slate-50"
            >
              <Upload className="w-10 h-10 text-emerald-600 mx-auto mb-3" />
              <p className="text-sm font-semibold text-navy-900">
                Drag and drop an image here, or click to browse
              </p>
              <p className="text-xs text-slate-500 mt-1">JPG, JPEG, PNG up to 10 MB</p>
              <input
                ref={fileInputRef}
                type="file"
                accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                onChange={(e) => validateAndSelectFile(e.target.files?.[0])}
                className="hidden"
              />
            </div>
          ) : (
            <div className="relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-100">
              <img src={preview} alt="Selected preview" className="w-full max-h-64 object-contain" />
              <button
                type="button"
                onClick={handleRemove}
                className="absolute top-3 right-3 p-1.5 rounded-full bg-navy-900/80 text-white hover:bg-rose-600 cursor-pointer"
                aria-label="Remove image"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Image Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the affected area, duration, or any discomfort..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {uploading && (
            <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
              <div
                className="bg-emerald-600 h-2.5 transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          )}

          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {error}
            </div>
          )}

          {success && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              {success}
            </div>
          )}

          <button
            type="submit"
            disabled={uploading || !file}
            className="w-full py-3 rounded-xl bg-emerald-600 text-white font-semibold text-sm hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
          >
            {uploading
              ? analysisMode === 'skin'
                ? 'Analyzing Skin Image...'
                : `Uploading (${progress}%)...`
              : analysisMode === 'skin'
              ? 'Analyze Skin Image'
              : 'Upload Image'}
          </button>
        </form>

        {/* Results & Uploaded Images History */}
        <div className="space-y-6">
          {skinResult && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-navy-900">Skin Disease Detection Results</h3>
                <Badge variant="info">Experimental Prototype</Badge>
              </div>

              {skinResult.imageUrl && (
                <img
                  src={skinResult.imageUrl}
                  alt="Analyzed skin upload"
                  className="w-full h-44 object-contain rounded-xl bg-slate-50 border border-slate-200"
                />
              )}

              <div className="space-y-2">
                <p className="text-xs font-semibold text-slate-600 uppercase tracking-wide">
                  Top 3 Predicted Categories (Raw Model Scores)
                </p>
                {skinResult.predictions.map((pred, idx) => (
                  <div
                    key={pred.category}
                    className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100"
                  >
                    <span className="text-sm font-semibold text-navy-900">
                      {idx + 1}. {pred.category}
                    </span>
                    <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg">
                      {pred.confidence_percent}%
                    </span>
                  </div>
                ))}
              </div>

              {skinResult.explanation && (
                <div className="p-3.5 rounded-xl bg-sky-50 border border-sky-200 text-xs text-sky-900 space-y-1">
                  <p className="font-semibold">AI Explanation (Informational Only)</p>
                  <p className="leading-relaxed">{skinResult.explanation}</p>
                </div>
              )}

              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
                <div>
                  <p className="font-semibold">Medical Safety Warning</p>
                  <p className="mt-0.5 leading-relaxed">
                    {skinResult.warning ||
                      'Research prototype only. Not a medical diagnostic tool. Confidence scores are not medically calibrated probabilities. This cannot confirm or rule out skin cancer or any other condition. Please consult a qualified doctor or dermatologist.'}
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <h3 className="font-bold text-navy-900 mb-4">Your Uploaded Images</h3>
          {images.length === 0 ? (
            <div className="text-center py-12 text-slate-500 text-sm">
              <ImageIcon className="w-10 h-10 mx-auto mb-2 text-slate-300" />
              No medical images uploaded yet.
            </div>
          ) : (
            <div className="space-y-3 max-h-[500px] overflow-y-auto">
              {images.map((img) => (
                <div
                  key={img._id}
                  className="p-4 rounded-xl bg-slate-50 border border-slate-100 flex items-start justify-between gap-3"
                >
                  <div>
                    <p className="font-semibold text-sm text-navy-900">{img.originalName}</p>
                    <p className="text-xs text-slate-600 mt-0.5">
                      {img.description || 'No description provided'}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-1">
                      {new Date(img.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <Badge variant="info">{img.analysisStatus}</Badge>
                </div>
              ))}
            </div>
          )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
