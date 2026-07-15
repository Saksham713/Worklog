import { useRef, useState } from "react";
import SignatureCanvas from "react-signature-canvas";
import Button from "./ui/Button";

/**
 * SignaturePad
 * Lets the user either draw a signature (mouse/touch) or upload an image.
 * Calls onSave(dataUrl, type) where type is "DRAWN" or "UPLOADED".
 */
export default function SignaturePad({ label, existingImage, onSave, savedAt }) {
  const [mode, setMode] = useState("draw");
  const sigRef = useRef(null);
  const fileInputRef = useRef(null);
  const [preview, setPreview] = useState(existingImage || null);

  const handleClear = () => {
    sigRef.current?.clear();
  };

  const handleSaveDrawn = () => {
    if (sigRef.current?.isEmpty()) return;
    const dataUrl = sigRef.current.getTrimmedCanvas().toDataURL("image/png");
    setPreview(dataUrl);
    onSave(dataUrl, "DRAWN");
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setPreview(reader.result);
      onSave(reader.result, "UPLOADED");
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="rounded-xl border border-ink/10 p-4">
      <div className="flex items-center justify-between mb-3">
        <p className="text-sm font-medium text-ink">{label}</p>
        {savedAt && (
          <span className="text-xs text-success">Signed {new Date(savedAt).toLocaleDateString()}</span>
        )}
      </div>

      {preview ? (
        <div className="flex items-center gap-4">
          <img src={preview} alt={`${label} signature`} className="h-16 border border-ink/10 rounded-lg bg-white px-2" />
          <Button variant="ghost" size="sm" onClick={() => setPreview(null)}>
            Replace signature
          </Button>
        </div>
      ) : (
        <div>
          <div className="flex gap-2 mb-3">
            <button
              type="button"
              onClick={() => setMode("draw")}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                mode === "draw" ? "bg-brand-50 text-brand-600" : "text-ink-soft"
              }`}
            >
              Draw
            </button>
            <button
              type="button"
              onClick={() => setMode("upload")}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                mode === "upload" ? "bg-brand-50 text-brand-600" : "text-ink-soft"
              }`}
            >
              Upload image
            </button>
          </div>

          {mode === "draw" ? (
            <div>
              <div className="rounded-lg border border-dashed border-ink/15 bg-surface">
                <SignatureCanvas
                  ref={sigRef}
                  penColor="#12172B"
                  canvasProps={{ className: "w-full h-32 rounded-lg" }}
                />
              </div>
              <div className="mt-2 flex gap-2">
                <Button size="sm" variant="secondary" onClick={handleClear} type="button">
                  Clear
                </Button>
                <Button size="sm" onClick={handleSaveDrawn} type="button">
                  Use this signature
                </Button>
              </div>
            </div>
          ) : (
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="text-sm text-ink-soft file:mr-3 file:rounded-lg file:border-0 file:bg-brand-50 file:px-3 file:py-2 file:text-brand-600 file:text-sm"
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
