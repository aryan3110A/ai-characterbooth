import { NextResponse } from "next/server";
import { fal } from "@fal-ai/client";

// Dictionary of styles with strict face, skin tone, and identity preservation guidelines
const CHARACTER_STYLES: Record<string, { name: string; prompt: string; negative_prompt?: string }> = {
  maharaja: {
    name: "Royal Maharaja",
    prompt: "A breathtaking cinematic royal portrait of @character transformed into an Indian Maharaja. The face, eyes, facial features, skin tone, and identity of the person in @character must remain EXACTLY the same. Do NOT change, warp, or alter the face. The Maharaja is dressed in a magnificent embroidered silk sherwani with diamonds and emeralds, a premium royal turban adorned with jewelry and a peacock feather, and a multi-strand pearl necklace. Standing inside a glowing palace hall with high arched pillars and warm ambient lighting. Photorealistic, hyper-detailed, masterpiece, 8k, professional studio lighting.",
    negative_prompt: "deformed face, altered identity, different skin tone, cartoon, anime, illustration, painting, blurry, distorted features, double face, extra limbs",
  },
  maharani: {
    name: "Royal Maharani",
    prompt: "A breathtaking cinematic royal portrait of @character transformed into an Indian Maharani. The face, eyes, facial features, skin tone, and identity of the person in @character must remain EXACTLY the same. Do NOT change, warp, or alter the face. The Maharani is wearing a magnificent heavy-brocade crimson silk sari, elaborate traditional gold jewelry, a royal tikka on her forehead, and a gold necklace. Standing in a majestic palace courtyard at golden hour. Photorealistic, hyper-detailed, masterpiece, 8k, professional studio lighting.",
    negative_prompt: "deformed face, altered identity, different skin tone, cartoon, anime, illustration, painting, blurry, distorted features, double face, extra limbs",
  },
  samurai: {
    name: "Samurai Warrior",
    prompt: "A breathtaking cinematic portrait of @character transformed into a legendary Samurai Warrior. The face, eyes, facial features, skin tone, and identity of the person in @character must remain EXACTLY the same. Do NOT change, warp, or alter the face. Wearing traditional black and gold laced samurai armor, standing in a serene Japanese dojo with cherry blossom petals falling around. Atmospheric lighting, depth of field, hyper-detailed, masterpiece, 8k, photorealistic.",
    negative_prompt: "deformed face, altered identity, different skin tone, cartoon, anime, illustration, painting, blurry, distorted features, double face, extra limbs",
  },
  cyberpunk: {
    name: "Cyberpunk Hero",
    prompt: "A breathtaking futuristic portrait of @character transformed into a Cyberpunk Hero. The face, eyes, facial features, skin tone, and identity of the person in @character must remain EXACTLY the same. Do NOT change, warp, or alter the face. Wearing high-tech leather jacket with glowing magenta and cyan neon accents, futuristic cybernetic interface on the side of the head, standing in a rainy cyberpunk alleyway with towering neon signs. High contrast, cinematic lighting, 8k, hyper-detailed, masterpiece.",
    negative_prompt: "deformed face, altered identity, different skin tone, cartoon, anime, illustration, painting, blurry, distorted features, double face, extra limbs",
  },
  viking: {
    name: "Viking Raider",
    prompt: "A breathtaking cinematic portrait of @character transformed into a noble Viking Warrior. The face, eyes, facial features, skin tone, and identity of the person in @character must remain EXACTLY the same. Do NOT change, warp, or alter the face. The person is dressed in realistic dark iron chainmail armor, holding an engraved shield, set against an epic background of dramatic snow-capped mountains at sunset. Photorealistic, studio lighting, hyper-detailed, masterpiece, 8k.",
    negative_prompt: "deformed face, altered identity, different skin tone, cartoon, anime, illustration, painting, blurry, distorted features, double face, extra limbs",
  },
  astronaut: {
    name: "Space Commander",
    prompt: "A breathtaking cinematic portrait of @character transformed into a Space Commander. The face, eyes, facial features, skin tone, and identity of the person in @character must remain EXACTLY the same. Do NOT change, warp, or alter the face. Dressed in a detailed white and blue astronaut spacesuit with mission patches, helmet tucked under the arm, standing on the command bridge of a spaceship overlooking a glowing planet. Cinematic lighting, hyper-detailed, masterpiece, 8k.",
    negative_prompt: "deformed face, altered identity, different skin tone, cartoon, anime, illustration, painting, blurry, distorted features, double face, extra limbs",
  },
  wizard: {
    name: "Wizard of Magic",
    prompt: "A breathtaking cinematic portrait of @character transformed into a powerful Wizard. The face, eyes, facial features, skin tone, and identity of the person in @character must remain EXACTLY the same. Do NOT change, warp, or alter the face. Dressed in dark purple velvet robes embroidered with silver runes, holding a carved oak staff with a glowing blue crystal. Standing in a mystical library with floating books and warm candlelight. Hyper-detailed, masterpiece, 8k, photorealistic.",
    negative_prompt: "deformed face, altered identity, different skin tone, cartoon, anime, illustration, painting, blurry, distorted features, double face, extra limbs",
  },
  superhero: {
    name: "Superhero",
    prompt: "A breathtaking cinematic portrait of @character transformed into a modern Superhero. The face, eyes, facial features, skin tone, and identity of the person in @character must remain EXACTLY the same. Do NOT change, warp, or alter the face. Wearing a sleek, textured metallic super-suit in crimson and gold, standing on a high skyscraper rooftop at night overlooking a glowing city. Dramatic cinematic key lighting, hyper-detailed, masterpiece, 8k.",
    negative_prompt: "deformed face, altered identity, different skin tone, cartoon, anime, illustration, painting, blurry, distorted features, double face, extra limbs",
  },
  elf: {
    name: "Fantasy Elf",
    prompt: "A breathtaking cinematic portrait of @character transformed into a Fantasy Elf. The face, eyes, facial features, skin tone, and identity of the person in @character must remain EXACTLY the same. Do NOT change, warp, or alter the face. Add subtle pointed ears. Dressed in elegant silver and forest-green robes, standing in a mystical glowing forest with fireflies and ancient trees. Magical lighting, photorealistic, 8k, hyper-detailed.",
    negative_prompt: "deformed face, altered identity, different skin tone, cartoon, anime, illustration, painting, blurry, distorted features, double face, extra limbs",
  },
  emperor: {
    name: "Ancient Emperor",
    prompt: "A breathtaking cinematic portrait of @character transformed into an Ancient Emperor. The face, eyes, facial features, skin tone, and identity of the person in @character must remain EXACTLY the same. Do NOT change, warp, or alter the face. Wearing a royal purple and gold toga, a golden laurel wreath crown, standing in a grand Roman marble temple with marble pillars. Dramatic sunlight streaming in, photorealistic, 8k, hyper-detailed.",
    negative_prompt: "deformed face, altered identity, different skin tone, cartoon, anime, illustration, painting, blurry, distorted features, double face, extra limbs",
  }
};

export async function POST(req: Request) {
  try {
    const { image_data, style_id } = await req.json();

    if (!image_data) {
      return NextResponse.json({ error: "Image data is required" }, { status: 400 });
    }

    if (!style_id || !CHARACTER_STYLES[style_id]) {
      return NextResponse.json({ error: "Valid style selection is required" }, { status: 400 });
    }

    const falKey = process.env.FAL_KEY;
    const isMock = !falKey || falKey === "your_fal_api_key_here";

    if (isMock) {
      console.log(`[API/transform] ⚠️ Running in Mock Mode for style "${style_id}" because FAL_KEY is not configured.`);
      
      // Simulate network delay
      await new Promise((resolve) => setTimeout(resolve, 3000));

      // In mock mode, we fallback to returning the public style thumbnail
      // so the app remains fully functional and navigable.
      let mockUrl = `/characters/maharaja.png`;
      if (style_id === "cyberpunk") mockUrl = `/characters/cyberpunk.png`;
      if (style_id === "viking") mockUrl = `/characters/viking.png`;
      if (style_id === "astronaut") mockUrl = `/characters/astronaut.png`;

      return NextResponse.json({
        url: mockUrl,
        isMock: true,
        message: "Generated in test/mock mode because FAL_KEY is not configured.",
      });
    }

    // Configure FAL Client
    fal.config({ credentials: falKey });

    // 1. Convert Base64 data URI to Node.js Blob
    const base64Match = /^data:([^;]+);base64,(.+)$/.exec(image_data);
    if (!base64Match) {
      return NextResponse.json({ error: "Invalid image format. Expected Base64 Data URI" }, { status: 400 });
    }
    const contentType = base64Match[1];
    const base64Data = base64Match[2];
    const imageBuffer = Buffer.from(base64Data, "base64");
    const imageBlob = new Blob([imageBuffer], { type: contentType });

    // 2. Upload photo to FAL ephemeral storage CDN
    console.log("[API/transform] Uploading captured user photo to FAL storage...");
    const uploadedUrl = await fal.storage.upload(imageBlob);
    console.log("[API/transform] Upload complete. Public URL:", uploadedUrl);

    // 3. Build Prompt and trigger Nano Banana 2 Edit
    const styleConfig = CHARACTER_STYLES[style_id];
    console.log(`[API/transform] Triggering fal-ai/nano-banana-2/edit for style "${style_id}"...`);
    
    const result = await fal.subscribe("fal-ai/nano-banana-2/edit", {
      input: {
        prompt: styleConfig.prompt,
        image_urls: [uploadedUrl],
        aspect_ratio: "auto",
        output_format: "png",
        resolution: "1K",
        safety_tolerance: "4",
        limit_generations: true,
      },
      logs: true,
    });

    console.log("[API/transform] FAL execution finished successfully.", result);

    if (!result.data || !result.data.images || result.data.images.length === 0) {
      return NextResponse.json({ error: "Failed to generate stylized image from FAL" }, { status: 502 });
    }

    const finalImage = result.data.images[0];

    return NextResponse.json({
      url: finalImage.url,
      isMock: false,
      requestId: result.requestId,
    });

  } catch (error: any) {
    console.error("[API/transform] Error during transformation:", error);
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}
