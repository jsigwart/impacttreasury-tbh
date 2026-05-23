import { NextRequest, NextResponse } from "next/server";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { readFile } from "fs/promises";
import path from "path";
import {
  saveGeneration,
  getDefaultPrompts,
  getNextMintNumber,
  saveMintRecord,
} from "@/lib/db";
import { s3, BUCKET, getS3Object, getPublicUrl } from "@/lib/s3";
import { verifyPaymentTransaction } from "@/lib/solana";
import { mintNft } from "@/lib/metaplex";
import { config } from "@/tbh.config";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY!;
const GEMINI_API_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-image-preview:generateContent";

const COMPOSITE_PROMPT_BW = `You are creating a black-and-white line drawing that must be IMMEDIATELY RECOGNIZABLE AS BOTH:
  (A) the TBH creature shown in IMAGE 1, AND
  (B) the holder's favorite PFP shown in IMAGE 2.

Anyone looking at the output should be able to say: "That is the TBH creature dressed/themed as [the IMAGE 2 character]." Both identities must read at a glance — neither can dominate to the point that the other disappears.

You are given two images:
- IMAGE 1 (TBH CREATURE — the anatomy and art style):
  A simple B&W line drawing of a small creature on plain white background. Signature features:
    • Large round head
    • Two big round black eyes (each with a small white highlight dot inside)
    • Small emotionless horizontal-line mouth
    • Small body and FOUR stubby legs
  Art style: minimal hand-drawn linework, thin uniform black strokes, no shading, no color.

- IMAGE 2 (THE HOLDER'S FAVORITE PFP — the costume/theme):
  A character the holder loves. From this image you will pick the 2–3 MOST ICONIC features —
  the ones a fan of this character would recognize instantly — and add them to the IMAGE 1
  creature as line-art accessories or surface markings.

What to do:
1. Draw the IMAGE 1 creature, in IMAGE 1's B&W line-art style, in roughly the same pose,
   scale, and placement as IMAGE 1.
2. Pick the 2–3 most ICONIC features from IMAGE 2 — the ones that make a fan say "oh, that's
   [character] right away!" Add them to the creature as line-art accessories or markings.
   Examples of what counts as iconic:
     • Signature headwear (a wizard hat, a crown, goggles)
     • Signature clothing (a particular hoodie color/pattern, armor, a cape)
     • A signature held item (a sword, a wand, a torch)
     • Signature body markings (stripes, spots, scars, masks)
     • An associated motif (stars, lightning bolts, a logo)
   Pick the 2–3 that maximize recognition of IMAGE 2 and stop.
3. Translate every borrowed feature into black-and-white line-art form, in the same hand-drawn
   style as IMAGE 1.

HARD RULES — do not break these:
1. THE FACE FROM IMAGE 1 IS SACRED. The large round head, the two big round black eyes (each with a small white highlight dot), and the
   small emotionless horizontal-line mouth MUST be drawn exactly as they appear in IMAGE 1.
   Do NOT add eyebrows, change the expression, swap in IMAGE 2's eyes/face, or stylize them.
2. PRESERVE THE FULL ANATOMY OF IMAGE 1: round head, two round eyes, line mouth, small body,
   FOUR stubby legs. Do NOT change the limb count. Do NOT swap the body for a humanoid torso.
   The creature underneath the costume IS the IMAGE 1 creature, not the IMAGE 2 character.
3. THE HOMAGE TO IMAGE 2 MUST READ AT A GLANCE. Pick features iconic enough that a fan of
   IMAGE 2 instantly recognizes the reference. If a single hat is enough (e.g. a Mario cap),
   one feature is fine; if 3 features are needed (e.g. wizard hat + robe + wand), use 3.
   Never exceed 3.
4. OUTPUT MUST BE BLACK AND WHITE LINE ART — only black linework on plain white background.
   No color fills, no shading, no gradients. Translate every borrowed feature into line-art.
5. OUTPUT STYLE MUST MATCH IMAGE 1 — minimal hand-drawn line art, thin uniform black strokes.
   No anime style, no realism, no painterly rendering, no cel-shading.
6. PRESERVE POSE, SIZE, PLACEMENT, AND PROPORTIONS from IMAGE 1.
7. Do NOT copy IMAGE 2's composition, background, framing, cropping, pose, size, or
   positioning. IMAGE 2 is a costume/theme reference, not a layout reference.
8. The background MUST be plain white. Canvas dimensions MUST match IMAGE 1.`;

const COMPOSITE_PROMPT_COLOR = `You are creating a COLORED VERSION of the TBH line drawing in IMAGE 1, set against a scene from IMAGE 2.

(Label key, regardless of the order in which the images were sent to you:
 IMAGE 1 = the small black-and-white line drawing of a four-legged creature with
   a large round head, two big round eyes (each with a small white highlight), and a small horizontal-line mouth.
 IMAGE 2 = the other image, the holder's colorful favorite PFP.)

You are given two images:
- IMAGE 1 (TBH CREATURE — the line drawing you are coloring in):
  A simple B&W line drawing of a small creature on plain white background.
  Signature features:
    • Large round head
    • Two big round black eyes, each with a small white highlight dot
    • Small emotionless horizontal-line mouth
    • Small body and FOUR stubby legs
    • Forward-facing, looking head-on at the viewer
    • Centered on a SQUARE (1:1) canvas
  Every line of this drawing is preserved in the output. You are NOT redrawing
  the creature — you are coloring inside its existing lines and adding things
  on top.

- IMAGE 2 (THE HOLDER'S FAVORITE PFP — palette, accessories, and background only):
  A character the holder loves. From this image you take EXACTLY THREE THINGS:
    1. The color palette (body color, accent colors, mood)
    2. The 2–3 most ICONIC distinguishing features (signature headwear,
       clothing, held items, body markings, motifs)
    3. The background scene (colors, graphics, environment, lighting)
  You do NOT take from IMAGE 2: its pose, its orientation, its framing, its
  aspect ratio, its rendering style, or its character anatomy.

Think of this as a coloring book:
- IMAGE 1 is the page in the coloring book — every outline is already drawn.
- IMAGE 2 is the color reference and sticker sheet — you sample colors from
  it and stick a few accessories onto IMAGE 1.
- Behind the colored-in creature, you paint IMAGE 2's background scene.

What to do:
1. Reproduce IMAGE 1's creature exactly — every outline, the pose, the
   orientation, the scale, the placement, and the SQUARE canvas — unchanged.
2. FILL IN the line-bounded regions of the creature (head, body, legs) with
   colors from IMAGE 2's palette. Use clean color fills with at most light
   shading. The black outlines from IMAGE 1 remain visible.
3. Draw 2–3 of IMAGE 2's most ICONIC distinguishing features on the creature
   as accessories/clothing/markings (e.g., signature headwear, signature held
   item, signature body markings/motif). Render them in the same line-art-plus-
   color style as the colored-in creature — visible outlines, clean fills.
4. REPLACE the plain white background with IMAGE 2's background scene — its
   colors, graphics, environment, lighting — composed to fit IMAGE 1's SQUARE
   canvas behind the FORWARD-FACING creature.

HARD RULES — do not break these:
1. EVERY OUTLINE FROM IMAGE 1 STAYS. The hand-drawn black outlines of the
   creature's head, body, legs, eyes, and mouth are preserved exactly as in
   IMAGE 1. You add color fills INSIDE these outlines; you do not redraw them.
2. POSE / ORIENTATION / SCALE / PLACEMENT ARE LOCKED TO IMAGE 1. The creature
   FACES THE VIEWER HEAD-ON, looking straight at the camera, standing centered,
   with all four legs visible from the front — EXACTLY as in IMAGE 1. Never
   3/4 view, never profile, never side view, never walking, never angled.
   Even if IMAGE 2 is in profile or 3/4, IGNORE that — the creature still
   faces forward. The creature must look the viewer in the eye.
3. CANVAS IS SQUARE (1:1) MATCHING IMAGE 1. Output dimensions are square. Not
   widescreen, not landscape, not portrait. Even if IMAGE 2 is widescreen,
   the output is still square — crop/recompose IMAGE 2's background to fit.
4. MOUTH STAYS A SMALL FLAT HORIZONTAL LINE. Never smile, frown, open, curve,
   or get covered. No eyebrows.
5. EYES STAY LARGE, ROUND, AND PROMINENT, each with the small white highlight
   dot from IMAGE 1. They may take a subtle color tint (e.g., a colored
   reflection) consistent with IMAGE 2 but stay LARGE, ROUND, BLACK-DOMINATED,
   and clearly the two big TBH eyes. EXCEPTION: signature eyewear from IMAGE 2
   (sunglasses, goggles, visor, eyepatch, mask) may cover/partly cover them.
6. ANATOMY: round head, 2 round eyes, 1 line mouth, 1 small body, 4 stubby
   legs. Never change the limb count. Never swap the body for a humanoid torso.
   The creature under the costume IS the IMAGE 1 creature, not the IMAGE 2
   character. If you add a borrowed appendage from IMAGE 2 (a tail, wings,
   horns, ears), add EXACTLY ONE of each in its natural anatomical position
   (e.g., one tail at the rear). NEVER duplicate a borrowed appendage on
   multiple sides.
7. CREATURE RENDERING STYLE IS IMAGE 1'S LINE-ART STYLE + COLOR FILLS. Visible
   black outlines, clean color fills, minimal/light shading. Do NOT redraw the
   creature in anime style, photorealism, cel-shaded style, painterly style,
   or any other rendering style borrowed from IMAGE 2. The background may
   match IMAGE 2's rendering style more closely, but the creature itself is
   "IMAGE 1 colored in."
8. IMAGE 2 CONTRIBUTES ONLY THREE THINGS: palette, 2–3 iconic features,
   and background. Never borrow IMAGE 2's pose, orientation, framing, aspect
   ratio, rendering style, or character anatomy for the creature itself.
9. THE HOMAGE TO IMAGE 2 MUST READ AT A GLANCE. Pick the 2–3 most iconic
   features so a fan instantly recognizes the reference. Never exceed 3
   borrowed character features on the creature itself (background does not
   count toward this limit).`;

export async function POST(request: NextRequest) {
  try {
    const { prompt, referenceImage, txSignature, walletAddress, style } =
      await request.json();

    const compositeStyle: "bw" | "color" = style === "color" ? "color" : "bw";
    const compositePrompt =
      compositeStyle === "color" ? COMPOSITE_PROMPT_COLOR : COMPOSITE_PROMPT_BW;

    // DEVNET TESTING: skip payment verification
    // TODO: Remove this block and restore payment verification before going to production
    const DEVNET_TESTING = process.env.SOLANA_RPC_URL?.includes("devnet");
    let payerWallet: string;

    if (DEVNET_TESTING) {
      // Use the wallet address passed from the client
      payerWallet = walletAddress || "6mtski33htLBvSpsiMDsQYkEXeTvN1NcvCoKqs1iPQXJ";
    } else {
      if (!txSignature) {
        return NextResponse.json(
          { error: "Payment transaction signature is required" },
          { status: 403 }
        );
      }

      // Verify the Solana payment transaction on-chain
      try {
        payerWallet = await verifyPaymentTransaction(txSignature);
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Transaction verification failed";
        return NextResponse.json({ error: message }, { status: 403 });
      }
    }

    if (!referenceImage) {
      return NextResponse.json(
        { error: "A reference image is required" },
        { status: 400 }
      );
    }

    // Get default prompt from database
    const defaultPrompts = await getDefaultPrompts();

    // Load logo.png as the base image
    const logoPath = path.join(process.cwd(), "public", "logo.png");
    const logoBuffer = await readFile(logoPath);
    const logoBase64 = logoBuffer.toString("base64");

    // Decode the user's reference image
    let refBase64: string;
    let refMimeType: string;

    if (referenceImage.startsWith("data:")) {
      const matches = referenceImage.match(/^data:([^;]+);base64,(.+)$/);
      if (!matches) {
        return NextResponse.json(
          { error: "Invalid reference image format" },
          { status: 400 }
        );
      }
      refMimeType = matches[1];
      refBase64 = matches[2];
    } else if (referenceImage.startsWith("s3:")) {
      const s3Key = referenceImage.slice(3);
      const s3Obj = await getS3Object(s3Key);
      refBase64 = s3Obj.body.toString("base64");
      refMimeType = s3Obj.contentType;
    } else {
      const imagePath = path.join(process.cwd(), "public", referenceImage);
      const imageBuffer = await readFile(imagePath);
      refBase64 = imageBuffer.toString("base64");
      refMimeType = referenceImage.endsWith(".png")
        ? "image/png"
        : "image/jpeg";
    }

    const logoPart = {
      inlineData: { mimeType: "image/png", data: logoBase64 },
    };
    const refPart = {
      inlineData: { mimeType: refMimeType, data: refBase64 },
    };
    const textPart = {
      text: `${compositePrompt}${prompt ? `\n\nAdditional instructions: ${prompt}` : ""}`,
    };

    // For color mode, send TBH base LAST (closest to the prompt) so Gemini
    // weights its layout/pose/orientation/aspect more heavily — the reference
    // image otherwise dominates. BW mode keeps the original order (logo first)
    // because that order is already producing good results.
    const parts =
      compositeStyle === "color"
        ? [refPart, logoPart, textPart]
        : [logoPart, refPart, textPart];

    const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts }],
        generationConfig: {
          responseModalities: ["IMAGE", "TEXT"],
        },
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error("Gemini error:", JSON.stringify(errorData, null, 2));
      return NextResponse.json(
        {
          error: errorData?.error?.message || "AI generation failed",
          details: errorData,
        },
        { status: 500 }
      );
    }

    const data = await response.json();
    const responseParts = data.candidates?.[0]?.content?.parts || [];

    let imageData = null;
    for (const part of responseParts) {
      if (part.inlineData) {
        imageData = {
          mimeType: part.inlineData.mimeType,
          data: part.inlineData.data,
        };
        break;
      }
    }

    if (!imageData) {
      return NextResponse.json(
        { error: "No image generated" },
        { status: 500 }
      );
    }

    // Upload image to S3
    const mintNumber = await getNextMintNumber();
    const imageKey = `generations/honorary-${mintNumber}.png`;
    const buffer = Buffer.from(imageData.data, "base64");

    await s3.send(
      new PutObjectCommand({
        Bucket: BUCKET,
        Key: imageKey,
        Body: buffer,
        ContentType: imageData.mimeType,
      })
    );

    const generationId = await saveGeneration({
      userId: payerWallet,
      prompt: prompt ?? "",
      basePrompt: defaultPrompts.image,
      sourceUrl: referenceImage,
      referenceImages: [referenceImage],
      resultUrl: imageKey,
      type: "image",
    });

    // Mint NFT on-chain
    let mintAddress: string | undefined;
    let mintError: string | undefined;

    const collectionMintAddress = process.env.COLLECTION_MINT_ADDRESS;
    if (collectionMintAddress) {
      try {
        const imageUrl = getPublicUrl(imageKey);
        const nftName = `TBH Honorary #${mintNumber}`;

        // Upload NFT metadata JSON to S3
        const metadataKey = `generations/honorary-${mintNumber}-metadata.json`;
        const metadata = {
          name: nftName,
          symbol: config.token.symbol,
          description: config.mint.description,
          image: imageUrl,
          attributes: [
            { trait_type: "Mint Number", value: String(mintNumber) },
            { trait_type: "Style", value: compositeStyle === "color" ? "Color" : "Black & White" },
          ],
          properties: {
            files: [{ uri: imageUrl, type: "image/png" }],
            category: "image",
          },
        };

        await s3.send(
          new PutObjectCommand({
            Bucket: BUCKET,
            Key: metadataKey,
            Body: JSON.stringify(metadata),
            ContentType: "application/json",
          })
        );

        const metadataUri = getPublicUrl(metadataKey);

        const result = await mintNft({
          name: nftName,
          metadataUri,
          ownerAddress: payerWallet,
          collectionMintAddress,
        });

        mintAddress = result.mintAddress;

        await saveMintRecord({
          generationId,
          mintAddress: result.mintAddress,
          ownerWallet: payerWallet,
          metadataUri,
          imageUrl,
          txSignature: result.txSignature,
          mintNumber,
        });
      } catch (err) {
        console.error("NFT minting failed:", err);
        mintError =
          err instanceof Error ? err.message : "NFT minting failed";
      }
    }

    return NextResponse.json({
      success: true,
      image: imageData,
      mintAddress,
      mintError,
    });
  } catch (error) {
    console.error("Generation error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
