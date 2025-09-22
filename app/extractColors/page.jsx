'use client'
import { useState } from "react";
import { extractColors } from "extract-colors";

const Page = () => {
    const [imageUrl, setImageUrl] = useState("");
    const [colors, setColors] = useState(null);
    const [error, setError] = useState(null);

    const handleImageUrlChange = (event) => {
        setImageUrl(event.target.value);
    };
    const handleSubmit = () => {
        const options = {
            pixels: 64000,
            distance: 0.01,
            colorValidator: (red, green, blue, alpha = 255) => alpha > 250,
            saturationDistance: 0.1,
            lightnessDistance: 0.1,
            hueDistance: 0.083333333
        }

        extractColors(imageUrl, {
            ...options,                // spread your existing options
            crossOrigin: 'anonymous', // add crossOrigin correctly
        })
            .then((extractedColors) => {
                setColors(extractedColors);
                setError(null);
            })
            .catch((err) => {
                setError("Error extracting colors. Please check the URL or CORS policy.");
                setColors(null);
            });
    };

    return (
        <div style={{ minHeight: "100vh", padding: "2rem", backgroundColor: "#f8f9fa" }}>
            <div className="container-fluid">
                {/* Header & Input */}
                <div className="row mb-4">
                    <div className="col-12 text-center">
                        <h1 className="mb-3">🎨 Image Color Extractor</h1>
                        <p className="text-muted">Enter an image URL to extract dominant colors.</p>
                        <div className="input-group mb-3 w-75 mx-auto">
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Paste image URL here"
                                value={imageUrl}
                                onChange={handleImageUrlChange}
                            />
                            <button className="btn btn-primary" onClick={handleSubmit}>
                                Extract Colors
                            </button>
                        </div>
                        {error && <div className="alert alert-danger mt-2">{error}</div>}
                    </div>
                </div>

                {/* Image and Colors Side by Side */}
                {imageUrl && colors && (
                    <div className="row justify-content-around">
                        {/* Left: Image */}
                        {/* <div className="col-md-6 mb-4">
                            <div className="card shadow-sm">
                            </div>
                        </div> */}
                        <img
                            src={imageUrl}
                            alt="Preview"
                            style={{ width: "300px", height: "auto", objectFit: "contain", borderRadius: "4px" }}
                        />

                        {/* Right: Colors Table */}
                        <div className="col-md-6">
                            <h4 className="mb-3">Extracted Colors</h4>
                            <div className="table-responsive" style={{ maxHeight: '400px', overflowY: 'auto' }}>
                                <table className="table table-bordered table-striped table-sm">
                                    <thead className="table-light" style={{ position: "sticky", top: 0, backgroundColor: "#f8f9fa", zIndex: 1 }}>
                                        <tr>
                                            <th style={{ width: "60px" }}>Color</th>
                                            <th>HEX</th>
                                            <th>RGB</th>
                                            <th>H</th>
                                            <th>S</th>
                                            <th>L</th>
                                            <th>Area %</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {colors.map((color, index) => (
                                            <tr key={index}>
                                                <td>
                                                    <div
                                                        style={{
                                                            width: "50px",
                                                            height: "50px",
                                                            backgroundColor: color.hex,
                                                            borderRadius: "4px",
                                                            border: "1px solid #ccc",
                                                        }}
                                                    />
                                                </td>
                                                <td><code>{color.hex.toUpperCase()}</code></td>
                                                <td>{color.red}, {color.green}, {color.blue}</td>
                                                <td>{color.hue.toFixed(1)}</td>
                                                <td>{color.saturation.toFixed(2)}</td>
                                                <td>{color.lightness.toFixed(2)}</td>
                                                <td>{(color.area * 100).toFixed(2)}%</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}
                https://n.nordstrommedia.com/it/00baecde-2ac4-49f6-844b-80315d9279c0.jpeg
                <br />
                https://n.nordstrommedia.com/it/2c352a32-41a0-47c8-98dc-081c086ef9d1.jpeg
            </div>
        </div>
    );
};

export default Page;
