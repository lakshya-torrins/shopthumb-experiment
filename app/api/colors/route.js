import { NextResponse } from "next/server";
import { Vibrant } from "node-vibrant/node";
import fetch from "node-fetch";

export async function POST(req) {
  const contentType = req.headers.get("content-type");

  let buffer;

  if (contentType?.includes("application/json")) {
    // Handle JSON with image URL
    const { imageUrl } = await req.json();
    if (!imageUrl) {
      return NextResponse.json(
        { error: "No image URL provided" },
        { status: 400 }
      );
    }

    try {
      const imageRes = await fetch(imageUrl);
      if (!imageRes.ok) {
        return NextResponse.json(
          { error: "Failed to fetch image from URL" },
          { status: 400 }
        );
      }

      const arrayBuffer = await imageRes.arrayBuffer();
      buffer = Buffer.from(arrayBuffer);
    } catch (err) {
      return NextResponse.json(
        { error: "Error fetching image" },
        { status: 500 }
      );
    }
  } else if (contentType?.includes("multipart/form-data")) {
    // Handle file upload
    const formData = await req.formData();
    const file = formData.get("image");

    if (!file) {
      return NextResponse.json({ error: "No image uploaded" }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    buffer = Buffer.from(arrayBuffer);
  } else {
    return NextResponse.json(
      { error: "Unsupported content type" },
      { status: 415 }
    );
  }

  // Extract colors using node-vibrant
  try {
    const palette = await Vibrant.from(buffer).getPalette();

    const mainColor = palette?.Vibrant?.hex || null;
    console.log(palette, "palette");
x
    const multiColors = Object.values(palette)
      .map((c) => c?.hex)
      .filter(Boolean);

    return NextResponse.json({
      mainColor,
      multiColors,
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to extract colors" },
      { status: 500 }
    );
  }
}
