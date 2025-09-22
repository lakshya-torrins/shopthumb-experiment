'use client'
import React, { useState, useRef } from 'react';
import { createRoot } from 'react-dom/client';

// NOTE: This component assumes Bootstrap and a modern React environment
// (like a standard Next.js setup) are available.
// To use this, you'll need to install the transformers library:
// npm install @xenova/transformers

const App = () => {
    const [image, setImage] = useState(null);
    const [processedImage, setProcessedImage] = useState(null);
    const [loading, setLoading] = useState(false);
    const [modelLoading, setModelLoading] = useState(false);
    const [error, setError] = useState(null);
    const canvasRef = useRef(null);

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const imageUrl = URL.createObjectURL(file);
            setImage(imageUrl);
            setProcessedImage(null);
            setError(null);
        }
    };

    const removeBackground = async () => {
        if (!image) {
            setError("Please select an image first.");
            return;
        }

        setLoading(true);
        setError(null);

        let pipeline;
        try {
            if (!window.pipeline) {
                setModelLoading(true);
                const { pipeline: Pipeline } = await import('@xenova/transformers');
                // Use a background removal model. 'bria-256' is a good choice.
                window.pipeline = await Pipeline('image-segmentation', 'bria-256');
                setModelLoading(false);
            }
            pipeline = window.pipeline;

            const output = await pipeline(image, {
                target_size: [1024, 1024],
                subfolder: "bria_model",
            });

            const [mask] = output;
            const canvas = canvasRef.current;
            const ctx = canvas.getContext('2d');

            const img = new Image();
            img.crossOrigin = "anonymous";
            img.onload = () => {
                canvas.width = img.width;
                canvas.height = img.height;
                ctx.drawImage(img, 0, 0);

                const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                const data = imageData.data;

                const maskData = new ImageData(mask.data, mask.width, mask.height);
                const resizedMask = new ImageData(
                    new Uint8ClampedArray(maskData.data),
                    canvas.width,
                    canvas.height
                );

                for (let i = 0; i < data.length; i += 4) {
                    if (resizedMask.data[i] === 0) {
                        data[i + 3] = 0; // Set alpha to 0 for background
                    }
                }

                ctx.putImageData(imageData, 0, 0);
                setProcessedImage(canvas.toDataURL('image/png'));
            };
            img.src = image;

        } catch (e) {
            console.error(e);
            setError("Failed to process image. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container mt-5">
            <h1 className="text-center mb-4 text-primary fw-bold">Image Background Remover</h1>
            <p className="text-center mb-4 text-muted">Powered by Transformers.js</p>

            <div className="card shadow-lg p-4 mb-4 bg-light">
                <div className="mb-3">
                    <label htmlFor="formFile" className="form-label">
                        Choose an image to remove the background:
                    </label>
                    <input
                        className="form-control"
                        type="file"
                        id="formFile"
                        accept="image/*"
                        onChange={handleImageChange}
                    />
                </div>

                <div className="d-flex justify-content-center">
                    <button
                        className="btn btn-primary btn-lg"
                        onClick={removeBackground}
                        disabled={!image || loading || modelLoading}
                    >
                        {(loading || modelLoading) && (
                            <span
                                className="spinner-border spinner-border-sm me-2"
                                role="status"
                                aria-hidden="true"
                            ></span>
                        )}
                        {modelLoading ? "Loading Model..." : "Remove Background"}
                    </button>
                </div>
            </div>

            {error && (
                <div className="alert alert-danger text-center" role="alert">
                    {error}
                </div>
            )}

            {image && (
                <div className="row mt-4">
                    <div className="col-md-6 mb-3">
                        <h5 className="text-center">Original Image</h5>
                        <div className="image-container shadow-lg">
                            <img src={image} alt="Original" className="img-fluid rounded" />
                        </div>
                    </div>
                    <div className="col-md-6 mb-3">
                        <h5 className="text-center">Processed Image</h5>
                        <div className="image-container shadow-lg">
                            <canvas ref={canvasRef} className="img-fluid rounded d-none"></canvas>
                            {processedImage && (
                                <img src={processedImage} alt="Processed" className="img-fluid rounded" />
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

// This is a minimal setup to run the component. In a Next.js app,
// you would export the component directly.
export default App;

const container = document.getElementById('root');
if (container) {
    const root = createRoot(container);
    root.render(<App />);
}
