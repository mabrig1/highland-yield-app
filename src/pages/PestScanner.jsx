import React, { useState, useRef } from "react";

const CROPS = ["Tomato", "Pepper", "Cucumber", "Lettuce", "Spinach", "Basil",
  "Irish Potato", "Carrot", "Beetroot", "Green Beans", "Radish", "Strawberry"];

const SEVERITY_STYLES = {
  Low: "bg-green-100 text-green-800 border-green-300",
  Medium: "bg-yellow-100 text-yellow-800 border-yellow-300",
  High: "bg-red-100 text-red-800 border-red-300",
};

async function analyzeImage(base64, mediaType, crop) {
  const apiKey = process.env.REACT_APP_ANTHROPIC_API_KEY;
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
      "anthropic-dangerous-direct-browser-access": "true",
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-6",
      max_tokens: 1024,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image",
              source: { type: "base64", media_type: mediaType, data: base64 },
            },
            {
              type: "text",
              text: `You are an expert plant pathologist advising Nigerian farmers. Analyze this image of a ${crop} plant.

Respond in this exact JSON format (no markdown, no extra text):
{
  "pest_name": "name of pest, disease, or deficiency (or 'No issue detected')",
  "severity": "Low" | "Medium" | "High" | "None",
  "confidence": "Low" | "Medium" | "High",
  "description": "1-2 sentence description of what you see",
  "treatment": ["step 1", "step 2", "step 3"],
  "local_products": "Where to get treatment products in Nigeria",
  "prevention": "One key prevention tip"
}`,
            },
          ],
        },
      ],
    }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error?.message || `API error ${res.status}`);
  }
  const data = await res.json();
  const text = data.content[0]?.text || "";
  return JSON.parse(text);
}

export default function PestScanner() {
  const [crop, setCrop] = useState("Tomato");
  const [preview, setPreview] = useState(null);
  const [imageData, setImageData] = useState(null);
  const [mediaType, setMediaType] = useState("image/jpeg");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const fileRef = useRef();

  function handleFile(file) {
    if (!file) return;
    setResult(null);
    setError(null);
    setMediaType(file.type || "image/jpeg");
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target.result;
      setPreview(dataUrl);
      setImageData(dataUrl.split(",")[1]);
    };
    reader.readAsDataURL(file);
  }

  async function analyze() {
    if (!imageData) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await analyzeImage(imageData, mediaType, crop);
      setResult(res);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-lg mx-auto px-4 py-6 pb-24">
        <div className="rounded-xl p-5 mb-6 text-white text-center shadow-lg" style={{ backgroundColor: "#0D2118" }}>
          <h1 className="text-2xl font-bold">🔬 Pest Scanner</h1>
          <p className="text-sm mt-1" style={{ color: "#C9A84C" }}>AI-powered crop disease detection</p>
        </div>

        {/* Crop selector */}
        <div className="bg-white rounded-xl shadow p-4 mb-4">
          <label className="block text-sm font-semibold text-gray-700 mb-2">Select Crop</label>
          <select
            value={crop}
            onChange={(e) => setCrop(e.target.value)}
            className="w-full border border-gray-300 rounded-lg p-3 text-base bg-white"
          >
            {CROPS.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>

        {/* Image upload */}
        <div className="bg-white rounded-xl shadow p-4 mb-4">
          <label className="block text-sm font-semibold text-gray-700 mb-3">Upload or Take Photo</label>
          <div
            onClick={() => fileRef.current.click()}
            className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center cursor-pointer hover:border-green-500 transition-colors"
          >
            {preview ? (
              <img src={preview} alt="preview" className="max-h-48 mx-auto rounded-lg object-contain" />
            ) : (
              <>
                <p className="text-4xl mb-2">📷</p>
                <p className="text-sm text-gray-500">Tap to upload from gallery or take a photo</p>
                <p className="text-xs text-gray-400 mt-1">JPG, PNG, WEBP supported</p>
              </>
            )}
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={(e) => handleFile(e.target.files[0])}
          />
          {preview && (
            <button
              onClick={() => { setPreview(null); setImageData(null); setResult(null); }}
              className="mt-2 text-xs text-red-500 underline w-full text-center"
            >
              Remove image
            </button>
          )}
        </div>

        {/* Analyze button */}
        <button
          onClick={analyze}
          disabled={!imageData || loading}
          className="w-full py-4 rounded-xl text-white font-bold text-base shadow-lg mb-4 disabled:opacity-40 disabled:cursor-not-allowed transition-opacity"
          style={{ backgroundColor: "#0D2118" }}
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
              Analyzing with AI…
            </span>
          ) : (
            "🔬 Analyze Plant"
          )}
        </button>

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-300 rounded-xl p-4 mb-4 text-red-700 text-sm">
            ⚠️ {error}
          </div>
        )}

        {/* Results */}
        {result && (
          <div className="space-y-4">
            <div className="bg-white rounded-xl shadow p-4">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="text-xs text-gray-500 font-semibold">DETECTED</p>
                  <p className="text-xl font-bold text-gray-900">{result.pest_name}</p>
                </div>
                {result.severity !== "None" && (
                  <span className={`text-sm px-3 py-1 rounded-full font-bold border ${SEVERITY_STYLES[result.severity] || SEVERITY_STYLES.Low}`}>
                    {result.severity} Severity
                  </span>
                )}
              </div>
              <p className="text-sm text-gray-600 mb-2">{result.description}</p>
              <p className="text-xs text-gray-400">
                Confidence: <span className="font-semibold text-gray-600">{result.confidence}</span>
              </p>
            </div>

            {result.treatment?.length > 0 && (
              <div className="bg-white rounded-xl shadow p-4">
                <h3 className="text-base font-bold text-gray-800 mb-3">💊 Treatment Steps</h3>
                <ol className="space-y-2">
                  {result.treatment.map((step, i) => (
                    <li key={i} className="flex gap-3 text-sm text-gray-700">
                      <span
                        className="flex-shrink-0 w-6 h-6 rounded-full text-white text-xs font-bold flex items-center justify-center"
                        style={{ backgroundColor: "#0D2118" }}
                      >
                        {i + 1}
                      </span>
                      {step}
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {result.local_products && (
              <div className="bg-white rounded-xl shadow p-4">
                <h3 className="text-base font-bold text-gray-800 mb-2">📍 Where to Get Products</h3>
                <p className="text-sm text-gray-600">{result.local_products}</p>
              </div>
            )}

            {result.prevention && (
              <div className="rounded-xl p-4" style={{ backgroundColor: "#0D2118" }}>
                <h3 className="text-sm font-bold mb-1" style={{ color: "#C9A84C" }}>🛡️ Prevention Tip</h3>
                <p className="text-sm text-green-100">{result.prevention}</p>
              </div>
            )}
          </div>
        )}

        {!imageData && !loading && !result && (
          <div className="text-center text-gray-400 text-sm py-8">
            <p className="text-4xl mb-3">🌿</p>
            <p>Upload a photo of your plant to detect pests, diseases, or nutrient deficiencies.</p>
          </div>
        )}
      </div>
    </div>
  );
}
