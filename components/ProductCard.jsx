'use client'
import { useState, useEffect } from 'react';
import { removeBackground } from '@imgly/background-removal';
import Image from 'next/image'; // For optimized image loading

const ProductCard = ({ product }) => {
    const [imageUrl, setImageUrl] = useState(product.image); // Start with the original image URL
    const [loading, setLoading] = useState(true); // Loading state to show a loading indicator
    const [error, setError] = useState(false); // Error state

    useEffect(() => {
        const removeImageBackground = async () => {
            try {
                setLoading(true); // Start loading
                // Fetch the image and convert it to a Blob URL after background removal
                const imageBlob = await removeBackground(product.image, {
                    output: {
                        quality: 100,
                        format: "image/webp"
                    }
                });

                // Create a Blob URL from the imageBlob
                const blobUrl = URL.createObjectURL(imageBlob);
                setImageUrl(blobUrl); // Set the new image URL to be the Blob URL

                setLoading(false); // Finish loading
            } catch (error) {
                console.log('Error removing background:', error);
                setError(true); // Set error state if something goes wrong
                setLoading(false); // Finish loading
            }
        };

        removeImageBackground(); // Trigger background removal on mount
    }, [product.image]); // Run again if the image URL changes

    return (
        <div className="card shadow-sm border-light rounded">
            {loading ? (
                <div className="d-flex justify-content-center align-items-center" style={{ height: '200px' }}>
                    <span>Loading...</span> {/* Loading message or spinner */}
                </div>
            ) : error ? (
                <div className="d-flex justify-content-center align-items-center" style={{ height: '200px' }}>
                    <span>Error loading image</span> {/* Error message */}
                </div>
            ) : (
                <Image
                    src={imageUrl}
                    alt={product.title}
                    className="card-img-top"
                    width={350} // Fixed width
                    height={350} // Fixed height
                    layout="responsive"
                />
            )}
            <div className="card-body">
                <h5 className="card-title">{product.title}</h5>
                <p className="card-text">Brand: {product.brand}</p>
                <p className="card-text">
                    Price: <strong>{product.price}</strong>
                </p>
                <a href="#" className="btn btn-primary w-100">Buy Now</a>
            </div>
        </div>
    );
};

export default ProductCard;
