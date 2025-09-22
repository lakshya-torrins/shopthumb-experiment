'use client';
import { useState } from "react";
import 'bootstrap/dist/css/bootstrap.min.css';

export default function UploadPage() {
  const [colors, setColors] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [imageUrl, setImageUrl] = useState("");

  async function handleUpload(e) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    // Check if URL is provided
    if (imageUrl.trim()) {
      setImagePreview(imageUrl);

      const res = await fetch("/api/colors", {
        method: "POST",
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ imageUrl }),
      });

      const data = await res.json();
      setColors(data);
    } else {
      // Fallback to file upload
      const file = formData.get("image");
      if (file && file instanceof File) {
        setImagePreview(URL.createObjectURL(file));
      }

      const res = await fetch("/api/colors", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      setColors(data);
    }
  }

  return (
    <div className="container py-5">
      <h1 className="mb-4">Upload or Link an Image</h1>

      <form onSubmit={handleUpload} className="mb-4">
        <div className="mb-3">
          <label htmlFor="imageFile" className="form-label">Upload Image File</label>
          <input type="file" name="image" id="imageFile" accept="image/*" className="form-control" />
        </div>

        <div className="mb-3">
          <label htmlFor="imageUrl" className="form-label">Or Enter Image URL</label>
          <input
            type="url"
            id="imageUrl"
            placeholder="https://example.com/image.jpg"
            className="form-control"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
          />
        </div>

        <button type="submit" className="btn btn-primary">Upload & Extract Colors</button>
      </form>

      {imagePreview && (
        <div className="mb-4">
          <h2 className="h5 mb-2">Image Preview</h2>
          <img
            src={imagePreview}
            alt="Image Preview"
            className="img-fluid rounded shadow"
            style={{ maxWidth: "300px", height: "auto" }}
          />
        </div>
      )}

      {colors && (
        <div>
          <h2 className="h5 mb-3">Main Color</h2>
          <div
            className="d-flex align-items-center justify-content-center rounded shadow mb-4"
            style={{
              backgroundColor: colors.mainColor,
              width: '64px',
              height: '64px',
              color: 'white',
              textShadow: '1px 1px 2px black'
            }}
            title={colors.mainColor}
          >
            <span>{colors.mainColor}</span>
          </div>

          <h2 className="h5 mb-3">Other Colors</h2>
          <div className="d-flex flex-wrap gap-2">
            {colors.multiColors.map((hex, i) => (
              <div
                key={i}
                className="d-flex align-items-center justify-content-center rounded shadow"
                style={{
                  backgroundColor: hex,
                  width: '64px',
                  height: '64px',
                  color: 'white',
                  textShadow: '1px 1px 2px black'
                }}
                title={hex}
              >
                <span>{hex}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
